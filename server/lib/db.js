import crypto from "node:crypto";
import pg from "pg";
import { SPECS, schemaSql, splitObject, fromRow, validate } from "./specs.js";

pg.types.setTypeParser(20, (v) => parseInt(v, 10)); // bigint -> number

function sslOption() {
  const flag = process.env.DATABASE_SSL;
  if (flag === "false") return false;
  if (flag === "true") return { rejectUnauthorized: false };
  try {
    const host = new URL(process.env.DATABASE_URL).hostname;
    // Render internal URLs have no dots (dpg-xxxx-a); external ones do and require SSL.
    return host.includes(".") && !["localhost", "127.0.0.1"].includes(host) ? { rejectUnauthorized: false } : false;
  } catch { return false; }
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, ssl: sslOption(), max: 10, idleTimeoutMillis: 30000 });
pool.on("error", (e) => console.error("[db] idle client error:", e.code || e.message));

export const newId = (prefix) => `${prefix}-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;

const MIGRATIONS = [
  { id: "001_initial", sql: () => `${schemaSql()}
CREATE TABLE IF NOT EXISTS admin_users (id bigserial PRIMARY KEY, email text NOT NULL, password_hash text NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now());
CREATE UNIQUE INDEX IF NOT EXISTS admin_users_email_uq ON admin_users (lower(email));
CREATE TABLE IF NOT EXISTS uploads (id text PRIMARY KEY, mime text NOT NULL, size integer NOT NULL, data bytea NOT NULL, created_at timestamptz NOT NULL DEFAULT now());` }
];

// Non-destructive: only creates what is missing, applied once per migration id.
export async function migrate() {
  const c = await pool.connect();
  try {
    await c.query("SELECT pg_advisory_lock(727001)");
    await c.query("CREATE TABLE IF NOT EXISTS schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())");
    const done = new Set((await c.query("SELECT id FROM schema_migrations")).rows.map((r) => r.id));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      await c.query("BEGIN");
      try { await c.query(m.sql()); await c.query("INSERT INTO schema_migrations (id) VALUES ($1)", [m.id]); await c.query("COMMIT"); console.log(`[db] applied ${m.id}`); }
      catch (e) { await c.query("ROLLBACK"); throw e; }
    }
  } finally { await c.query("SELECT pg_advisory_unlock(727001)").catch(() => {}); c.release(); }
}

const colNames = (spec) => Object.keys(spec.cols);
function sortClause(spec, sort) {
  const desc = String(sort || "").startsWith("-");
  const key = String(sort || "").replace(/^-/, "") || spec.defaultSort;
  const allowed = key === "created_date" || key === "updated_date" || key === "id" || spec.cols[key];
  const k = allowed ? key : spec.defaultSort;
  const expr = spec.cols[k] === "int" ? `COALESCE(${k},0)` : k;
  return `${expr} ${desc ? "DESC" : "ASC"}, created_date ASC, id ASC`;
}

export async function list(entity, { sort, limit = 500, publicOnly = false } = {}) {
  const spec = SPECS[entity];
  const where = publicOnly && spec.publicWhere ? `WHERE ${spec.publicWhere}` : "";
  const lim = Math.min(Math.max(Number(limit) || 500, 1), 1000);
  const { rows } = await pool.query(`SELECT * FROM ${spec.table} ${where} ORDER BY ${sortClause(spec, sort)} LIMIT ${lim}`);
  return rows.map((r) => fromRow(entity, r));
}
export async function getOne(entity, id) {
  const { rows } = await pool.query(`SELECT * FROM ${SPECS[entity].table} WHERE id = $1`, [id]);
  return rows[0] ? fromRow(entity, rows[0]) : null;
}

function insertParts(entity, obj) {
  const spec = SPECS[entity];
  const { values, extra } = splitObject(entity, obj);
  const cols = ["id", ...colNames(spec).filter((c) => c in values), "extra"];
  const vals = [obj.id, ...colNames(spec).filter((c) => c in values).map((c) => (spec.cols[c] === "json" ? JSON.stringify(values[c]) : values[c])), JSON.stringify(extra)];
  return { spec, cols, vals };
}

// mode: "fail" (error on duplicate id) | "skip" (ON CONFLICT DO NOTHING) | "update"
export async function insert(entity, obj, { mode = "fail", createdAt } = {}) {
  validate(entity, obj);
  const { spec, cols, vals } = insertParts(entity, obj);
  if (createdAt) { cols.push("created_date", "updated_date"); vals.push(createdAt, createdAt); }
  const ph = vals.map((_, i) => `$${i + 1}`).join(",");
  const upd = cols.filter((c) => c !== "id" && c !== "created_date").map((c) => `${c} = EXCLUDED.${c}`).concat("updated_date = now()").join(", ");
  const conflict = mode === "skip" ? "ON CONFLICT (id) DO NOTHING" : mode === "update" ? `ON CONFLICT (id) DO UPDATE SET ${upd}` : "";
  const { rows } = await pool.query(`INSERT INTO ${spec.table} (${cols.join(",")}) VALUES (${ph}) ${conflict} RETURNING *, (xmax = 0) AS inserted`, vals);
  return rows[0] ? { row: fromRow(entity, rows[0]), inserted: rows[0].inserted } : { row: null, inserted: false };
}

export async function update(entity, id, patch) {
  const current = await getOne(entity, id);
  if (!current) return null;
  const merged = { ...current, ...patch, id };
  validate(entity, merged);
  const spec = SPECS[entity];
  const { values, extra } = splitObject(entity, merged);
  const cols = colNames(spec);
  const sets = [...cols.map((c, i) => `${c} = $${i + 1}`), `extra = $${cols.length + 1}`, "updated_date = now()"];
  const vals = [...cols.map((c) => (spec.cols[c] === "json" ? JSON.stringify(values[c] ?? []) : values[c] ?? null)), JSON.stringify(extra), id];
  const { rows } = await pool.query(`UPDATE ${spec.table} SET ${sets.join(", ")} WHERE id = $${vals.length} RETURNING *`, vals);
  return rows[0] ? fromRow(entity, rows[0]) : null;
}
export async function findOrderByNumber(number) {
  const { rows } = await pool.query("SELECT * FROM orders WHERE order_number = $1", [number]);
  return rows[0] ? fromRow("Order", rows[0]) : null;
}
export async function remove(entity, id) {
  const { rowCount } = await pool.query(`DELETE FROM ${SPECS[entity].table} WHERE id = $1`, [id]);
  return rowCount > 0;
}

export const findAdminByEmail = async (email) => (await pool.query("SELECT * FROM admin_users WHERE lower(email) = lower($1)", [email])).rows[0] || null;
export const findAdminById = async (id) => (await pool.query("SELECT * FROM admin_users WHERE id = $1", [id])).rows[0] || null;
export async function upsertAdmin(email, hash, reset) {
  const sql = reset
    ? "INSERT INTO admin_users (email, password_hash) VALUES ($1,$2) ON CONFLICT (lower(email)) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = now() RETURNING id"
    : "INSERT INTO admin_users (email, password_hash) VALUES ($1,$2) ON CONFLICT (lower(email)) DO NOTHING RETURNING id";
  return (await pool.query(sql, [email, hash])).rows[0] || null;
}
