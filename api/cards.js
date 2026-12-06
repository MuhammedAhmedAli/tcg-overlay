// Vercel function: GET /api/cards?path=/v2/en/cards?name=goldeen
// Fallback relay to the free TCGdex card API (https://tcgdex.dev) for browsers that can't call it directly.
module.exports = async (req, res) => {
  const path = String(req.query.path || '');
  if (!/^\/v2\/en\/cards(\/[\w.-]+|\?name=[^&]{1,60})$/.test(path)) return res.status(400).send('Bad path');
  try {
    const r = await fetch('https://api.tcgdex.net' + path, { headers: { 'user-agent': 'tcg-overlay-card-search' } });
    res.status(r.status);
    res.setHeader('content-type', 'application/json');
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, max-age=3600, s-maxage=86400');
    return res.send(await r.text());
  } catch {
    return res.status(502).send('Card search unavailable');
  }
};
