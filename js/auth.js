/* ================= ВХОД ПО НОМЕРУ ТЕЛЕФОНА (SMS-КОД) ================= */
(function () {
  const KEY = 'rx_session';
  const API = '/api';
  const COUNTRIES = [
    { cc: '992', name: 'Таджикистан', len: 9 },
    { cc: '7',   name: 'Россия / Казахстан', len: 10 },
    { cc: '998', name: 'Узбекистан', len: 9 },
    { cc: '996', name: 'Кыргызстан', len: 9 }
  ];
  const RESEND_SEC = 60;
  // Кнопка «пропустить» показывается ТОЛЬКО при локальной разработке (VS Code / файл), на настоящем сайте её нет
  const IS_DEV = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname);

  /* --- безопасное хранилище --- */
  const mem = {};
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return k in mem ? mem[k] : null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = String(v); } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { delete mem[k]; } }
  };
  const readSession = () => { try { return JSON.parse(ls.get(KEY) || 'null'); } catch (e) { return null; } };
  const localValid = s => !!(s && s.phone && (s.dev || (s.token && s.exp > Date.now())));

  const root = document.documentElement;
  const gate = document.getElementById('authGate');
  let phoneFull = '';   // +992409022222
  let timer = null;

  /* --- публичные методы для app.js --- */
  window.AUTH = {
    phone() { const s = readSession(); return localValid(s) ? s.phone : ''; },
    logout() { stopTimer(); ls.del(KEY); phoneFull = ''; lock(); step1(); }
  };

  const lock = () => { root.classList.add('locked'); updateLogout(); };
  const unlock = () => { root.classList.remove('locked'); updateLogout(); };
  function updateLogout() {
    const a = document.getElementById('logoutLink');
    if (!a) return;
    const p = window.AUTH.phone();
    a.style.display = p ? '' : 'none';
    a.textContent = p ? '🔓 Выйти (' + p + ')' : '';
  }

  /* --- вспомогательное --- */
  const $ = id => document.getElementById(id);
  const fmt = p => { // +992 40 902 2222
    const m = /^\+(992|998|996)(\d{2})(\d{3})(\d{4})$/.exec(p);
    return m ? `+${m[1]} ${m[2]} ${m[3]} ${m[4]}` : p;
  };
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function setErr(t) { const e = $('aErr'); if (e) { e.textContent = t || ''; e.classList.toggle('show', !!t); } }
  function busy(btn, on, text) { if (!btn) return; btn.disabled = on; if (text) btn.dataset.t = btn.dataset.t || btn.textContent; btn.textContent = on ? (text || '…') : (btn.dataset.t || btn.textContent); }

  async function api(path, opts) {
    let r;
    try { r = await fetch(API + path, opts); }
    catch (e) { return { status: 0, data: { message: 'Нет связи с сервером. Проверь интернет.' } }; }
    let d = {};
    try { d = await r.json(); } catch (e) {}
    return { status: r.status, data: d };
  }
  /* --- шаг 1: номер телефона --- */
  function step1() {
    stopTimer();
    gate.innerHTML = `
    <div class="auth-box glass">
      <div class="auth-logo"><span class="auth-hat">🎅</span> <b>RUMEX SHOP FF</b></div>
      <h2>Вход в магазин</h2>
      <p class="auth-p">Введи номер телефона — мы отправим SMS с кодом подтверждения.</p>
      <label class="auth-l">Номер телефона
        <div class="auth-phone">
          <select id="aCc" aria-label="Код страны">${COUNTRIES.map(c => `<option value="${c.cc}">+${c.cc} · ${c.name}</option>`).join('')}</select>
          <input id="aPhone" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="409022222" maxlength="14">
        </div>
      </label>
      <div class="auth-err" id="aErr" role="alert"></div>
      <button type="button" class="btn block" id="aSend">Получить код</button>
      <div class="auth-warn">🔒 Мы отправим код только на этот номер. Никому его не сообщай.</div>
      ${IS_DEV ? '<button type="button" class="auth-dev" id="aDev">Пропустить (только для разработки, на сайте этой кнопки нет)</button>' : ''}
    </div>`;
    const saved = ls.get('rx_last_phone');
    if (saved) { const m = COUNTRIES.find(c => saved.startsWith('+' + c.cc)); if (m) { $('aCc').value = m.cc; $('aPhone').value = saved.slice(m.cc.length + 1); } }
    $('aSend').onclick = sendCode;
    $('aPhone').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendCode(); } });
    const dv = $('aDev'); if (dv) dv.onclick = () => { ls.set(KEY, JSON.stringify({ dev: true, phone: '+000 (разработка)' })); unlock(); };
    setTimeout(() => { try { $('aPhone').focus(); } catch (e) {} }, 50);
  }

  async function sendCode() {
    const cc = $('aCc').value, c = COUNTRIES.find(x => x.cc === cc);
    let digits = $('aPhone').value.replace(/\D+/g, '');
    if (digits.startsWith(cc) && digits.length === cc.length + c.len) digits = digits.slice(cc.length); // ввели с кодом страны
    digits = digits.replace(/^0+/, '');
    if (digits.length !== c.len) { setErr(`Номер должен содержать ${c.len} цифр (без кода страны +${cc}).`); return; }
    setErr('');
    phoneFull = '+' + cc + digits;
    const btn = $('aSend'); busy(btn, true, 'Отправляем…');
    const r = await api('/send-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phoneFull }) });
    busy(btn, false);
    if (r.status === 200 && r.data.ok) { ls.set('rx_last_phone', phoneFull); step2(); return; }
    if (r.status === 404 || r.status === 405) {
      setErr('Сервер SMS недоступен. Вход работает только на опубликованном сайте (Vercel) с подключённым SMS.'); return;
    }
    setErr(r.data.message || 'Не удалось отправить SMS. Попробуй позже.');
  }

  /* --- шаг 2: код из SMS --- */
  function step2() {
    gate.innerHTML = `
    <div class="auth-box glass">
      <div class="auth-logo"><span class="auth-hat">🎅</span> <b>RUMEX SHOP FF</b></div>
      <h2>Введи код из SMS</h2>
      <p class="auth-p">Мы отправили код на <b>${fmt(phoneFull)}</b>. В SMS будет указано <b>Rumex Shop</b>.</p>
      <input id="aCode" class="auth-code" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="••••••" aria-label="Код из SMS">
      <div class="auth-err" id="aErr" role="alert"></div>
      <button type="button" class="btn block" id="aVerify">Подтвердить</button>
      <div class="auth-warn strong">⚠️ <b>Никому не сообщай этот код.</b> Сотрудники Rumex Shop никогда не просят его — ни в WhatsApp, ни по телефону. Код нужен только для входа на сайт.</div>
      <div class="auth-links">
        <button type="button" id="aResend" disabled>Отправить снова</button>
        <button type="button" id="aBack">Изменить номер</button>
      </div>
    </div>`;
    $('aVerify').onclick = verify;
    $('aCode').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); verify(); } });
    $('aCode').addEventListener('input', e => { e.target.value = e.target.value.replace(/\D+/g, ''); if (e.target.value.length === 6) verify(); });
    $('aBack').onclick = step1;
    $('aResend').onclick = resend;
    startTimer();
    setTimeout(() => { try { $('aCode').focus(); } catch (e) {} }, 50);
  }
  function startTimer() {
    stopTimer(); let left = RESEND_SEC; const b = $('aResend');
    const tick = () => { if (!b) return; if (left > 0) { b.disabled = true; b.textContent = `Отправить снова (${left})`; left--; } else { b.disabled = false; b.textContent = 'Отправить снова'; stopTimer(); } };
    tick(); timer = setInterval(tick, 1000);
  }
  async function resend() {
    const b = $('aResend'); b.disabled = true; setErr('');
    const r = await api('/send-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phoneFull }) });
    if (r.status === 200 && r.data.ok) { setErr(''); const e = $('aErr'); e.textContent = 'Новый код отправлен ✅'; e.classList.add('show', 'ok'); startTimer(); }
    else { setErr(r.data.message || 'Не удалось отправить SMS.'); startTimer(); }
  }
  let verifying = false;
  async function verify() {
    if (verifying) return;
    const code = $('aCode').value.replace(/\D+/g, '');
    if (code.length < 4) { setErr('Введи код из SMS.'); return; }
    verifying = true; const e0 = $('aErr'); e0.classList.remove('ok'); setErr('');
    const btn = $('aVerify'); busy(btn, true, 'Проверяем…');
    const r = await api('/verify-code', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: phoneFull, code }) });
    verifying = false; busy(btn, false);
    if (r.status === 200 && r.data.ok && r.data.token) {
      ls.set(KEY, JSON.stringify({ token: r.data.token, exp: r.data.exp, phone: r.data.phone || phoneFull }));
      stopTimer(); unlock();
      try { if (typeof confetti === 'function') confetti(); } catch (e) {}
      return;
    }
    setErr(r.data.message || 'Неверный код.');
    const c = $('aCode'); if (c) { c.value = ''; c.focus(); }
  }

  /* --- проверка сохранённого входа --- */
  async function check() {
    const s = readSession();
    if (!localValid(s)) { ls.del(KEY); lock(); step1(); return; }
    updateLogout();
    if (s.dev) return;
    // Фоново спрашиваем сервер: токен подделать нельзя, он подписан секретом сервера
    const r = await api('/session', { headers: { Authorization: 'Bearer ' + s.token } });
    if (r.status === 401) { ls.del(KEY); lock(); step1(); }
    // при ошибке сети / 404 (сайт без сервера) оставляем вход как есть до окончания срока
  }

  document.addEventListener('click', e => {
    if (e.target.closest('[data-logout]') || e.target.closest('#logoutLink')) { e.preventDefault(); window.AUTH.logout(); }
  });

  check();
})();
