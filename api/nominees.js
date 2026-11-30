const { sb, isAdmin } = require("./_lib");
const { getUser } = require("./_session");

module.exports = async (req, res) => {
  try {
    const nominees = await sb("nominee_counts?select=*&order=created_at.desc");
    const u = getUser(req);
    const mine = {};
    if (u) {
      const rows = await sb("votes?voter=eq." + encodeURIComponent("twitch:" + u.id) + "&select=cat,nominee_id");
      (rows || []).forEach((r) => (mine[r.cat] = r.nominee_id));
    }
    res.setHeader("Cache-Control", "no-store");
    // A contagem de votos é segredo até a live: só a administração recebe os números.
    const admin = isAdmin(req);
    const list = admin ? nominees : nominees.map(({ votes, ...n }) => n);
    res.status(200).json({ nominees: list, mine, user: u ? { name: u.name, login: u.login, img: u.img } : null });
  } catch (e) {
    res.status(500).json({ error: "erro" });
  }
};
