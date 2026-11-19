import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SPECS, IMPORT_ORDER, schemaSql, validate, splitObject, fromRow, isSafeImageUrl } from "../lib/specs.js";
import { hashPassword, verifyPassword, signToken, verifyToken, makeLimiter, parseCookies, sessionCookie, sameOrigin, fingerprint } from "../lib/auth.js";
import { sniffImage } from "../lib/storage.js";
import { phoneMatches, publicOrder } from "../lib/util.js";

const seed = JSON.parse(fs.readFileSync(new URL("../db.json", import.meta.url), "utf8"));

test("every record in db.json validates and survives a DB round trip unchanged", () => {
  let n = 0;
  for (const entity of IMPORT_ORDER) {
    for (const rec of seed[entity] || []) {
      validate(entity, rec);
      const { values, extra } = splitObject(entity, rec);
      const row = { id: rec.id, ...values, extra, created_date: new Date(), updated_date: new Date() };
      const back = fromRow(entity, row);
      delete back.created_date; delete back.updated_date;
      assert.deepEqual(back, rec, `${entity} ${rec.id}`);
      n++;
    }
  }
  assert.equal(seed.Product.length, 20);
  assert.ok(n >= 44);
});

test("schema SQL covers every table, unique order_number and indexes", () => {
  const sql = schemaSql();
  for (const s of Object.values(SPECS)) assert.match(sql, new RegExp(`CREATE TABLE IF NOT EXISTS ${s.table} `));
  assert.match(sql, /orders_order_number_uq/);
  assert.match(sql, /products_ix1 ON products \(is_active, sort_order\)/);
  assert.doesNotMatch(sql, /DROP|TRUNCATE|DELETE/i);
});

test("product validation rejects bad input", () => {
  const ok = { name: "A", price: 100, colors: ["#fff"], color_images: [{ color: "#fff", image: "/images/a.png" }] };
  validate("Product", ok);
  assert.throws(() => validate("Product", { ...ok, name: " " }), /name_required/);
  assert.throws(() => validate("Product", { ...ok, price: -1 }), /invalid_price/);
  assert.throws(() => validate("Product", { ...ok, price: "abc" }), /invalid_price/);
  assert.throws(() => validate("Product", { ...ok, image: "javascript:alert(1)" }), /invalid_url/);
  assert.throws(() => validate("Product", { ...ok, color_images: [{ color: "#fff", image: "data:text/html,x" }] }), /invalid_color_images/);
  assert.throws(() => validate("Order", { status: "hacked" }), /invalid_status/);
  assert.equal(isSafeImageUrl("//evil.com/x.png"), false);
  assert.equal(isSafeImageUrl("https://res.cloudinary.com/x.jpg"), true);
});

test("unknown fields go to extra, defaults applied", () => {
  const { values, extra } = splitObject("Product", { name: "X", price: "1500", foo: "bar", _colors: [1] });
  assert.equal(values.price, 1500);
  assert.equal(values.is_active, true);
  assert.deepEqual(values.colors, []);
  assert.deepEqual(extra, { foo: "bar" });
});

test("password hashing and verification", async () => {
  const h = await hashPassword("correct horse battery");
  assert.ok(h.startsWith("scrypt$"));
  assert.equal(await verifyPassword("correct horse battery", h), true);
  assert.equal(await verifyPassword("wrong", h), false);
  assert.equal(await verifyPassword("x", "garbage"), false);
});

test("session tokens: valid, tampered, expired", () => {
  const secret = "s".repeat(40);
  const t = signToken({ sub: 1, fp: "ab" }, secret, 60, 1_000_000);
  assert.equal(verifyToken(t, secret, 1_000_000 + 30_000).sub, 1);
  assert.equal(verifyToken(t, secret, 1_000_000 + 61_000), null);
  assert.equal(verifyToken(t, "other".repeat(10), 1_000_000), null);
  const [b, s] = t.split(".");
  assert.equal(verifyToken(`${Buffer.from('{"sub":2,"exp":9999999999}').toString("base64url")}.${s}`, secret), null);
  assert.equal(verifyToken("nonsense", secret), null);
});

test("login rate limiter blocks after max and recovers after window", () => {
  const l = makeLimiter({ windowMs: 1000, max: 3 });
  for (let i = 0; i < 3; i++) assert.equal(l.hit("k", 0).ok, true);
  assert.equal(l.hit("k", 10).ok, false);
  assert.equal(l.hit("k", 1500).ok, true);
});

test("cookie flags and origin check", () => {
  const c = sessionCookie("tok", { secure: true });
  assert.match(c, /HttpOnly/); assert.match(c, /Secure/); assert.match(c, /SameSite=Lax/);
  assert.doesNotMatch(sessionCookie("tok", { secure: false }), /Secure/);
  assert.deepEqual(parseCookies("a=1; lb_session=x%20y"), { a: "1", lb_session: "x y" });
  assert.equal(sameOrigin({ headers: { origin: "https://shop.uz", host: "shop.uz" } }), true);
  assert.equal(sameOrigin({ headers: { origin: "https://evil.com", host: "shop.uz" } }), false);
  assert.equal(sameOrigin({ headers: { host: "shop.uz" } }), true);
  assert.equal(fingerprint("a").length, 16);
});

test("image sniffing accepts real images, rejects svg/html/fake mime", () => {
  const jpg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.alloc(20)]);
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(20)]);
  const webp = Buffer.concat([Buffer.from("RIFF"), Buffer.alloc(4), Buffer.from("WEBP"), Buffer.alloc(8)]);
  assert.equal(sniffImage(jpg).mime, "image/jpeg");
  assert.equal(sniffImage(png).ext, "png");
  assert.equal(sniffImage(webp).mime, "image/webp");
  assert.equal(sniffImage(Buffer.from("<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>")), null);
  assert.equal(sniffImage(Buffer.from("<html><body>hello world</body></html>")), null);
});

test("every image path in db.json exists on disk", () => {
  const missing = [];
  const walk = (v) => { if (typeof v === "string" && v.startsWith("/images/") && !fs.existsSync(new URL(`../..${v}`, import.meta.url))) missing.push(v); else if (v && typeof v === "object") Object.values(v).forEach(walk); };
  walk(seed);
  assert.deepEqual([...new Set(missing)], []);
});

test("order tracking: phone matching ignores formatting and exposes no private fields", () => {
  assert.equal(phoneMatches("+998 95 017 22 96", "950172296"), true);
  assert.equal(phoneMatches("+998950172296", "(95) 017-22-96"), true);
  assert.equal(phoneMatches("+998950172296", "950172297"), false);
  assert.equal(phoneMatches("123", "123"), false);
  const pub = publicOrder({ order_number: "LB-1", status: "new", phone: "+998950172296", notes: "secret", customer_name: "A", total: 5, items: [{ name: "X", quantity: 1, price: 5, product_id: "p" }] });
  assert.equal(pub.phone, undefined); assert.equal(pub.notes, undefined); assert.equal(pub.customer_name, undefined);
  assert.deepEqual(Object.keys(pub.items[0]).sort(), ["color", "image", "name", "price", "quantity"]);
});
