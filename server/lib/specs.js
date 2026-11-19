// Entity specs: typed columns + `extra` JSONB for any unknown fields.
// This keeps the existing frontend API contract (flat objects) unchanged.
const mk = (type, names) => Object.fromEntries(names.split(/\s+/).filter(Boolean).map((n) => [n, type]));
const text = (s) => mk("text", s), int = (s) => mk("int", s), bool = (s) => mk("bool", s), json = (s) => mk("json", s);

export const STATUSES = ["new", "confirmed", "preparing", "completed", "cancelled"];
export const RESERVED = new Set(["id", "created_date", "updated_date", "extra"]);

export const SPECS = {
  SiteSettings: {
    table: "site_settings", prefix: "settings", public: true,
    cols: {
      ...text("site_name phone email instagram_url telegram_url hero_title hero_title_ru hero_title_en hero_subtitle hero_subtitle_ru hero_subtitle_en hero_image home_video footer_text footer_text_ru footer_text_en"),
      ...int("delivery_fee")
    },
    defaultSort: "created_date", indexes: []
  },
  Category: {
    table: "categories", prefix: "cat", public: true,
    cols: { ...text("slug name name_ru name_en description description_ru description_en image"), ...int("sort_order"), ...bool("featured") },
    defaultSort: "sort_order", indexes: ["slug"]
  },
  Product: {
    table: "products", prefix: "prd", public: true, publicWhere: "is_active IS NOT FALSE",
    cols: {
      ...text("product_code name name_ru name_en description description_ru description_en category image video"),
      ...int("price sort_order"), ...bool("is_active"), ...json("colors color_images")
    },
    defaults: { is_active: true },
    defaultSort: "sort_order", indexes: ["category", "is_active, sort_order", "product_code"]
  },
  PortfolioItem: {
    table: "portfolio_items", prefix: "portfolio", public: true,
    cols: { ...text("title title_ru title_en category image description description_ru description_en"), ...int("year sort_order") },
    defaultSort: "sort_order", indexes: ["sort_order"]
  },
  Testimonial: {
    table: "testimonials", prefix: "testimonial", public: true,
    cols: { ...text("customer_name school quote quote_ru quote_en avatar"), ...int("sort_order"), ...bool("is_demo") },
    defaultSort: "sort_order", indexes: ["sort_order"]
  },
  TrustedInstitution: {
    table: "trusted_institutions", prefix: "institution", public: true,
    cols: { ...text("name name_ru name_en type"), ...int("sort_order") },
    defaultSort: "sort_order", indexes: ["sort_order"]
  },
  Order: {
    table: "orders", prefix: "order", public: false,
    cols: {
      ...text("order_number customer_name phone telegram_username school notes status language"),
      ...int("subtotal delivery_fee total total_quantity"), ...bool("telegram_sent"), ...json("items")
    },
    defaults: { telegram_sent: false },
    defaultSort: "created_date", indexes: ["status", "created_date DESC"], unique: ["order_number"]
  },
  ContactMessage: {
    table: "contact_messages", prefix: "message", public: false,
    cols: { ...text("name phone product color message"), ...int("quantity"), ...bool("is_read") },
    defaults: { is_read: false },
    defaultSort: "created_date", indexes: ["is_read", "created_date DESC"]
  }
};
export const IMPORT_ORDER = ["SiteSettings", "Category", "Product", "PortfolioItem", "Testimonial", "TrustedInstitution", "Order", "ContactMessage"];
export const hasEntity = (name) => Object.prototype.hasOwnProperty.call(SPECS, name);

const SQL_TYPE = { text: "text", int: "bigint", bool: "boolean", json: "jsonb" };

export function schemaSql() {
  const out = [];
  for (const spec of Object.values(SPECS)) {
    const cols = Object.entries(spec.cols).map(([n, t]) => `  ${n} ${SQL_TYPE[t]}${t === "json" ? " NOT NULL DEFAULT '[]'::jsonb" : ""}`);
    out.push(`CREATE TABLE IF NOT EXISTS ${spec.table} (\n  id text PRIMARY KEY,\n${cols.join(",\n")},\n  extra jsonb NOT NULL DEFAULT '{}'::jsonb,\n  created_date timestamptz NOT NULL DEFAULT now(),\n  updated_date timestamptz NOT NULL DEFAULT now()\n);`);
    spec.indexes.forEach((ix, i) => out.push(`CREATE INDEX IF NOT EXISTS ${spec.table}_ix${i} ON ${spec.table} (${ix});`));
    (spec.unique || []).forEach((c) => out.push(`CREATE UNIQUE INDEX IF NOT EXISTS ${spec.table}_${c}_uq ON ${spec.table} (${c});`));
  }
  return out.join("\n");
}

const MAX_TEXT = 5000;
const IMAGE_COLS = /(^|_)(image|avatar)$/;
const LINK_COLS = /(_url|^video|_video)$/;
const BAD_SCHEME = /^\s*(javascript|data|vbscript):/i;

export function isSafeImageUrl(v) {
  if (v == null || v === "") return true;
  const s = String(v).trim();
  return (s.startsWith("/") && !s.startsWith("//")) || /^https?:\/\//i.test(s);
}

export function coerce(type, v) {
  if (type === "text") return v == null ? null : String(v).trim().slice(0, MAX_TEXT);
  if (type === "int") { if (v === "" || v == null) return null; const n = Number(v); return Number.isFinite(n) ? Math.round(n) : null; }
  if (type === "bool") return v === true || v === "true" || v === 1 || v === "1";
  if (type === "json") return Array.isArray(v) || (v && typeof v === "object") ? v : [];
  return v;
}

// Throws {status, message} on invalid input.
export function validate(entity, obj) {
  const spec = SPECS[entity];
  const bad = (m) => Object.assign(new Error(m), { status: 400 });
  for (const [k, t] of Object.entries(spec.cols)) {
    const v = obj[k];
    if (v == null || t !== "text") continue;
    if (IMAGE_COLS.test(k) && !isSafeImageUrl(v)) throw bad(`invalid_url:${k}`);
    if (LINK_COLS.test(k) && BAD_SCHEME.test(String(v))) throw bad(`invalid_url:${k}`);
  }
  if (entity === "Product") {
    if (!String(obj.name || "").trim()) throw bad("name_required");
    const p = Number(obj.price);
    if (!Number.isFinite(p) || p < 0 || p > 1e10) throw bad("invalid_price");
    const colors = obj.colors ?? [];
    if (!Array.isArray(colors) || colors.length > 30 || colors.some((c) => typeof c !== "string" || c.length > 40)) throw bad("invalid_colors");
    const ci = obj.color_images ?? [];
    if (!Array.isArray(ci) || ci.length > 30 || ci.some((x) => !x || typeof x.color !== "string" || !isSafeImageUrl(x.image))) throw bad("invalid_color_images");
  }
  if (entity === "Order" && obj.status != null && !STATUSES.includes(obj.status)) throw bad("invalid_status");
  if (JSON.stringify(obj).length > 200000) throw bad("payload_too_large");
}

// object -> { values: {col: v}, extra: {} }
export function splitObject(entity, obj) {
  const spec = SPECS[entity];
  const values = {}, extra = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === "id" || k === "created_date" || k === "updated_date") continue;
    if (k === "extra" && v && typeof v === "object") { Object.assign(extra, v); continue; }
    if (spec.cols[k]) values[k] = coerce(spec.cols[k], v);
    else if (!k.startsWith("_") && v !== undefined) extra[k] = v;
  }
  for (const [k, t] of Object.entries(spec.cols)) if (t === "json" && values[k] == null) values[k] = [];
  for (const [k, v] of Object.entries(spec.defaults || {})) if (!(k in values) || values[k] === null) values[k] = v;
  return { values, extra };
}

// db row -> flat object (same shape as the old db.json records)
export function fromRow(entity, row) {
  const spec = SPECS[entity];
  const out = { ...(row.extra || {}), id: row.id };
  for (const k of Object.keys(spec.cols)) if (row[k] !== null && row[k] !== undefined) out[k] = row[k];
  out.created_date = new Date(row.created_date).toISOString();
  out.updated_date = new Date(row.updated_date).toISOString();
  return out;
}
