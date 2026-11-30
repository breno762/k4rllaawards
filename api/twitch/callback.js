const { cookie, baseUrl, configured, readCookies, sign, NAME } = require("../_session");

module.exports = async (req, res) => {
  const back = (ok) => {
    res.statusCode = 302;
    res.setHeader("Location", ok ? "/" : "/?login=erro");
    res.end();
  };
  try {
    const { code, state } = req.query || {};
    const saved = readCookies(req).k4state;
    if (!configured() || !code || !state || !saved || state !== saved) return back(false);

    const id = process.env.TWITCH_CLIENT_ID;
    const tr = await fetch("https://id.twitch.tv/oauth2/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: id,
        client_secret: process.env.TWITCH_CLIENT_SECRET,
        code: String(code),
        grant_type: "authorization_code",
        redirect_uri: baseUrl(req) + "/api/twitch/callback",
      }),
    });
    const t = await tr.json();
    if (!tr.ok || !t.access_token) return back(false);

    const ur = await fetch("https://api.twitch.tv/helix/users", {
      headers: { Authorization: "Bearer " + t.access_token, "Client-Id": id },
    });
    const d = ((await ur.json()).data || [])[0];
    if (!ur.ok || !d) return back(false);

    const days30 = 30 * 24 * 3600;
    const session = sign({ id: d.id, login: d.login, name: d.display_name, img: d.profile_image_url, exp: Date.now() + days30 * 1000 });
    res.setHeader("Set-Cookie", [cookie(NAME, session, days30), cookie("k4state", "", 0)]);
    back(true);
  } catch (e) {
    back(false);
  }
};
