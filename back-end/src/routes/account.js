import { Router } from "express";
import { all, get, run, transaction } from "../db.js";
import { checkPassword, endSession, hashPassword, requireUser, startSession } from "../auth.js";
import { HttpError, email, integer, text } from "../validate.js";

export const accountRoutes = Router();

const publicUser = (id) =>
  get("SELECT id, name, email, phone, city, address, avatar, role FROM users WHERE id = ?", id);

// Simple brute-force protection for login. Stored in the database because
// serverless instances do not share memory.
async function limit(req) {
  const now = Date.now();
  const { count } = await get(
    `INSERT INTO login_attempts (ip, count, until) VALUES (?1, 1, ?3)
     ON CONFLICT (ip) DO UPDATE SET
       count = CASE WHEN until < ?2 THEN 1 ELSE count + 1 END,
       until = CASE WHEN until < ?2 THEN ?3 ELSE until END
     RETURNING count`,
    req.ip ?? "", now, now + 10 * 60 * 1000,
  );
  if (count > 20) throw new HttpError(429, "Too many attempts, try again later");
}

accountRoutes.post("/auth/register", async (req, res) => {
  await limit(req);
  const name = text(req.body.name, "Name", { min: 2, max: 80 });
  const mail = email(req.body.email);
  const password = text(req.body.password, "Password", { min: 8, max: 100 });
  if (await get("SELECT 1 FROM users WHERE email = ?", mail)) throw new HttpError(409, "This email is already registered");
  const { lastInsertRowid } = await run(
    "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
    name, mail, hashPassword(password),
  );
  await startSession(res, lastInsertRowid);
  res.status(201).json(await publicUser(lastInsertRowid));
});

accountRoutes.post("/auth/login", async (req, res) => {
  await limit(req);
  const user = await get("SELECT id, password_hash FROM users WHERE email = ?", email(req.body.email));
  if (!user || !checkPassword(String(req.body.password ?? "").trim(), user.password_hash))
    throw new HttpError(401, "Wrong email or password");
  await startSession(res, user.id);
  res.json(await publicUser(user.id));
});

accountRoutes.post("/auth/logout", async (req, res) => {
  await endSession(req, res);
  res.json({ ok: true });
});

accountRoutes.get("/auth/me", async (req, res) => res.json(req.user ?? null));

accountRoutes.put("/auth/me", requireUser, async (req, res) => {
  const name = text(req.body.name, "Name", { min: 2, max: 80 });
  const mail = email(req.body.email ?? req.user.email);
  const duplicate = await get("SELECT id FROM users WHERE email = ? AND id != ?", mail, req.user.id);
  if (duplicate) throw new HttpError(409, "This email is already in use");
  const avatar = typeof req.body.avatar === "string" ? req.body.avatar : "";
  if (avatar && (!/^data:image\/(jpeg|png|webp);base64,/.test(avatar) || avatar.length > 900000))
    throw new HttpError(400, "Profile image is invalid or too large");
  await run(
    "UPDATE users SET name = ?, email = ?, phone = ?, city = ?, address = ?, avatar = ? WHERE id = ?",
    name, mail,
    text(req.body.phone, "Phone", { min: 0, max: 20 }),
    text(req.body.city, "City", { min: 0, max: 60 }),
    text(req.body.address, "Address", { min: 0, max: 250 }),
    avatar, req.user.id,
  );
  res.json(await publicUser(req.user.id));
});

accountRoutes.delete("/auth/me", requireUser, async (req, res) => {
  const account = await get("SELECT password_hash, email FROM users WHERE id = ?", req.user.id);
  if (!account || !checkPassword(String(req.body.password ?? "").trim(), account.password_hash))
    throw new HttpError(400, "Password confirmation is incorrect");
  await transaction(async () => {
    // Remove user-owned data, historical orders, and copies of the email held by site features.
    await run("DELETE FROM orders WHERE user_id = ?", req.user.id);
    await run("DELETE FROM cart_items WHERE user_id = ?", req.user.id);
    await run("DELETE FROM favorites WHERE user_id = ?", req.user.id);
    await run("DELETE FROM sessions WHERE user_id = ?", req.user.id);
    await run("DELETE FROM messages WHERE lower(email) = lower(?)", account.email);
    await run("DELETE FROM subscribers WHERE lower(email) = lower(?)", account.email);
    await run("DELETE FROM users WHERE id = ?", req.user.id);
  });
  await endSession(req, res);
  res.json({ ok: true });
});

accountRoutes.put("/auth/password", requireUser, async (req, res) => {
  const { password_hash } = await get("SELECT password_hash FROM users WHERE id = ?", req.user.id);
  if (!checkPassword(String(req.body.current ?? "").trim(), password_hash))
    throw new HttpError(400, "Current password is wrong");
  const next = text(req.body.password, "New password", { min: 8, max: 100 });
  await run("UPDATE users SET password_hash = ? WHERE id = ?", hashPassword(next), req.user.id);
  await run("DELETE FROM sessions WHERE user_id = ?", req.user.id);
  await startSession(res, req.user.id);
  res.json({ ok: true });
});

/* Cart */
const cartOf = (userId) =>
  all(
    `SELECT c.product_id AS id, c.quantity AS count FROM cart_items c
     JOIN products p ON p.id = c.product_id WHERE c.user_id = ? AND p.active = 1`,
    userId,
  );

async function productId(value) {
  const id = integer(value, "Product", 1, Number.MAX_SAFE_INTEGER);
  if (!(await get("SELECT 1 FROM products WHERE id = ? AND active = 1", id))) throw new HttpError(404, "Product not found");
  return id;
}

const setItem = (userId, id, quantity) =>
  run(
    `INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ?, ?)
     ON CONFLICT (user_id, product_id) DO UPDATE SET quantity = excluded.quantity`,
    userId, id, quantity,
  );

accountRoutes.get("/cart", requireUser, async (req, res) => res.json(await cartOf(req.user.id)));

accountRoutes.put("/cart/:id", requireUser, async (req, res) => {
  await setItem(req.user.id, await productId(req.params.id), integer(req.body.count, "Quantity", 1, 99));
  res.json(await cartOf(req.user.id));
});

accountRoutes.delete("/cart/:id", requireUser, async (req, res) => {
  await run("DELETE FROM cart_items WHERE user_id = ? AND product_id = ?", req.user.id, Number(req.params.id) || 0);
  res.json(await cartOf(req.user.id));
});

// Moves a guest's cart and watch list into the account after login
accountRoutes.post("/merge", requireUser, async (req, res) => {
  const cart = Array.isArray(req.body.cart) ? req.body.cart.slice(0, 100) : [];
  const favorites = Array.isArray(req.body.favorites) ? req.body.favorites.slice(0, 100) : [];
  const exists = async (id) =>
    Number.isInteger(id) && Boolean(await get("SELECT 1 FROM products WHERE id = ? AND active = 1", id));
  await transaction(async () => {
    for (const item of cart) {
      if (!(await exists(item?.id)) || !Number.isInteger(item.count) || item.count < 1) continue;
      const old = await get("SELECT quantity FROM cart_items WHERE user_id = ? AND product_id = ?", req.user.id, item.id);
      await setItem(req.user.id, item.id, Math.min(99, (old?.quantity ?? 0) + item.count));
    }
    for (const id of favorites)
      if (await exists(id))
        await run("INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)", req.user.id, id);
  });
  res.json({ ok: true });
});

/* Watch list */
const favoritesOf = async (userId) =>
  (await all("SELECT product_id AS id FROM favorites WHERE user_id = ?", userId)).map((row) => row.id);

accountRoutes.get("/favorites", requireUser, async (req, res) => res.json(await favoritesOf(req.user.id)));

accountRoutes.put("/favorites/:id", requireUser, async (req, res) => {
  await run("INSERT OR IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)", req.user.id, await productId(req.params.id));
  res.json(await favoritesOf(req.user.id));
});

accountRoutes.delete("/favorites/:id", requireUser, async (req, res) => {
  await run("DELETE FROM favorites WHERE user_id = ? AND product_id = ?", req.user.id, Number(req.params.id) || 0);
  res.json(await favoritesOf(req.user.id));
});

accountRoutes.delete("/favorites", requireUser, async (req, res) => {
  await run("DELETE FROM favorites WHERE user_id = ?", req.user.id);
  res.json([]);
});
