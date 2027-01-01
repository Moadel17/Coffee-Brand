import { Router } from "express";
import { all, get, run } from "../db.js";
import { HttpError, email, text } from "../validate.js";

export const shopRoutes = Router();

export const PRODUCT_SELECT = `
  SELECT p.id, p.name, p.description, p.price_cents / 100.0 AS price,
         p.old_price_cents / 100.0 AS oldPrice, p.badge, p.image, p.stock,
         p.featured, p.active, c.slug AS category
  FROM products p JOIN categories c ON c.id = p.category_id`;

shopRoutes.get("/categories", async (_req, res) => {
  res.json(
    await all(`SELECT c.slug, c.name, COUNT(p.id) AS items FROM categories c
         LEFT JOIN products p ON p.category_id = c.id AND p.active = 1
         GROUP BY c.id ORDER BY c.id`),
  );
});

shopRoutes.get("/products", async (_req, res) => {
  res.json(await all(`${PRODUCT_SELECT} WHERE p.active = 1 ORDER BY p.id`));
});

shopRoutes.get("/products/:id", async (req, res) => {
  const product = await get(`${PRODUCT_SELECT} WHERE p.id = ? AND p.active = 1`, Number(req.params.id) || 0);
  if (!product) throw new HttpError(404, "Product not found");
  res.json(product);
});

shopRoutes.get("/places", async (_req, res) => res.json(await all("SELECT * FROM places ORDER BY id")));

shopRoutes.post("/contact", async (req, res) => {
  await run(
    "INSERT INTO messages (name, email, body) VALUES (?, ?, ?)",
    text(req.body.name, "Name", { min: 2, max: 80 }),
    email(req.body.email),
    text(req.body.body, "Message", { min: 5, max: 2000 }),
  );
  res.status(201).json({ ok: true });
});

shopRoutes.post("/subscribe", async (req, res) => {
  await run("INSERT OR IGNORE INTO subscribers (email) VALUES (?)", email(req.body.email));
  res.status(201).json({ ok: true });
});
