import * as db from "../lib/db.js";
if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set"); process.exit(1); }
await db.migrate(); console.log("Schema is up to date."); await db.pool.end();
