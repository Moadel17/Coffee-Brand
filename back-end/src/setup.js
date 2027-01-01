import { readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { db, get, run, transaction } from "./db.js";

// Initial data, inserted only into an empty database
async function seed() {
  if (await get("SELECT 1 FROM categories LIMIT 1")) return;
  await transaction(async () => {
    for (const [slug, name] of [
      ["coffee", "Coffee"],
      ["tea", "Tea"],
      ["juice", "Juice"],
      ["osmosis", "Osmosis"],
      ["milks", "Milks"],
    ])
      await run("INSERT INTO categories (slug, name) VALUES (?, ?)", slug, name);

    // [category, name, price, oldPrice, badge, image, featured, description]
    const products = [
      ["coffee", "French Coffee", 23, 30, "", "french-coffee", 1, "Smooth French-style coffee with a rich aroma and a balanced finish."],
      ["tea", "Green Tea", 42, 48, "save 10%", "green-tea", 0, "Light and refreshing green tea made from carefully selected leaves."],
      ["juice", "Orange Juice", 50, 60, "save 10%", "orange-juice", 0, "Fresh orange juice, bright and full of citrus flavor."],
      ["osmosis", "Cherry Osmosis", 30, null, "New", "cherry-osmosis", 1, "A sweet cherry drink served chilled."],
      ["coffee", "Ice Coffee", 12, null, "", "ice-coffee", 0, "Cold coffee over ice for warm days."],
      ["tea", "Tea", 12, 20, "save 10%", "tea", 1, "Classic black tea with a warm, familiar taste."],
      ["coffee", "Turkish Coffee", 25, null, "", "turkish-coffee", 0, "Finely ground coffee brewed slowly the traditional way."],
    ];
    for (const [cat, name, price, old, badge, image, featured, description] of products)
      await run(
        `INSERT INTO products (category_id, name, description, price_cents, old_price_cents, badge, image, featured)
         VALUES ((SELECT id FROM categories WHERE slug = ?), ?, ?, ?, ?, ?, ?, ?)`,
        cat, name, description, price * 100, old ? old * 100 : null, badge,
        `/images/${image}.webp`, featured,
      );

    // Sample branches: replace with the real ones
    for (const place of [
      ["Bellesmo Downtown (sample)", "Add the branch address here", "Daily 8:00 - 23:00", "Add phone number"],
      ["Bellesmo Garden (sample)", "Add the branch address here", "Daily 9:00 - 00:00", "Add phone number"],
    ])
      await run("INSERT INTO places (name, address, hours, phone) VALUES (?, ?, ?, ?)", ...place);
  });
}
// Creates missing tables and adds the initial data. Safe to run more than once.
export async function setup() {
  await db.executeMultiple(readFileSync(join(import.meta.dirname, "schema.sql"), "utf8"));
  const userColumns = await db.execute("PRAGMA table_info(users)");
  if (!userColumns.rows.some((column) => column.name === "avatar"))
    await db.execute("ALTER TABLE users ADD COLUMN avatar TEXT NOT NULL DEFAULT ''");
  await seed();
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await setup();
  console.log(`Database ready (${process.env.TURSO_DATABASE_URL ? "Turso" : "local file"})`);
}
