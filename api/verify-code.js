// POST /api/verify-code  { phone, code }  -> проверяет код и выдаёт токен сессии
const L = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const c = L.config();
  if (!c.sms || !c.secret) return L.notConfigured(res);

  const b = L.body(req);
  const phone = L.normPhone(b.phone, c.allowed);
  const code = String(b.code || '').replace(/\s+/g, '');
  if (!phone || !/^\d{4,8}$/.test(code)) {
    return res.status(400).json({ error: 'bad_input', message: 'Введи код из SMS.' });
  }

  try {
    const r = await L.twilioVerify('VerificationCheck', { To: phone, Code: code });

    if (r.ok && r.data.status === 'approved') {
      const s = L.newSession(phone, c.secret);
      return res.status(200).json({ ok: true, token: s.token, exp: s.exp, phone });
    }
    if (r.status === 404) {
      return res.status(400).json({ error: 'expired', message: 'Код устарел или не запрашивался. Запроси новый код.' });
    }
    if (r.status === 429 || (r.data && r.data.code === 60202)) {
      return res.status(429).json({ error: 'too_many', message: 'Слишком много неверных попыток. Запроси новый код.' });
    }
    if (r.ok) {
      return res.status(400).json({ error: 'wrong_code', message: 'Неверный код. Проверь и попробуй ещё раз.' });
    }
    console.error('twilio check error', r.status, r.data && r.data.code);
    return res.status(502).json({ error: 'provider', message: 'Не удалось проверить код. Попробуй позже.' });
  } catch (e) {
    console.error('verify-code failed', e && e.message);
    return res.status(502).json({ error: 'provider', message: 'Не удалось проверить код. Попробуй позже.' });
  }
};
