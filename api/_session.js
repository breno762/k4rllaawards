const crypto = require("crypto");

const NAME = "k4session";
const b64 = (s) => Buffer.from(s).toString("base64url");
const mac = (body) =>
  crypto.createHmac("sha256", process.env.SESSION_SECRET || "").update(body).digest("base64url");

exports.NAME = NAME;
exports.configured = () =>
  !!(process.env.TWITCH_CLIENT_ID && process.env.TWITCH_CLIENT_SECRET && (process.env.SESSION_SECRET || "").length >= 16);

exports.sign = (data) => {
  const body = b64(JSON.stringify(data));
  return body + "." + mac(body);
};

exports.readCookies = (req) => {
  const out = {};
  String(req.headers.cookie || "").split(";").forEach((c) => {
    const i = c.indexOf("=");
    if (i > 0) {
      try { out[c.slice(0, i).trim()] = decodeURIComponent(c.slice(i + 1).trim()); } catch (e) {}
    }
  });
  return out;
};

// Devolve { id, login, name, img } do usuário logado na Twitch, ou null.
exports.getUser = (req) => {
  if ((process.env.SESSION_SECRET || "").length < 16) return null;
  const tok = exports.readCookies(req)[NAME];
  if (!tok) return null;
  const [body, sig] = tok.split(".");
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(mac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const u = JSON.parse(Buffer.from(body, "base64url").toString());
    if (!u.id || !(u.exp > Date.now())) return null;
    return { id: String(u.id), login: u.login, name: u.name, img: u.img };
  } catch (e) {
    return null;
  }
};

exports.cookie = (name, val, maxAge) =>
  `${name}=${encodeURIComponent(val)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;

exports.baseUrl = (req) =>
  (process.env.SITE_URL || "https://" + (req.headers["x-forwarded-host"] || req.headers.host)).replace(/\/+$/, "");
