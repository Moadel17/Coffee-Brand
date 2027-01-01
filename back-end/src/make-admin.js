import { run } from "./db.js";

const email = process.argv[2];
if (!email) {
  console.log("Usage: npm run make-admin -- you@example.com");
  process.exit(1);
}
const { changes } = await run("UPDATE users SET role = 'admin' WHERE email = ?", email);
console.log(changes ? `${email} is now an admin` : "No account with this email. Sign up on the site first.");
