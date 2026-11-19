import crypto from "node:crypto";

const SIGS = [
  ["image/jpeg", "jpg", (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff],
  ["image/png", "png", (b) => b.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))],
  ["image/gif", "gif", (b) => b.slice(0, 4).toString("latin1") === "GIF8"],
  ["image/webp", "webp", (b) => b.slice(0, 4).toString("latin1") === "RIFF" && b.slice(8, 12).toString("latin1") === "WEBP"]
];
// Detect real image type from file bytes (client MIME type is not trusted). SVG is rejected on purpose.
export function sniffImage(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12) return null;
  const hit = SIGS.find(([, , t]) => t(buf));
  return hit ? { mime: hit[0], ext: hit[1] } : null;
}

export const cloudinaryConfigured = () => !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

async function toCloudinary(buf, mime) {
  const cloud = process.env.CLOUDINARY_CLOUD_NAME, key = process.env.CLOUDINARY_API_KEY, secret = process.env.CLOUDINARY_API_SECRET;
  const timestamp = Math.floor(Date.now() / 1000), folder = "lenta-brilliant";
  const signature = crypto.createHash("sha1").update(`folder=${folder}&timestamp=${timestamp}${secret}`).digest("hex");
  const form = new FormData();
  form.append("file", new Blob([buf], { type: mime }), "upload");
  form.append("api_key", key); form.append("timestamp", String(timestamp)); form.append("folder", folder); form.append("signature", signature);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${cloud}/image/upload`, { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) throw new Error(`cloudinary_failed_${res.status}`);
  return data.secure_url;
}

// Persistent storage: Cloudinary if configured, otherwise PostgreSQL (never the ephemeral disk).
export async function saveImage(buf) {
  const t = sniffImage(buf);
  if (!t) throw Object.assign(new Error("unsupported_image_type"), { status: 415 });
  if (cloudinaryConfigured()) return toCloudinary(buf, t.mime);
  const { pool } = await import("./db.js");
  const id = `${crypto.randomBytes(12).toString("hex")}.${t.ext}`;
  await pool.query("INSERT INTO uploads (id, mime, size, data) VALUES ($1,$2,$3,$4)", [id, t.mime, buf.length, buf]);
  return `/uploads/${id}`;
}
export async function readUpload(id) {
  if (!/^[a-f0-9]{24}\.(jpg|png|gif|webp)$/.test(id)) return null;
  const { pool } = await import("./db.js");
  const { rows } = await pool.query("SELECT mime, data FROM uploads WHERE id = $1", [id]);
  return rows[0] || null;
}
