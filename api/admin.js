const { sb, isAdmin, CATS, UUID } = require("./_lib");
const clip = (v, n) => String(v || "").trim().slice(0, n);


// Links do Lightshot (prnt.sc / prntscr.com) abrem uma PÁGINA, não a imagem.
// Aqui descobrimos o endereço real da imagem dentro da página. Só esses dois
// sites são lidos pelo servidor; qualquer outro link https é usado como está.
const LS_HOSTS = new Set(["prnt.sc", "www.prnt.sc", "prntscr.com", "www.prntscr.com"]);
const LS_ERRO = "Não consegui ler o link do Lightshot (o site às vezes bloqueia leitura automática). Abra o link, clique com o botão direito na imagem, escolha \"Copiar endereço da imagem\" e cole aqui.";

function pickImage(html) {
  const pats = [
    /<meta[^>]+property=["']og:image["'][^>]*content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]*property=["']og:image["']/i,
    /<img[^>]+id=["']screenshot-image["'][^>]*src=["']([^"']+)["']/i,
    /<img[^>]+src=["']([^"']+)["'][^>]*id=["']screenshot-image["']/i,
    /<img[^>]+class=["'][^"']*screenshot-image[^"']*["'][^>]*src=["']([^"']+)["']/i,
  ];
  for (const re of pats) {
    const m = html.match(re);
    if (m) return m[1].replace(/&amp;/g, "&");
  }
  return "";
}

async function resolveImage(raw) {
  let u;
  try { u = new URL(String(raw || "").trim()); } catch (e) { return ""; }
  if (!LS_HOSTS.has(u.hostname)) return u.protocol === "https:" ? u.href : "";
  let url = "https://" + u.host + u.pathname;
  for (let i = 0; i < 3; i++) {
    const r = await fetch(url, {
      redirect: "manual",
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (r.status >= 300 && r.status < 400) {
      const loc = r.headers.get("location");
      if (!loc) break;
      const n = new URL(loc, url);
      if (n.protocol !== "https:" || !LS_HOSTS.has(n.hostname)) break;
      url = n.href;
      continue;
    }
    if (!r.ok) break;
    const found = pickImage(await r.text());
    if (!found) break;
    const img = new URL(found, url);
    if (img.protocol === "https:" && img.href.length <= 500) return img.href;
    break;
  }
  const err = new Error(LS_ERRO);
  err.lightshot = true;
  throw err;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).end();
  if (!isAdmin(req)) return res.status(401).json({ error: "senha" });
  try {
    const b = req.body || {};
    if (b.action === "check") return res.status(200).json({ ok: true });
    if (b.action === "add") {
      if (!CATS.includes(b.cat) || !clip(b.name, 120)) return res.status(400).json({ error: "dados" });
      const img = await resolveImage(clip(b.img, 500));
      const rating = Number(b.rating);
      await sb("nominees", {
        method: "POST",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({
          cat: b.cat,
          name: clip(b.name, 120),
          descr: clip(b.descr, 160),
          year: clip(b.year, 4),
          img,
          rating: Number.isFinite(rating) && rating > 0 ? Math.min(10, rating) : null,
        }),
      });
      return res.status(200).json({ ok: true });
    }
    if (b.action === "remove") {
      if (!UUID.test(String(b.id))) return res.status(400).json({ error: "id" });
      await sb("nominees?id=eq." + b.id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      return res.status(200).json({ ok: true });
    }
    res.status(400).json({ error: "acao" });
  } catch (e) {
    if (e && e.lightshot) return res.status(400).json({ error: "lightshot", detail: e.message });
    res.status(500).json({ error: "erro", detail: String((e && e.message) || e).slice(0, 300) });
  }
};
