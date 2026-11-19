// Create (or with --reset, change the password of) an admin.  Password is never stored in code or logs.
//   ADMIN_EMAIL=you@example.com npm run admin:create          -> hidden prompt
//   ADMIN_EMAIL=... ADMIN_INITIAL_PASSWORD=... npm run admin:create   -> non-interactive (CI / Render Shell)
import readline from "node:readline";
import * as db from "../lib/db.js";
import { hashPassword } from "../lib/auth.js";

const reset = process.argv.includes("--reset");
const email = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { console.error("Set ADMIN_EMAIL to a valid email address"); process.exit(1); }

function ask(q) {
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = (s) => { if (s.includes(q)) process.stdout.write(s); };
    rl.question(q, (a) => { rl.close(); process.stdout.write("\n"); resolve(a); });
  });
}
let password = process.env.ADMIN_INITIAL_PASSWORD;
if (!password) {
  password = await ask("New admin password (min 12 chars): ");
  if (password !== (await ask("Repeat password: "))) { console.error("Passwords do not match"); process.exit(1); }
}
if (password.length < 12) { console.error("Password must be at least 12 characters"); process.exit(1); }
await db.migrate();
const row = await db.upsertAdmin(email, await hashPassword(password), reset);
console.log(row ? (reset ? "Admin saved." : "Admin created.") : "Admin already exists. Use --reset to change the password.");
await db.pool.end();
