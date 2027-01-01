import express from "express";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { loadUser } from "./auth.js";
import { HttpError } from "./validate.js";
import { shopRoutes } from "./routes/shop.js";
import { accountRoutes } from "./routes/account.js";
import { orderRoutes } from "./routes/orders.js";
import { adminRoutes } from "./routes/admin.js";

export const app = express();
app.disable("x-powered-by");
// Behind Vercel's proxy: read the visitor's real IP, not the proxy's
if (process.env.VERCEL) app.set("trust proxy", 1);
app.use(express.json({ limit: "1mb" }));
app.use((req, _res, next) => {
  req.body ??= {};
  next();
});
app.use("/api", loadUser, shopRoutes, accountRoutes, orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// In production the same server also serves the built front-end
const dist = join(import.meta.dirname, "..", "..", "front-end", "dist");
if (existsSync(dist)) app.use(express.static(dist));

app.use((error, _req, res, _next) => {
  const status =
    error instanceof HttpError ? error.status : error.status || 500;
  if (status === 500) console.error(error);
  res
    .status(status)
    .json({ error: status === 500 ? "Something went wrong" : error.message });
});

export default app;
