// Vercel function: GET /api/img?url=<image url>
// Re-serves a remote image with CORS headers so the overlay can cache it
// in localStorage and include it in PNG exports.
const MAX_BYTES = 8 * 1024 * 1024;
const PRIVATE = /^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|\[?::1\]?$|\[?f[cd])/i;

module.exports = async (req, res) => {
  let target;
  try { target = new URL(String(req.query.url || '')); } catch { return res.status(400).send('Bad url'); }
  if (!/^https?:$/.test(target.protocol)) return res.status(400).send('Bad url');
  if (PRIVATE.test(target.hostname) && !process.env.TCG_ALLOW_PRIVATE) return res.status(403).send('Host not allowed');
  try {
    const r = await fetch(target, { redirect: 'follow', headers: { 'user-agent': 'tcg-overlay-image-proxy' } });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !type.startsWith('image/')) return res.status(415).send('Not an image');
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > MAX_BYTES) return res.status(413).send('Image too large');
    res.setHeader('content-type', type);
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('cache-control', 'public, max-age=86400, s-maxage=604800');
    return res.send(buf);
  } catch {
    return res.status(502).send('Could not fetch image');
  }
};
