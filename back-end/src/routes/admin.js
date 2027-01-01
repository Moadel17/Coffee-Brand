import { Router } from "express";
import { all, get, run, transaction } from "../db.js";
import { requireAdmin } from "../auth.js";
import { HttpError, integer, text } from "../validate.js";
import { PRODUCT_SELECT } from "./shop.js";
import { restock } from "./orders.js";

export const adminRoutes = Router();
adminRoutes.use(requireAdmin);

adminRoutes.get("/products", async (_req, res) => res.json(await all(`${PRODUCT_SELECT} ORDER BY p.id`)));

async function productFields(body) {
  const category = await get("SELECT id FROM categories WHERE slug = ?", String(body.category));
  if (!category) throw new HttpError(400, "Unknown category");
  const price = Number(body.price);
  const oldPrice = body.oldPrice ? Number(body.oldPrice) : null;
  if (!(price > 0 && price < 100000)) throw new HttpError(400, "Enter a valid price");
  if (oldPrice !== null && !(oldPrice > price)) throw new HttpError(400, "Old price must be higher than the price");
  const image = text(body.image, "Image", { max: 300 });
  if (!/^(\/|https:\/\/)/.test(image)) throw new HttpError(400, "Image must be a /images/... path or an https link");
  return [
    category.id,
    text(body.name, "Name", { min: 2, max: 80 }),
    text(body.description ?? "", "Description", { min: 0, max: 600 }),
    Math.round(price * 100),
    oldPrice === null ? null : Math.round(oldPrice * 100),
    text(body.badge ?? "", "Badge", { min: 0, max: 20 }),
    image,
    integer(body.stock, "Stock", 0, 100000),
    body.featured ? 1 : 0,
    body.active === false || body.active === 0 ? 0 : 1,
  ];
}

adminRoutes.post("/products", async (req, res) => {
  const { lastInsertRowid } = await run(
    `INSERT INTO products (category_id, name, description, price_cents, old_price_cents, badge, image, stock, featured, active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ...(await productFields(req.body)),
  );
  res.status(201).json(await get(`${PRODUCT_SELECT} WHERE p.id = ?`, lastInsertRowid));
});

adminRoutes.put("/products/:id", async (req, res) => {
  const id = Number(req.params.id) || 0;
  const { changes } = await run(
    `UPDATE products SET category_id = ?, name = ?, description = ?, price_cents = ?, old_price_cents = ?,
     badge = ?, image = ?, stock = ?, featured = ?, active = ? WHERE id = ?`,
    ...(await productFields(req.body)), id,
  );
  if (!changes) throw new HttpError(404, "Product not found");
  res.json(await get(`${PRODUCT_SELECT} WHERE p.id = ?`, id));
});

adminRoutes.get("/orders", async (_req, res) => {
  const orders = await all(
    `SELECT id, status, full_name AS fullName, phone, city, address, notes,
            total_cents / 100.0 AS total, created_at AS createdAt FROM orders ORDER BY id DESC`,
  );
  for (const order of orders)
    order.items = await all("SELECT name, quantity FROM order_items WHERE order_id = ?", order.id);
  res.json(orders);
});

adminRoutes.patch("/orders/:id", async (req, res) => {
  const order = await get("SELECT id, status FROM orders WHERE id = ?", Number(req.params.id) || 0);
  if (!order) throw new HttpError(404, "Order not found");
  const status = String(req.body.status);
  if (!["pending", "preparing", "shipped", "delivered", "cancelled"].includes(status))
    throw new HttpError(400, "Unknown status");
  // A cancelled order has already returned its stock
  if (order.status === "cancelled") throw new HttpError(409, "A cancelled order cannot be reopened");
  await transaction(async () => {
    await run("UPDATE orders SET status = ? WHERE id = ?", status, order.id);
    if (status === "cancelled") await restock(order.id);
  });
  res.json({ ok: true });
});

adminRoutes.get("/messages", async (_req, res) =>
  res.json(await all("SELECT id, name, email, body, created_at AS createdAt FROM messages ORDER BY id DESC")),
);
