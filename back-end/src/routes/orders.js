import { Router } from "express";
import { all, get, run, transaction } from "../db.js";
import { requireUser } from "../auth.js";
import { HttpError, text } from "../validate.js";

export const orderRoutes = Router();

const DISCOUNT = 0.15; // first order of a newsletter subscriber

// Prices always come from the database, never from the browser
async function quote(user) {
  const items = await all(
    `SELECT p.id, p.name, p.image, p.price_cents, p.stock, p.active, c.quantity
     FROM cart_items c JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ? AND p.active = 1`,
    user.id,
  );
  const subtotal = items.reduce((sum, i) => sum + i.price_cents * i.quantity, 0);
  const eligible =
    (await get("SELECT 1 FROM subscribers WHERE email = ?", user.email)) &&
    !(await get("SELECT 1 FROM orders WHERE user_id = ? AND status != 'cancelled'", user.id));
  const discount = eligible ? Math.round(subtotal * DISCOUNT) : 0;
  return { items, subtotal, discount, total: subtotal - discount };
}

orderRoutes.get("/checkout", requireUser, async (req, res) => {
  const { items, subtotal, discount, total } = await quote(req.user);
  res.json({
    items: items.map((i) => ({ id: i.id, name: i.name, image: i.image, price: i.price_cents / 100, count: i.quantity })),
    subtotal: subtotal / 100,
    discount: discount / 100,
    total: total / 100,
  });
});

const ORDER_SELECT = `
  SELECT id, status, full_name AS fullName, phone, city, address, notes,
         subtotal_cents / 100.0 AS subtotal, discount_cents / 100.0 AS discount,
         total_cents / 100.0 AS total, created_at AS createdAt
  FROM orders`;

export async function orderWithItems(id) {
  const order = await get(`${ORDER_SELECT} WHERE id = ?`, id);
  order.items = await all(
    "SELECT product_id AS productId, name, price_cents / 100.0 AS price, quantity FROM order_items WHERE order_id = ?",
    id,
  );
  return order;
}

export async function restock(orderId) {
  for (const item of await all("SELECT product_id, quantity FROM order_items WHERE order_id = ?", orderId))
    await run("UPDATE products SET stock = stock + ? WHERE id = ?", item.quantity, item.product_id);
}

orderRoutes.post("/orders", requireUser, async (req, res) => {
  const fields = [
    text(req.body.fullName, "Full name", { min: 2, max: 80 }),
    text(req.body.phone, "Phone", { min: 7, max: 20 }),
    text(req.body.city, "City", { min: 2, max: 60 }),
    text(req.body.address, "Address", { min: 5, max: 250 }),
    text(req.body.notes ?? "", "Notes", { min: 0, max: 300 }),
  ];

  const id = await transaction(async () => {
    const { items, subtotal, discount, total } = await quote(req.user);
    if (!items.length) throw new HttpError(400, "Your cart is empty");
    for (const item of items)
      if (item.stock < item.quantity) throw new HttpError(409, `Only ${item.stock} of ${item.name} left in stock`);

    const { lastInsertRowid } = await run(
      `INSERT INTO orders (user_id, full_name, phone, city, address, notes, subtotal_cents, discount_cents, total_cents)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      req.user.id, ...fields, subtotal, discount, total,
    );
    for (const item of items) {
      await run(
        "INSERT INTO order_items (order_id, product_id, name, price_cents, quantity) VALUES (?, ?, ?, ?, ?)",
        lastInsertRowid, item.id, item.name, item.price_cents, item.quantity,
      );
      await run("UPDATE products SET stock = stock - ? WHERE id = ?", item.quantity, item.id);
    }
    await run("DELETE FROM cart_items WHERE user_id = ?", req.user.id);
    return lastInsertRowid;
  });

  res.status(201).json(await orderWithItems(id));
});

orderRoutes.get("/orders", requireUser, async (req, res) => {
  res.json(await all(`${ORDER_SELECT} WHERE user_id = ? ORDER BY id DESC`, req.user.id));
});

async function ownOrder(req) {
  const row = await get("SELECT id, status FROM orders WHERE id = ? AND user_id = ?", Number(req.params.id) || 0, req.user.id);
  if (!row) throw new HttpError(404, "Order not found");
  return row;
}

orderRoutes.get("/orders/:id", requireUser, async (req, res) => res.json(await orderWithItems((await ownOrder(req)).id)));

orderRoutes.post("/orders/:id/cancel", requireUser, async (req, res) => {
  const order = await ownOrder(req);
  if (order.status !== "pending") throw new HttpError(409, "Only pending orders can be cancelled");
  await transaction(async () => {
    await run("UPDATE orders SET status = 'cancelled' WHERE id = ?", order.id);
    await restock(order.id);
  });
  res.json(await orderWithItems(order.id));
});
