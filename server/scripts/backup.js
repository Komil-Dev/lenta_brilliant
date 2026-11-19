// Exports business data to JSON (same format as server/db.json, so it can be restored with db:import).
// Does NOT include admin password hashes or images stored in the `uploads` table: use pg_dump for a full backup.
import fs from "node:fs";
import path from "node:path";
import * as db from "../lib/db.js";
import { IMPORT_ORDER } from "../lib/specs.js";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
const out = {};
for (const e of IMPORT_ORDER) out[e] = await db.list(e, { sort: "created_date", limit: 1000 });
const dir = path.resolve("backups"); fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`);
fs.writeFileSync(file, JSON.stringify(out, null, 2));
console.log("Backup written:", file, Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.length])));
await db.pool.end();
