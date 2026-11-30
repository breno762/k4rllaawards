const { isAdmin } = require("./_lib");

module.exports = async (req, res) => {
  if (!isAdmin(req)) return res.status(401).json({ error: "senha" });
  const q = String(req.query.q || "").trim().slice(0, 100);
  if (q.length < 2) return res.status(200).json([]);
  if (!process.env.TMDB_TOKEN) return res.status(500).json({ error: "tmdb", detail: "TMDB_TOKEN não está configurado na Vercel (configure e faça Redeploy)." });
  try {
    const r = await fetch(
      "https://api.themoviedb.org/3/search/movie?language=pt-BR&include_adult=false&query=" + encodeURIComponent(q),
      { headers: { Authorization: "Bearer " + process.env.TMDB_TOKEN, accept: "application/json" } }
    );
    if (!r.ok) return res.status(502).json({ error: "tmdb", detail: "O TMDB recusou a busca (código " + r.status + "). Confira se TMDB_TOKEN é o \"API Read Access Token\" (o token longo), e não a API Key curta." });
    const j = await r.json();
    res.status(200).json(
      (j.results || []).slice(0, 6).map((m) => ({
        title: m.title,
        year: (m.release_date || "").slice(0, 4),
        poster: m.poster_path ? "https://image.tmdb.org/t/p/w342" + m.poster_path : "",
        rating: m.vote_average ? Math.round(m.vote_average * 10) / 10 : null,
        overview: (m.overview || "").slice(0, 140),
      }))
    );
  } catch (e) {
    res.status(500).json({ error: "erro" });
  }
};
