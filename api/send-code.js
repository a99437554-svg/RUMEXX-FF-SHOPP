// POST /api/send-code  { phone: "+992409022222" }  -> отправляет SMS с кодом
const L = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const c = L.config();
  if (!c.sms || !c.secret) return L.notConfigured(res);

  const phone = L.normPhone(L.body(req).phone, c.allowed);
  if (!phone) {
    return res.status(400).json({ error: 'bad_phone', message: 'Проверь номер телефона.' });
  }

  try {
    const r = await L.twilioVerify('Verifications', {
      To: phone,
      Channel: 'sms',
      Locale: 'ru',
      CustomFriendlyName: c.brand
    });
    if (r.ok) return res.status(200).json({ ok: true });

    const code = r.data && r.data.code;
    if (r.status === 429 || code === 60203) {
      return res.status(429).json({ error: 'too_many', message: 'Слишком много запросов кода. Подожди несколько минут и попробуй снова.' });
    }
    if (code === 60200 || code === 21211 || code === 60205) {
      return res.status(400).json({ error: 'bad_phone', message: 'На этот номер нельзя отправить SMS. Проверь номер.' });
    }
    console.error('twilio send error', r.status, code);
    return res.status(502).json({ error: 'provider', message: 'Не удалось отправить SMS. Попробуй позже.' });
  } catch (e) {
    console.error('send-code failed', e && e.message);
    return res.status(502).json({ error: 'provider', message: 'Не удалось отправить SMS. Попробуй позже.' });
  }
};
