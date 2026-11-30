const crypto = require("crypto");
const { SUPABASE_URL, SUPABASE_SERVICE_KEY } = process.env;

exports.CATS = ["movie", "mod", "vip", "pet", "emote", "gay", "comando", "traidor", "live", "engavetado", "corno"];
exports.UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

exports.sb = async (path, opt = {}) => {
  if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) throw new Error("Variáveis SUPABASE_URL e/ou SUPABASE_SERVICE_KEY não estão configuradas na Vercel (configure e faça Redeploy).");
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...opt,
    headers: {
      apikey: SUPABASE_SERVICE_KEY,
      Authorization: "Bearer " + SUPABASE_SERVICE_KEY,
      "Content-Type": "application/json",
      ...(opt.headers || {}),
    },
  });
  const t = await r.text();
  if (!r.ok) throw new Error(t || String(r.status));
  return t ? JSON.parse(t) : null;
};

const same = (x, y) => {
  const a = Buffer.from(String(x)), b = Buffer.from(String(y));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
};

exports.isAdmin = (req) => {
  const u = process.env.ADMIN_USER, p = process.env.ADMIN_PASSWORD;
  if (!u || !p) return false;
  const okU = same(req.headers["x-admin-user"] || "", u);
  const okP = same(req.headers["x-admin-password"] || "", p);
  return okU && okP;
};
