import express from "express";
import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { SPECS, hasEntity } from "./lib/specs.js";
import * as db from "./lib/db.js";
import { verifyPassword, signToken, verifyToken, parseCookies, sessionCookie, COOKIE, fingerprint, makeLimiter, sameOrigin, getSecret } from "./lib/auth.js";
import { saveImage, readUpload } from "./lib/storage.js";
import { phoneMatches, publicOrder } from "./lib/util.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const PROD = process.env.NODE_ENV === "production";
const PORT = Number(process.env.PORT || 3001);
const TG_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const TG_CHAT = process.env.TELEGRAM_ADMIN_CHAT_ID || "";
const EXTRA_ORIGINS = (process.env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).filter(Boolean);

if (!process.env.DATABASE_URL) { console.error("DATABASE_URL is not set. See README."); process.exit(1); }
getSecret(); // fails fast in production if SESSION_SECRET is missing

const app = express();
app.set("trust proxy", 1); // Render sits behind a proxy: needed for req.ip and secure cookies
app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(express.json({ limit: "1mb" }));
app.use("/api", (req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method) && !sameOrigin(req, EXTRA_ORIGINS)) return res.status(403).json({ error: "forbidden_origin" });
  next();
});

const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const clean = (v, max = 500) => String(v ?? "").trim().slice(0, max);
const escapeHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const formatSum = (n) => `${new Intl.NumberFormat("ru-RU").format(Number(n || 0)).replace(/\u00a0/g, " ")} so'm`;

// ---------- auth ----------
const loginByKey = makeLimiter({ windowMs: 15 * 60 * 1000, max: 5 });
const loginByIp = makeLimiter({ windowMs: 15 * 60 * 1000, max: 30 });
const publicPosts = makeLimiter({ windowMs: 60 * 60 * 1000, max: 30 });
const trackLimit = makeLimiter({ windowMs: 15 * 60 * 1000, max: 20 });
setInterval(() => { loginByKey.sweep(); loginByIp.sweep(); publicPosts.sweep(); trackLimit.sweep(); }, 10 * 60 * 1000).unref();

async function adminFromRequest(req) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  const p = verifyToken(token);
  if (!p) return null;
  const u = await db.findAdminById(p.sub);
  return u && fingerprint(u.password_hash) === p.fp ? u : null; // password change/removal revokes sessions
}
const requireAdmin = wrap(async (req, res, next) => {
  const u = await adminFromRequest(req);
  if (!u) return res.status(401).json({ error: "unauthorized" });
  req.admin = u; next();
});

app.post("/api/auth/login", wrap(async (req, res) => {
  const email = clean(req.body?.email, 200).toLowerCase(), password = String(req.body?.password ?? "").slice(0, 200);
  const key = `${req.ip}|${email}`;
  const a = loginByIp.hit(req.ip), b = loginByKey.hit(key);
  if (!a.ok || !b.ok) { res.setHeader("Retry-After", String((a.retryAfter || b.retryAfter))); return res.status(429).json({ error: "Juda ko‘p urinish. Keyinroq qayta urinib ko‘ring." }); }
  const u = email ? await db.findAdminByEmail(email) : null;
  const ok = u ? await verifyPassword(password, u.password_hash) : (await verifyPassword(password, "scrypt$16384$8$1$00$00"), false);
  if (!ok) return res.status(401).json({ error: "Email yoki parol noto‘g‘ri" });
  loginByKey.clear(key);
  res.setHeader("Set-Cookie", sessionCookie(signToken({ sub: u.id, fp: fingerprint(u.password_hash) }), { secure: PROD }));
  res.json({ user: { id: String(u.id), email: u.email, role: "admin", name: "Administrator" } });
}));
app.post("/api/auth/logout", (req, res) => {
  res.setHeader("Set-Cookie", sessionCookie("", { secure: PROD, maxAge: 0 }));
  res.json({ ok: true });
});
app.get("/api/auth/me", wrap(async (req, res) => {
  const u = await adminFromRequest(req);
  if (!u) return res.status(401).json({ error: "unauthorized" });
  res.json({ user: { id: String(u.id), email: u.email, role: "admin", name: "Administrator" } });
}));

app.get("/api/health", wrap(async (_req, res) => {
  try { await db.pool.query("SELECT 1"); res.json({ ok: true, db: true }); }
  catch { res.status(503).json({ ok: false, db: false }); }
}));

// ---------- entities (existing frontend contract) ----------
app.get("/api/entities/:entity", wrap(async (req, res) => {
  const { entity } = req.params;
  if (!hasEntity(entity)) return res.status(404).json({ error: "Unknown entity" });
  const admin = await adminFromRequest(req);
  if (!SPECS[entity].public && !admin) return res.status(401).json({ error: "unauthorized" });
  res.json(await db.list(entity, { sort: req.query.sort, limit: req.query.limit, publicOnly: !admin }));
}));
app.post("/api/entities/:entity", requireAdmin, wrap(async (req, res) => {
  const { entity } = req.params;
  if (!hasEntity(entity)) return res.status(404).json({ error: "Unknown entity" });
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const { row } = await db.insert(entity, { ...body, id: clean(body.id, 80) || db.newId(SPECS[entity].prefix) });
  res.status(201).json(row);
}));
app.put("/api/entities/:entity/:id", requireAdmin, wrap(async (req, res) => {
  const { entity, id } = req.params;
  if (!hasEntity(entity)) return res.status(404).json({ error: "Unknown entity" });
  const row = await db.update(entity, id, req.body && typeof req.body === "object" ? req.body : {});
  if (!row) return res.status(404).json({ error: "Not found" });
  res.json(row);
}));
app.delete("/api/entities/:entity/:id", requireAdmin, wrap(async (req, res) => {
  const { entity, id } = req.params;
  if (!hasEntity(entity)) return res.status(404).json({ error: "Unknown entity" });
  res.json({ ok: await db.remove(entity, id) });
}));

// ---------- uploads (persistent: Cloudinary or PostgreSQL) ----------
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } });
app.post("/api/upload", requireAdmin, upload.single("file"), wrap(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "file_required" });
  res.json({ file_url: await saveImage(req.file.buffer) });
}));
app.get("/uploads/:id", wrap(async (req, res) => {
  const f = await readUpload(req.params.id);
  if (!f) return res.status(404).end();
  res.setHeader("Content-Type", f.mime);
  res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
  res.send(f.data);
}));

// ---------- telegram ----------
async function sendTelegram(text) {
  if (!TG_TOKEN || !TG_CHAT) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT, text, parse_mode: "HTML", disable_web_page_preview: true })
    });
    const data = await r.json().catch(() => ({}));
    if (!(r.ok && data.ok === true)) console.error(`[telegram] send failed: HTTP ${r.status} ${data.description || ""}`);
    return r.ok && data.ok === true;
  } catch (e) { console.error("[telegram] send error:", e.name, e.cause?.code || ""); return false; }
}

// ---------- public order / message ----------
const limitPublic = (req, res, next) => {
  const r = publicPosts.hit(req.ip);
  if (!r.ok) { res.setHeader("Retry-After", String(r.retryAfter)); return res.status(429).json({ error: "too_many_requests" }); }
  next();
};

app.post("/api/orders", limitPublic, wrap(async (req, res) => {
  const body = req.body || {};
  const name = clean(body.customer_name, 120), phone = clean(body.phone, 40);
  if (!name || phone.replace(/\D/g, "").length < 9) return res.status(400).json({ error: "invalid_contact" });
  const raw = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!raw.length) return res.status(400).json({ error: "empty_cart" });
  const products = await db.list("Product", { limit: 1000, publicOnly: true }); // only published products can be ordered
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const items = [];
  for (const it of raw) {
    const p = byId[it?.product_id]; if (!p) continue;
    const quantity = Math.min(1000, Math.max(1, Math.floor(Number(it.quantity)) || 1));
    const color = clean(it.color, 40);
    const match = (p.color_images || []).find((c) => String(c.color || "").toLowerCase() === color.toLowerCase());
    items.push({ product_id: p.id, name: p.name, color, quantity, price: Number(p.price) || 0, image: match?.image || p.image }); // price always from DB
  }
  if (!items.length) return res.status(400).json({ error: "empty_cart" });
  const settings = (await db.list("SiteSettings", { limit: 1 }))[0];
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  const delivery = Number(settings?.delivery_fee || 0);
  let order;
  for (let attempt = 0; attempt < 3 && !order; attempt++) {
    const base = {
      order_number: `LB-${Date.now().toString(36).toUpperCase().slice(-5)}${crypto.randomBytes(1).toString("hex").toUpperCase()}`,
      customer_name: name, phone, telegram_username: clean(body.telegram_username, 60), school: clean(body.school, 160),
      notes: clean(body.notes, 1000), items, subtotal, delivery_fee: delivery, total: subtotal + delivery,
      total_quantity: items.reduce((s, i) => s + i.quantity, 0), status: "new", telegram_sent: false, language: clean(body.language, 5)
    };
    try { order = (await db.insert("Order", { ...base, id: db.newId("order") })).row; }
    catch (e) { if (e.code !== "23505") throw e; }
  }
  if (!order) return res.status(500).json({ error: "order_failed" });
  // The order is already stored. Telegram failure must never lose it.
  const lines = items.map((i, n) => `${n + 1}. <b>${escapeHtml(i.name)}</b>\n   Rang: ${escapeHtml(i.color || "—")}\n   Soni: ${i.quantity}\n   Narx: ${formatSum(i.price * i.quantity)}`).join("\n");
  const text = [`🛍 <b>Yangi buyurtma</b> ${order.order_number}`, "", `<b>Mijoz:</b> ${escapeHtml(name)}`, `<b>Telefon:</b> ${escapeHtml(phone)}`,
    `<b>Telegram:</b> ${escapeHtml(order.telegram_username || "—")}`, "", "<b>Mahsulotlar:</b>", lines, "",
    `<b>Jami:</b> ${formatSum(order.total)} (${order.total_quantity} dona)`, `<b>Maktab:</b> ${escapeHtml(order.school || "—")}`, `<b>Izoh:</b> ${escapeHtml(order.notes || "—")}`].join("\n");
  const sent = await sendTelegram(text);
  if (sent) await db.update("Order", order.id, { telegram_sent: true }).catch((e) => console.error("[orders] telegram_sent flag failed:", e.code || e.message));
  res.json({ ok: true, order_number: order.order_number, telegram_sent: sent });
}));

// Customers can look up their own order only with BOTH order number and the phone used on the order.
app.get("/api/orders/track", wrap(async (req, res) => {
  const r = trackLimit.hit(req.ip);
  if (!r.ok) { res.setHeader("Retry-After", String(r.retryAfter)); return res.status(429).json({ error: "too_many_requests" }); }
  const number = clean(req.query.number, 40).toUpperCase(), phone = clean(req.query.phone, 40);
  const order = number && phone ? await db.findOrderByNumber(number) : null;
  if (!order || !phoneMatches(order.phone, phone)) return res.status(404).json({ error: "not_found" }); // same answer for both failures
  res.json(publicOrder(order));
}));

app.post("/api/messages", limitPublic, wrap(async (req, res) => {
  const b = req.body || {};
  const name = clean(b.name, 120), phone = clean(b.phone, 40);
  if (!name || phone.replace(/\D/g, "").length < 9) return res.status(400).json({ error: "invalid_contact" });
  const m = (await db.insert("ContactMessage", {
    id: db.newId("message"), name, phone, product: clean(b.product, 160), color: clean(b.color, 60),
    quantity: Math.min(10000, Math.max(0, Math.floor(Number(b.quantity)) || 0)), message: clean(b.message, 2000), is_read: false
  })).row;
  const text = ["✉️ <b>Yangi xabar (Aloqa)</b>", "", `<b>Ism:</b> ${escapeHtml(name)}`, `<b>Telefon:</b> ${escapeHtml(phone)}`,
    `<b>Mahsulot:</b> ${escapeHtml(m.product || "—")}`, `<b>Rang:</b> ${escapeHtml(m.color || "—")}`, `<b>Soni:</b> ${m.quantity || "—"}`, `<b>Xabar:</b> ${escapeHtml(m.message || "—")}`].join("\n");
  res.json({ ok: true, telegram_sent: await sendTelegram(text) });
}));

app.use("/api", (_req, res) => res.status(404).json({ error: "Not found" }));

// ---------- static ----------
app.use("/images", express.static(path.join(ROOT, "images"), { maxAge: "7d", fallthrough: false }));
if (PROD) {
  const dist = path.join(ROOT, "dist");
  if (!fs.existsSync(path.join(dist, "index.html"))) console.error("[warn] dist/index.html missing: run `npm run build` first");
  app.use(express.static(dist, { index: false, setHeaders: (res, p) => { if (p.includes(`${path.sep}assets${path.sep}`)) res.setHeader("Cache-Control", "public, max-age=31536000, immutable"); } }));
  app.get("*", (req, res) => {
    if (req.path.startsWith("/uploads/") || path.extname(req.path)) return res.status(404).end(); // missing files must not become index.html
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(path.join(dist, "index.html"));
  });
}

app.use((err, req, res, _next) => {
  if (err instanceof multer.MulterError) return res.status(err.code === "LIMIT_FILE_SIZE" ? 413 : 400).json({ error: err.code === "LIMIT_FILE_SIZE" ? "file_too_large" : "upload_error" });
  if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "invalid_json" });
  console.error(`[error] ${req.method} ${req.path}:`, err.code || err.message); // never log bodies/secrets
  res.status(500).json({ error: "server_error" });
});

await db.migrate();
// Seed the bundled catalog only on a truly empty product table. This makes a
// fresh deployment usable while preserving any catalog an operator has added.
const productRows = await db.list("Product", { limit: 1 });
if (productRows.length === 0) {
  const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "server", "db.json"), "utf8"));
  for (const entity of ["Category", "Product", "PortfolioItem", "Testimonial", "TrustedInstitution", "SiteSettings"]) {
    for (const row of seed[entity] || []) await db.insert(entity, row, { mode: "skip" });
  }
  console.log("[db] imported bundled catalog into empty database");
}
const server = app.listen(PORT, "0.0.0.0", () => console.log(`Lenta Brilliant listening on port ${PORT} (${PROD ? "production" : "development"})`));
const shutdown = () => server.close(() => db.pool.end().finally(() => process.exit(0)));
process.on("SIGTERM", shutdown); process.on("SIGINT", shutdown);
