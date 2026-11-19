// Explicit, idempotent data import. Never deletes. Default: insert missing rows, skip existing ones.
//   node server/scripts/import.js [file] [--update] [--yes]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as db from "../lib/db.js";
import { IMPORT_ORDER, hasEntity } from "../lib/specs.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const update = args.includes("--update");
const file = args.find((a) => !a.startsWith("--")) || path.join(here, "..", "db.json");
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
if (update && process.env.NODE_ENV === "production" && !args.includes("--yes")) { console.error("--update overwrites existing rows. Re-run with --yes to confirm (take a backup first)."); process.exit(1); }

const data = JSON.parse(fs.readFileSync(file, "utf8"));
const unknown = Object.keys(data).filter((k) => !hasEntity(k));
if (unknown.length) console.warn("Ignoring unknown entities:", unknown.join(", "));
await db.migrate();
const base = Date.now();
let total = { inserted: 0, skipped: 0, updated: 0 };
for (const entity of IMPORT_ORDER) {
  const rows = data[entity]; if (!Array.isArray(rows)) continue;
  let ins = 0, skip = 0, upd = 0;
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    if (!r.id) { console.warn(`  ${entity}[${i}] has no id, skipped`); skip++; continue; }
    const createdAt = r.created_date ? new Date(r.created_date) : new Date(base + i); // keeps original array order
    const res = await db.insert(entity, r, { mode: update ? "update" : "skip", createdAt });
    if (!res.row) skip++; else if (res.inserted) ins++; else upd++;
  }
  console.log(`${entity.padEnd(20)} inserted ${ins}, updated ${upd}, skipped(existing) ${skip}`);
  total.inserted += ins; total.updated += upd; total.skipped += skip;
}
console.log("Done:", total);
await db.pool.end();
