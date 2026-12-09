// GET /api/session  (заголовок Authorization: Bearer <токен>) -> проверяет, что вход ещё действует
const L = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const c = L.config();
  if (!c.secret) return L.notConfigured(res);

  const h = String(req.headers.authorization || '');
  const d = L.verifyToken(h.replace(/^Bearer\s+/i, ''), c.secret);
  if (!d) return res.status(401).json({ error: 'unauthorized' });
  return res.status(200).json({ ok: true, phone: d.p, exp: d.e });
};
