const crypto = require("crypto");
const { cookie, baseUrl, configured } = require("../_session");

module.exports = (req, res) => {
  if (!configured()) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Login da Twitch não configurado: defina TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET e SESSION_SECRET (16+ caracteres) na Vercel e faça Redeploy.");
  }
  const state = crypto.randomBytes(16).toString("hex");
  const url = "https://id.twitch.tv/oauth2/authorize?" + new URLSearchParams({
    client_id: process.env.TWITCH_CLIENT_ID,
    redirect_uri: baseUrl(req) + "/api/twitch/callback",
    response_type: "code",
    scope: "",
    state,
  });
  res.setHeader("Set-Cookie", cookie("k4state", state, 600));
  res.statusCode = 302;
  res.setHeader("Location", url);
  res.end();
};
