const { sb, CATS, UUID } = require("./_lib");
const { getUser } = require("./_session");

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  try {
    const u = getUser(req);
    if (!u) return res.status(401).json({ error: "login" });
    const { cat, nomineeId } = req.body || {};
    if (!CATS.includes(cat) || !UUID.test(String(nomineeId))) return res.status(400).json({ error: "dados" });
    const ok = await sb(`nominees?id=eq.${nomineeId}&cat=eq.${cat}&select=id`);
    if (!ok.length) return res.status(404).json({ error: "indicado" });
    await sb("votes?on_conflict=voter,cat", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ voter: "twitch:" + u.id, cat, nominee_id: nomineeId }),
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: "erro" });
  }
};
