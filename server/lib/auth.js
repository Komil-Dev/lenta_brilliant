import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);
const N = 16384, R = 8, P = 1;
export const COOKIE = "lb_session";
export const SESSION_SECONDS = 7 * 24 * 3600;

export async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(pw, salt, 64, { N, r: R, p: P });
  return `scrypt$${N}$${R}$${P}$${salt.toString("hex")}$${key.toString("hex")}`;
}
export async function verifyPassword(pw, stored) {
  try {
    const [alg, n, r, p, saltHex, keyHex] = String(stored).split("$");
    if (alg !== "scrypt") return false;
    const key = Buffer.from(keyHex, "hex");
    const test = await scrypt(String(pw), Buffer.from(saltHex, "hex"), key.length, { N: +n, r: +r, p: +p });
    return crypto.timingSafeEqual(key, test);
  } catch { return false; }
}

let devSecret;
export function getSecret() {
  const s = process.env.SESSION_SECRET;
  if (s && s.length >= 32) return s;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET (min 32 chars) is required in production");
  return (devSecret ||= crypto.randomBytes(32).toString("hex"));
}
const b64 = (b) => Buffer.from(b).toString("base64url");
const sign = (data, secret) => crypto.createHmac("sha256", secret).update(data).digest("base64url");
export const fingerprint = (hash) => crypto.createHash("sha256").update(String(hash)).digest("hex").slice(0, 16);

export function signToken(payload, secret = getSecret(), ttl = SESSION_SECONDS, now = Date.now()) {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(now / 1000) + ttl }));
  return `${body}.${sign(body, secret)}`;
}
export function verifyToken(token, secret = getSecret(), now = Date.now()) {
  if (typeof token !== "string") return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  const expected = sign(body, secret);
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const p = JSON.parse(Buffer.from(body, "base64url").toString());
    return p.exp > Math.floor(now / 1000) ? p : null;
  } catch { return null; }
}

export function parseCookies(header = "") {
  const out = {};
  for (const part of String(header).split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}
export function sessionCookie(token, { secure, maxAge = SESSION_SECONDS }) {
  return `${COOKIE}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

export function makeLimiter({ windowMs, max }) {
  const hits = new Map();
  return {
    hit(key, now = Date.now()) {
      const e = hits.get(key);
      if (!e || e.reset <= now) { hits.set(key, { n: 1, reset: now + windowMs }); return { ok: true }; }
      e.n += 1;
      return e.n > max ? { ok: false, retryAfter: Math.ceil((e.reset - now) / 1000) } : { ok: true };
    },
    clear(key) { hits.delete(key); },
    sweep(now = Date.now()) { for (const [k, e] of hits) if (e.reset <= now) hits.delete(k); }
  };
}

export function sameOrigin(req, extra = []) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const host = new URL(origin).host;
    return host === req.headers.host || extra.includes(origin);
  } catch { return false; }
}
