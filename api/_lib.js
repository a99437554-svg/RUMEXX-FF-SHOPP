// Общие функции для api. Файлы с "_" в начале Vercel не превращает в адреса.
const crypto = require('crypto');

const SESSION_DAYS = 30;

function config() {
  const e = process.env;
  const sms = !!(e.TWILIO_ACCOUNT_SID && e.TWILIO_AUTH_TOKEN && e.TWILIO_VERIFY_SID);
  return {
    sms,
    secret: e.SESSION_SECRET || '',
    // разрешённые коды стран, через запятую
    allowed: (e.ALLOWED_PREFIXES || '+992,+7,+998,+996').split(',').map(s => s.trim()).filter(Boolean),
    brand: e.BRAND_NAME || 'Rumex Shop'
  };
}

function notConfigured(res) {
  return res.status(503).json({
    error: 'not_configured',
    message: 'Отправка SMS ещё не подключена. Владельцу сайта нужно добавить ключи в настройках Vercel.'
  });
}

function body(req) {
  const b = req.body;
  if (b && typeof b === 'object') return b;
  try { return JSON.parse(b || '{}'); } catch (e) { return {}; }
}

// Номер в формате +992409022222
function normPhone(raw, allowed) {
  const p = String(raw || '').replace(/[\s()-]/g, '');
  if (!/^\+[1-9]\d{8,14}$/.test(p)) return null;
  if (allowed && allowed.length && !allowed.some(a => p.startsWith(a))) return null;
  return p;
}

// ---- подписанный токен сессии (HMAC), хранится на телефоне клиента ----
function sign(payload, secret) {
  const p = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const s = crypto.createHmac('sha256', secret).update(p).digest('base64url');
  return p + '.' + s;
}
function verifyToken(token, secret) {
  if (!token || !secret) return null;
  const [p, s] = String(token).split('.');
  if (!p || !s) return null;
  const good = crypto.createHmac('sha256', secret).update(p).digest('base64url');
  const a = Buffer.from(s), b = Buffer.from(good);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const d = JSON.parse(Buffer.from(p, 'base64url').toString());
    if (!d.p || !d.e || d.e < Date.now()) return null;
    return d;
  } catch (e) { return null; }
}
function newSession(phone, secret) {
  const exp = Date.now() + SESSION_DAYS * 864e5;
  return { token: sign({ p: phone, e: exp }, secret), exp };
}

// ---- SMS через Twilio Verify. Генерацию кода, срок жизни и лимит попыток ведёт сам Twilio ----
async function twilioVerify(path, params) {
  const e = process.env;
  const url = `https://verify.twilio.com/v2/Services/${e.TWILIO_VERIFY_SID}/${path}`;
  const auth = Buffer.from(`${e.TWILIO_ACCOUNT_SID}:${e.TWILIO_AUTH_TOKEN}`).toString('base64');
  const r = await fetch(url, {
    method: 'POST',
    headers: { Authorization: 'Basic ' + auth, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(params)
  });
  let j = {};
  try { j = await r.json(); } catch (e2) {}
  return { status: r.status, ok: r.ok, data: j };
}

module.exports = { config, notConfigured, body, normPhone, sign, verifyToken, newSession, twilioVerify };
