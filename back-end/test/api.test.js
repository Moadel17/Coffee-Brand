import { test, after } from "node:test";
import assert from "node:assert/strict";

import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// A temporary file, never the online database
delete process.env.TURSO_DATABASE_URL;
process.env.DB_FILE = join(mkdtempSync(join(tmpdir(), "shop-")), "test.db");
const { app } = await import("../src/app.js");
const { run } = await import("../src/db.js");
const { setup } = await import("../src/setup.js");
await setup();

const server = app.listen(0);
after(() => server.close());

function client() {
  let cookie = "";
  return async (path, method = "GET", body) => {
    const res = await fetch(`http://localhost:${server.address().port}/api${path}`, {
      method,
      headers: { "Content-Type": "application/json", cookie },
      body: body && JSON.stringify(body),
    });
    const set = res.headers.get("set-cookie");
    if (set) cookie = set.split(";")[0];
    return { status: res.status, body: await res.json() };
  };
}

const delivery = { fullName: "Test User", phone: "01000000000", city: "Cairo", address: "12 Test Street" };

test("catalog", async () => {
  const api = client();
  assert.equal((await api("/products")).body.length, 7);
  assert.equal((await api("/products/999")).status, 404);
  assert.equal((await api("/categories")).body.length, 5);
});

test("register, order with first-order discount, cancel", async () => {
  const api = client();
  assert.equal((await api("/cart")).status, 401);
  await api("/subscribe", "POST", { email: "a@test.com" });
  const user = { name: "Ali", email: "a@test.com", password: "password123" };
  assert.equal((await api("/auth/register", "POST", user)).status, 201);
  assert.equal((await api("/auth/register", "POST", user)).status, 409);

  await api("/merge", "POST", { cart: [{ id: 1, count: 2 }, { id: 999, count: 1 }], favorites: [2] });
  assert.deepEqual((await api("/favorites")).body, [2]);

  const order = await api("/orders", "POST", delivery);
  assert.equal(order.status, 201);
  assert.equal(order.body.subtotal, 46);
  assert.equal(order.body.total, 39.1);
  assert.equal((await api("/products/1")).body.stock, 98);
  assert.deepEqual((await api("/cart")).body, []);

  assert.equal((await api(`/orders/${order.body.id}/cancel`, "POST")).body.status, "cancelled");
  assert.equal((await api("/products/1")).body.stock, 100);
});

test("users cannot read others' orders or reach admin", async () => {
  const api = client();
  await api("/auth/register", "POST", { name: "Mona", email: "m@test.com", password: "password123" });
  assert.equal((await api("/orders/1")).status, 404);
  assert.equal((await api("/admin/orders")).status, 403);
  await run("UPDATE users SET role = 'admin' WHERE email = 'm@test.com'");
  assert.equal((await api("/admin/orders")).status, 200);
});

test("wrong password and over-stock are rejected", async () => {
  const api = client();
  assert.equal((await api("/auth/login", "POST", { email: "a@test.com", password: "nope" })).status, 401);
  await api("/auth/login", "POST", { email: "a@test.com", password: "password123" });
  await run("UPDATE products SET stock = 1 WHERE id = 3");
  await api("/cart/3", "PUT", { count: 5 });
  assert.equal((await api("/orders", "POST", delivery)).status, 409);
});
