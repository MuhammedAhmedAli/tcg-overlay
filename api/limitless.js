// Vercel function: GET /api/limitless?path=/tournaments?game=PTCG&limit=40
// Fallback relay to the public Limitless tournament API (https://docs.limitlesstcg.com/developer), no key needed.
module.exports = async (req, res) => {
  const path = String(req.query.path || '');
  const ok = /^\/tournaments\?game=PTCG(&(limit|page|format)=[\w-]{1,20})*$/.test(path) || /^\/tournaments\/[\w-]{1,40}\/standings$/.test(path);
  if (!ok) return res.status(400).send('Bad path');
  try {
    const r = await fetch('https://play.limitlesstcg.com/api' + path, { headers: { 'user-agent': 'tcg-overlay-decklists' } });
    res.status(r.status);
    res.setHeader('content-type', 'application/json');
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, max-age=600, s-maxage=1800');
    return res.send(await r.text());
  } catch {
    return res.status(502).send('Limitless unavailable');
  }
};
