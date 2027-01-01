import { randomBytes, scryptSync, timingSafeEqual, createHash } from "node:crypto";
import { get, run } from "./db.js";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const sha = (value) => createHash("sha256").update(value).digest("hex");

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

export function checkPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(hash, "hex"));
}

const cookie = (value, maxAge) =>
  `sid=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}` +
  (process.env.NODE_ENV === "production" ? "; Secure" : "");

const readToken = (req) => /(?:^|;\s*)sid=([a-f0-9]+)/.exec(req.headers.cookie || "")?.[1];

export async function startSession(res, userId) {
  const token = randomBytes(32).toString("hex");
  await run("DELETE FROM sessions WHERE expires_at < ?", Date.now());
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)", sha(token), userId, Date.now() + WEEK);
  res.setHeader("Set-Cookie", cookie(token, WEEK / 1000));
}

export async function endSession(req, res) {
  const token = readToken(req);
  if (token) await run("DELETE FROM sessions WHERE token_hash = ?", sha(token));
  res.setHeader("Set-Cookie", cookie("", 0));
}

export async function loadUser(req, _res, next) {
  const token = readToken(req);
  req.user = token
    ? await get(
        `SELECT u.id, u.name, u.email, u.phone, u.city, u.address, u.avatar, u.role
         FROM sessions s JOIN users u ON u.id = s.user_id
         WHERE s.token_hash = ? AND s.expires_at > ?`,
        sha(token), Date.now(),
      )
    : undefined;
  next();
}

export const requireUser = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: "Please log in first" });

export const requireAdmin = (req, res, next) =>
  req.user?.role === "admin" ? next() : res.status(403).json({ error: "Admins only" });
