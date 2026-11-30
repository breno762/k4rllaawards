const { cookie, NAME } = require("./_session");

module.exports = (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  res.setHeader("Set-Cookie", cookie(NAME, "", 0));
  res.status(200).json({ ok: true });
};
