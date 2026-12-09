/* ================= НАСТРОЙКИ ================= */
const PHONE_SHOW = '409022222';          // как показывается на сайте
const WA_NUMBER  = '992409022222';       // для WhatsApp нужен международный формат: 992 (Таджикистан) + номер
const SITE_URL   = '';                   // после публикации впишите адрес сайта, например 'https://rumexshop.com'
const waLink = (text) => 'https://wa.me/' + WA_NUMBER + (text ? '?text=' + encodeURIComponent(text) : '');

const store=(()=>{try{localStorage.setItem('_t','1');localStorage.removeItem('_t');return localStorage}catch(e){const m={};return{getItem:k=>(k in m?m[k]:null),setItem:(k,v)=>{m[k]=String(v)}}}})();

/* ================= ТОВАРЫ (цены в сомони) ================= */
const PRODUCTS = [
  {id:'d100', type:'d', name:'110 алмазов', base:100, bonus:10, price:8.95, c:['#22d3ee','#3b82f6'], gems:1},
  {id:'d310', type:'d', name:'341 алмаз', base:310, bonus:31, price:27.95, c:['#34d399','#06b6d4'], gems:2},
  {id:'d520', type:'d', name:'572 алмаза', base:520, bonus:52, price:45.20, c:['#a78bfa','#6366f1'], gems:3},
  {id:'d1060', type:'d', name:'1 166 алмазов', base:1060, bonus:106, price:85.55, c:['#f472b6','#a855f7'], gems:4},
  {id:'d2180', type:'d', name:'2 398 алмазов', base:2180, bonus:218, price:171.10, c:['#fbbf24','#f97316'], gems:5},
  {id:'d5600', type:'d', name:'6 160 алмазов', base:5600, bonus:560, price:437.10, c:['#f87171','#dc2626'], gems:6},
  {id:'v1', type:'v', name:'Недельный ваучер Lite', desc:'90 алмазов за 7 дней', tag:'WEEK LITE', price:4.75, c:['#38bdf8','#0ea5e9'], icon:'📅'},
  {id:'v2', type:'v', name:'Ваучер на неделю', desc:'450 алмазов за 7 дней', tag:'WEEK', price:17.00, c:['#a3e635','#16a34a'], icon:'🗓️'},
  {id:'v3', type:'v', name:'Ваучер на месяц', desc:'2 600 алмазов за 30 дней', tag:'MONTH', price:63.00, c:['#fbbf24','#ea580c'], icon:'👑'},
  {id:'l6',  type:'v', name:'Пропуск прокачки · уровень 6',  desc:'Level Up LV 6',  tag:'LV 6',  price:3.80, c:['#facc15','#f59e0b'], icon:'⬆️'},
  {id:'l10', type:'v', name:'Пропуск прокачки · уровень 10', desc:'Level Up LV 10', tag:'LV 10', price:6.75, c:['#fb7185','#e11d48'], icon:'⬆️'},
  {id:'l15', type:'v', name:'Пропуск прокачки · уровень 15', desc:'Level Up LV 15', tag:'LV 15', price:6.75, c:['#c084fc','#9333ea'], icon:'⬆️'},
  {id:'l20', type:'v', name:'Пропуск прокачки · уровень 20', desc:'Level Up LV 20', tag:'LV 20', price:6.75, c:['#2dd4bf','#0d9488'], icon:'⬆️'},
  {id:'l25', type:'v', name:'Пропуск прокачки · уровень 25', desc:'Level Up LV 25', tag:'LV 25', price:6.75, c:['#f472b6','#db2777'], icon:'⬆️'},
  {id:'l30', type:'v', name:'Пропуск прокачки · уровень 30', desc:'Level Up LV 30', tag:'LV 30', price:9.35, c:['#ef4444','#16a34a'], icon:'🎄'}
];
const FAQ = [
  ['Где взять ID аккаунта?','В игре Free Fire открой профиль — под именем персонажа указан ID (набор цифр). Скопируй его и вставь при заказе.'],
  ['Как быстро придут алмазы?','После подтверждения заказа и оплаты в WhatsApp мы пополняем аккаунт как можно быстрее.'],
  ['Нужен ли пароль от аккаунта?','Нет. Мы никогда не просим пароль — только ID.'],
  ['Как оплатить?','Напиши нам в WhatsApp 409022222 — подскажем доступные способы оплаты.'],
  ['Можно купить несколько товаров?','Да, оформи заказ на каждый товар или напиши нам список в WhatsApp.']
];
const money = n => n.toFixed(2).replace('.',',') + ' смн.';

/* ================= КАРТИНКИ ТОВАРОВ (SVG) ================= */
let uid = 0;
function gemShape(cx, cy, s, id){
  const p = (x,y)=>`${cx+x*s},${cy+y*s}`;
  return `
  <polygon points="${p(-1,-.35)} ${p(-.55,-1)} ${p(.55,-1)} ${p(1,-.35)} ${p(0,1.1)}" fill="url(#${id})" stroke="#ffffffaa" stroke-width="${s*.04}"/>
  <polygon points="${p(-1,-.35)} ${p(1,-.35)} ${p(0,1.1)}" fill="#00000022"/>
  <polygon points="${p(-.55,-1)} ${p(-.2,-.35)} ${p(0,-1)}" fill="#ffffff55"/>
  <polygon points="${p(.55,-1)} ${p(.2,-.35)} ${p(0,-1)}" fill="#ffffff33"/>
  <polyline points="${p(-.2,-.35)} ${p(0,1.1)} ${p(.2,-.35)}" fill="none" stroke="#ffffff55" stroke-width="${s*.03}"/>
  <polyline points="${p(-1,-.35)} ${p(1,-.35)}" fill="none" stroke="#ffffff66" stroke-width="${s*.03}"/>`;
}
function diamondSVG(p){
  const id='g'+(++uid), bg='b'+uid;
  const L={1:[[100,100,46]],2:[[78,108,38],[124,100,38]],3:[[60,115,32],[100,95,40],[140,115,32]],
    4:[[62,70,26],[138,70,26],[80,120,36],[122,120,36]],5:[[56,70,26],[144,70,26],[100,70,30],[72,125,34],[128,125,34]],
    6:[[50,65,24],[100,55,28],[150,65,24],[66,118,32],[134,118,32],[100,140,26]]};
  const gems = L[p.gems].map(([x,y,s])=>gemShape(x,y,s,id)).join('');
  return `<svg class="art" viewBox="0 0 200 180" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <defs>
   <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></linearGradient>
   <radialGradient id="${bg}"><stop offset="0" stop-color="${p.c[0]}" stop-opacity=".55"/><stop offset="1" stop-color="${p.c[0]}" stop-opacity="0"/></radialGradient>
  </defs>
  <circle cx="100" cy="95" r="88" fill="url(#${bg})"/>${gems}
  <text x="30" y="30" font-size="14" fill="#fff">✦</text><text x="170" y="40" font-size="12" fill="#fde68a">✦</text><text x="165" y="160" font-size="14" fill="#fff">✧</text>
  </svg>`;
}
function voucherSVG(p){
  const id='v'+(++uid);
  return `<svg class="art" viewBox="0 0 220 150" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${p.c[0]}"/><stop offset="1" stop-color="${p.c[1]}"/></linearGradient></defs>
  <path d="M14 18 H206 a8 8 0 0 1 8 8 V54 a14 14 0 0 0 0 28 V124 a8 8 0 0 1 -8 8 H14 a8 8 0 0 1 -8 -8 V82 a14 14 0 0 0 0 -28 V26 a8 8 0 0 1 8 -8Z" fill="url(#${id})" stroke="#ffffffaa" stroke-width="2"/>
  <line x1="150" y1="24" x2="150" y2="126" stroke="#ffffff88" stroke-width="2" stroke-dasharray="5 5"/>
  <text x="26" y="56" font-size="12" font-weight="800" fill="#ffffffcc" font-family="Montserrat,sans-serif">VOUCHER</text>
  <text x="26" y="86" font-size="${p.tag.length>7?16:20}" font-weight="900" fill="#fff" font-family="Montserrat,sans-serif">${p.tag}</text>
  <text x="26" y="112" font-size="11" fill="#ffffffcc" font-family="Montserrat,sans-serif">FREE FIRE ★ 2027</text>
  <text x="162" y="88" font-size="36">${p.icon}</text>
  <circle cx="190" cy="30" r="3" fill="#fff"/><circle cx="30" cy="30" r="2" fill="#fff"/>
  </svg>`;
}
const imgOf = p => p.type==='d' ? diamondSVG(p) : voucherSVG(p);

/* ================= КАРТОЧКИ ================= */
function card(p){
  const badge = p.type==='d' ? `+${p.bonus} 🎁` : 'ВАУЧЕР';
  const sub = p.type==='d' ? `${p.base} + ${p.bonus} в подарок` : p.desc;
  return `<div class="card tilt reveal">
    <div class="card-img"><span class="tag">${badge}</span><span class="snow-i">❄️</span>${imgOf(p)}</div>
    <h3>${p.name}</h3><div class="desc">${sub}</div><div class="price">${money(p.price)}</div>
    <button type="button" class="btn" data-buy="${p.id}" onclick="openBuy('${p.id}')">Купить 🎁</button>
  </div>`;
}
const fill = (id, list) => document.getElementById(id).innerHTML = list.map(card).join('');
fill('listDiamonds', PRODUCTS.filter(p=>p.type==='d'));
fill('listVouchers', PRODUCTS.filter(p=>p.type==='v'));
fill('homeProducts', ['d520','d2180','v2','v3'].map(i=>PRODUCTS.find(p=>p.id===i)));
fill('saleProducts', ['d100','d1060','v1','l30'].map(i=>PRODUCTS.find(p=>p.id===i)));
document.getElementById('heroGem').innerHTML = diamondSVG({c:['#7dd3fc','#6366f1'],gems:3});

/* ссылки WhatsApp и телефон */
document.querySelectorAll('[data-wa]').forEach(a=>a.href=waLink(''));
document.getElementById('telLink').href='tel:+'+WA_NUMBER;

/* бегущая строка */
const tk=['💎 +10% алмазов в подарок','⚡ Быстрое пополнение','🔒 Только по ID — без пароля','🎁 Новогодние акции','💬 На связи в WhatsApp'];
document.getElementById('ticker').innerHTML=[...tk,...tk,...tk,...tk].map(t=>`<span>${t}</span>`).join('');


/* ================= ТЁМНАЯ / СВЕТЛАЯ ТЕМА ================= */
function applyTheme(t,save){
  document.documentElement.setAttribute('data-theme',t);
  document.getElementById('themeBtn').textContent = t==='light' ? '☀️' : '🌙';
  document.getElementById('metaTheme').setAttribute('content', t==='light' ? '#eaf1ff' : '#070b1f');
  if(save) store.setItem('theme',t);
}
applyTheme(document.documentElement.getAttribute('data-theme')||'dark',false);
document.getElementById('themeBtn').addEventListener('click',e=>{
  e.stopPropagation();
  const next=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';
  applyTheme(next,true);
  sparkles(e.clientX||innerWidth-80,e.clientY||60,6,next==='light'?['☀️','✨','⛄']:['🌙','⭐','✨']);
});

/* ================= НАВИГАЦИЯ ================= */
const PAGES=[['home','Главная'],['diamonds','Алмазы'],['vouchers','Ваучеры'],['sale','Акции'],['how','Как купить'],['wallet','Баланс'],['order','Заказ'],['reviews','Отзывы'],['faq','FAQ'],['about','О нас'],['contacts','Контакты']];
document.getElementById('navDesktop').innerHTML=PAGES.filter(x=>x[0]!=='wallet').map(([k,t])=>`<button class="nav-link" data-go="${k}">${t}</button>`).join('');
document.getElementById('mobileMenu').innerHTML=PAGES.map(([k,t])=>`<button data-go="${k}">${t}</button>`).join('');
function go(name){
  if(!PAGES.some(x=>x[0]===name)) name='home';
  document.querySelectorAll('.page').forEach(s=>s.classList.remove('active'));
  document.getElementById('p-'+name).classList.add('active');
  document.querySelectorAll('.nav-link').forEach(b=>b.classList.toggle('on',b.dataset.go===name));
  document.getElementById('mobileMenu').classList.remove('open');
  if(name==='order') renderOrder();
  if(name==='wallet') renderWallet();
  try{history.replaceState(null,'','#'+name);}catch(e){}
  window.scrollTo({top:0,behavior:'smooth'});
  observe(); setTimeout(observe,60);
}
function route(h){
  if(h.startsWith('buy-')){const p=PRODUCTS.find(x=>x.id===h.slice(4));if(p){go(p.type==='d'?'diamonds':'vouchers');openBuy(p.id);return;}}
  go(h);
}
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]'); if(g) go(g.dataset.go);
  
  sparkles(e.clientX,e.clientY);
});
document.getElementById('burger').onclick=()=>document.getElementById('mobileMenu').classList.toggle('open');


/* ================= БАНКИ ДЛЯ ОПЛАТЫ ================= */
const BANKS={
  alif:{name:'Alif Mobi',img:'img/alif.jpg',qr:'img/alif-qr.png',pkg:'tj.alif.mobi',scheme:'',ios:'https://apps.apple.com/app/id1331374853',android:'https://play.google.com/store/apps/details?id=tj.alif.mobi',web:'https://alif.tj'},
  dc:{name:'Душанбе Сити (DC Next)',img:'img/dc.jpg',qr:'img/dc-qr.png',pkg:'tj.dc.next1',scheme:'',ios:'https://apps.apple.com/app/id1575124638',android:'https://play.google.com/store/apps/details?id=tj.dc.next1',web:'https://dc.tj'}
  // scheme — URL-схема приложения для iPhone (например 'alifmobi://'). Если знаешь её, впиши — тогда iPhone откроет приложение сразу.
};
let payBank=null;
const copyText=t=>{try{if(navigator.clipboard)return navigator.clipboard.writeText(t);}catch(e){}return Promise.reject();};
/* Открыть приложение банка (а не магазин): Android — через intent по имени пакета, магазин только если приложения нет */
function openBank(b){
  copyText(PHONE_SHOW).catch(()=>{});
  const ua=navigator.userAgent;
  if(/Android/i.test(ua)){
    location.href='intent://#Intent;package='+b.pkg+';S.browser_fallback_url='+encodeURIComponent(b.android)+';end';
  }else if(/iPhone|iPad|iPod/i.test(ua)){
    if(b.scheme){const t=Date.now();location.href=b.scheme;setTimeout(()=>{if(!document.hidden&&Date.now()-t<2500)location.href=b.ios;},1200);}
    else location.href=b.ios;
  }else window.open(b.web,'_blank','noopener');
}
/* Блок с реквизитами: номер, кнопка открытия банка, QR */
function payDetailHTML(key,amount){
  const b=BANKS[key];
  return `<div class="pd-t">Переведи <b>${money(amount)}</b> через <b>${b.name}</b> на номер:</div>
    <div class="pay-num"><span>${PHONE_SHOW}</span></div>
    <button type="button" class="btn ghost small" data-copynum>📋 Скопировать номер</button>
    <button type="button" class="btn block" data-openbank>Открыть ${b.name}</button>
    ${b.qr?`<div class="pay-qr"><div class="pq-t">или оплати по QR-коду</div><img src="${b.qr}" alt="QR ${b.name}" onerror="this.parentNode.style.display='none'"><a class="btn ghost small" href="${b.qr}" download="${key}-qr.png">⬇️ Скачать QR</a><small>Скачай QR и загрузи его в приложении ${b.name} (сканер → из галереи), либо отсканируй с другого телефона.</small></div>`:''}
    <div class="pay-hint">Номер копируется автоматически при нажатии «Открыть». В приложении банка вставь его в поле перевода.</div>`;
}
function wirePay(d,key){
  const b=BANKS[key];
  d.querySelector('[data-copynum]').onclick=e=>{const el=e.currentTarget;copyText(PHONE_SHOW).then(()=>el.textContent='✅ Номер скопирован').catch(()=>el.textContent='Номер: '+PHONE_SHOW);};
  d.querySelector('[data-openbank]').onclick=()=>openBank(b);
}

/* ================= БАЛАНС (кошелёк) ================= */
/* ВАЖНО: SECRET должен совпадать с SECRET в index2.html. Не публикуй admin-private! */
const SECRET='RX-59CA7443B3D58F3FBAA3';
function h(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}
  a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);
  return (4294967296*(2097151&b)+(a>>>0)).toString(36).toUpperCase().padStart(8,'0').slice(0,8);}
const r2=n=>Math.round(n*100)/100;
const walletSig=w=>h(SECRET+'|w|'+w.bal+'|'+w.n+'|'+w.used.join(','));
let walletTampered=false;
function loadWallet(){
  const empty={bal:0,used:[],n:0};
  try{const w=JSON.parse(store.getItem('wallet')||'null'); if(!w) return empty;
    if(w.sig!==walletSig(w)){walletTampered=true;return empty;} return w;}catch(e){return empty;}
}
function saveWallet(w){w.sig=walletSig(w);store.setItem('wallet',JSON.stringify(w));updateBalUI();}
function updateBalUI(){const c=document.getElementById('balChip');if(c)c.textContent='💰 '+money(loadWallet().bal);}
/* Код пополнения: СУММА-НОНС-ПРОВЕРКА, привязан к ID аккаунта */
function redeemCode(raw,playerId){
  const m=/^(\d+(?:\.\d{1,2})?)-([A-Z0-9]{6})-([A-Z0-9]{8})$/.exec(String(raw).trim().toUpperCase());
  if(!m) return {ok:false,msg:'Неверный формат кода.'};
  const [,amt,nonce,chk]=m;
  if(h(SECRET+'|c|'+(+amt)+'|'+nonce+'|'+playerId)!==chk) return {ok:false,msg:'Код не подходит. Проверь код и ID аккаунта (код выдаётся на конкретный ID).'};
  const w=loadWallet();
  if(w.used.includes(nonce)) return {ok:false,msg:'Этот код уже использован.'};
  w.bal=r2(w.bal+ +amt); w.used.push(nonce); w.n++; saveWallet(w);
  return {ok:true,msg:'Баланс пополнен на '+money(+amt)+' 🎉'};
}
function renderWallet(){
  const box=document.getElementById('walletBox'); const w=loadWallet();
  const savedId=store.getItem('ffid')||'';
  box.innerHTML=`<div class="glass wallet">
    <div class="w-bal"><small>Твой баланс</small><b id="wBal">${money(w.bal)}</b></div>
    ${(window.AUTH&&AUTH.phone())?`<div class="o-info">Аккаунт: <b>${AUTH.phone()}</b> · <a href="#" data-logout style="color:var(--cyan)">Выйти</a></div>`:''}
    ${walletTampered?'<div class="o-info warn">Данные баланса были изменены вручную — баланс сброшен.</div>':''}
    <label class="w-l">ID аккаунта Free Fire *<input class="w-in" id="wId" inputmode="numeric" maxlength="14" placeholder="Например: 123456789" value="${savedId}"></label>
    <h4>➕ Пополнить баланс</h4>
    <div class="chips" id="wChips">${[10,20,50,100,200].map(v=>`<button type="button" class="chip" data-amt="${v}">${v} смн.</button>`).join('')}</div>
    <input class="w-in" id="wAmt" inputmode="decimal" placeholder="или своя сумма, смн.">
    <div class="pay-grid">
      <button type="button" class="pay-card" data-wbank="alif"><img src="${BANKS.alif.img}" alt="Alif"><b>Alif Mobi</b></button>
      <button type="button" class="pay-card" data-wbank="dc"><img src="${BANKS.dc.img}" alt="Душанбе Сити"><b>Душанбе Сити</b></button>
    </div>
    <div class="pay-detail" id="wPay" style="display:none"></div>
    <a class="btn ice block" id="wSend" target="_blank" rel="noopener" style="display:none">💬 Отправить заявку на пополнение</a>
    <div class="o-info">Переведи деньги, нажми «Отправить заявку» и приложи чек. После проверки мы пришлём <b>код пополнения</b> — введи его ниже.</div>
    <h4>🔑 У меня есть код</h4>
    <div class="w-row"><input class="w-in" id="wCode" placeholder="Например: 50-K7Q2MX-3F9A1C2B" autocomplete="off"><button type="button" class="btn" id="wRedeem">Активировать</button></div>
    <div class="err" id="wMsg"></div>
  </div>`;
  const $=id=>document.getElementById(id); let amt=0,bank=null;
  const msg=(t,ok)=>{const e=$('wMsg');e.textContent=t;e.classList.add('show');e.style.color=ok?'#34d399':'';};
  const refresh=()=>{
    const id=$('wId').value.replace(/\s+/g,'');
    if(!(amt>0)||!bank){$('wPay').style.display='none';$('wSend').style.display='none';return;}
    const d=$('wPay');d.style.display='block';d.innerHTML=payDetailHTML(bank,amt);wirePay(d,bank);
    const text=['💰 ПОПОЛНЕНИЕ БАЛАНСА · RUMEX SHOP FF',`ID аккаунта: ${id||'—'}`,(window.AUTH&&AUTH.phone())?`Телефон клиента: ${AUTH.phone()}`:null,`Сумма: ${money(amt)}`,`Оплата: ${BANKS[bank].name} → ${PHONE_SHOW}`,`Время: ${new Date().toLocaleString('ru-RU')}`].filter(Boolean).join('\n');
    $('wSend').href=waLink(text);$('wSend').style.display='flex';
  };
  box.querySelectorAll('.chip').forEach(c=>c.onclick=()=>{amt=+c.dataset.amt;$('wAmt').value='';box.querySelectorAll('.chip').forEach(x=>x.classList.toggle('sel',x===c));refresh();});
  $('wAmt').oninput=e=>{amt=r2(parseFloat(e.target.value.replace(',','.'))||0);box.querySelectorAll('.chip').forEach(x=>x.classList.remove('sel'));refresh();};
  $('wId').oninput=refresh;
  box.querySelectorAll('[data-wbank]').forEach(btn=>btn.onclick=()=>{bank=btn.dataset.wbank;box.querySelectorAll('[data-wbank]').forEach(c=>c.classList.toggle('sel',c===btn));if(!(amt>0)){msg('Сначала выбери сумму.',false);return;}$('wMsg').classList.remove('show');refresh();});
  $('wRedeem').onclick=()=>{
    const id=$('wId').value.replace(/\s+/g,'');
    if(!/^\d{6,14}$/.test(id)){msg('Введи ID аккаунта (6–14 цифр).',false);$('wId').focus();return;}
    store.setItem('ffid',id);
    const r=redeemCode($('wCode').value,id); msg(r.msg,r.ok);
    if(r.ok){$('wBal').textContent=money(loadWallet().bal);$('wCode').value='';confetti();}
  };
}

/* ================= ПОКУПКА ================= */
let current=null;
const modal=document.getElementById('modal');
function openBuy(id){
  current=PRODUCTS.find(p=>p.id===id);
  document.getElementById('mImg').innerHTML=imgOf(current);
  document.getElementById('mName').textContent=current.name;
  document.getElementById('mPrice').textContent=money(current.price);
  document.getElementById('fErr').classList.remove('show');
  const saved=store.getItem('ffid'); if(saved) document.getElementById('fId').value=saved;
  modal.classList.add('open');
}
const closeModal=()=>modal.classList.remove('open');
document.getElementById('mClose').onclick=closeModal;
modal.addEventListener('click',e=>{if(e.target===modal)closeModal();});
function submitOrder(){
  const id=document.getElementById('fId').value.replace(/\s+/g,'');
  if(!/^\d{6,14}$/.test(id)){document.getElementById('fErr').classList.add('show');document.getElementById('fId').focus();return;}
  document.getElementById('fErr').classList.remove('show');
  const order={no:'NY'+Date.now().toString().slice(-6),pid:current.id,name:current.name,price:current.price,playerId:id,nick:document.getElementById('fNick').value.trim(),date:new Date().toLocaleString('ru-RU')};
  store.setItem('ffid',id); store.setItem('lastOrder',JSON.stringify(order));
  closeModal(); go('order'); confetti();
}
document.getElementById('confirmBtn').addEventListener('click',submitOrder);
['fId','fNick'].forEach(i=>document.getElementById(i).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();submitOrder();}}));
function renderOrder(){
  const box=document.getElementById('orderBox');
  const o=JSON.parse(store.getItem('lastOrder')||'null');
  if(!o){box.innerHTML=`<div class="glass empty-order"><div class="sled">🛷</div><p>Пока нет заказов. Выбери товар и введи свой ID.</p><button class="btn" data-go="diamonds">Выбрать алмазы</button></div>`;return;}
  const p=PRODUCTS.find(x=>x.id===o.pid);
  const base=SITE_URL||(location.protocol.startsWith('http')?location.origin+location.pathname:'');
  const link=base?`${base}#buy-${o.pid}`:'';
  payBank=null;
  const buildText=()=>['🎄 НОВЫЙ ЗАКАЗ · RUMEX SHOP FF',`Заказ №${o.no}`,`Товар: ${o.name}`,`Сумма: ${money(o.price)}`,`ID аккаунта: ${o.playerId}`,o.nick?`Ник: ${o.nick}`:null,(window.AUTH&&AUTH.phone())?`Телефон клиента: ${AUTH.phone()}`:null,
    o.paid?`✅ ОПЛАЧЕНО С БАЛАНСА · Код оплаты: ${o.token}`:(payBank?`Оплата: ${BANKS[payBank].name} → ${PHONE_SHOW}`:null),`Время: ${o.date}`,link?`Ссылка на товар: ${link}`:null].filter(Boolean).join('\n');
  const w=loadWallet(), canBal=!o.paid&&w.bal>=o.price;
  const payBlock=o.paid?`<div class="o-info" style="color:#34d399">✅ Заказ оплачен с баланса. Остаток: <b>${money(w.bal)}</b>. Нажми кнопку — отправь заказ нам в WhatsApp, и мы пополним аккаунт.</div>`:`
    <div class="pay">
      <h4>💳 Выбери способ оплаты</h4>
      <button type="button" class="btn block ${canBal?'':'ghost'}" id="payBal" ${canBal?'':'disabled'} style="margin-bottom:12px">💰 Оплатить с баланса (${money(w.bal)})</button>
      ${canBal?'':`<div class="pay-hint" style="margin:-4px 0 12px">Не хватает на балансе — <a href="#wallet" data-go="wallet" style="color:var(--cyan)">пополнить баланс</a></div>`}
      <div class="pay-grid">
        <button type="button" class="pay-card" data-pay="alif"><img src="${BANKS.alif.img}" alt="Alif"><b>Alif Mobi</b><small>Перевод на номер</small></button>
        <button type="button" class="pay-card" data-pay="dc"><img src="${BANKS.dc.img}" alt="Душанбе Сити"><b>Душанбе Сити</b><small>Перевод на номер</small></button>
      </div>
      <div class="pay-detail" id="payDetail" style="display:none"></div>
    </div>`;
  box.innerHTML=`<div class="glass order">
    <div class="party">🎉</div><h3>Заказ №${o.no} создан!</h3>
    <div class="o-prod"><div class="thumb">${imgOf(p)}</div><div><b>${o.name}</b><em>${money(o.price)}</em></div></div>
    <div class="o-id"><small>ID вашего аккаунта</small><b>${o.playerId}</b>${o.nick?`<small>Ник: </small>`:''}</div>
    ${payBlock}
    <div class="o-info">После оплаты нажми кнопку — в WhatsApp <b>${PHONE_SHOW}</b> откроется готовое сообщение с товаром, суммой, ID и способом оплаты. Если платил переводом — приложи чек.</div>
    <a class="btn ice block" id="waSend" target="_blank" rel="noopener">💬 Отправить заказ в WhatsApp</a>
    <button class="btn ghost block" id="copyOrder">📋 Скопировать заказ</button>
    <button class="btn ghost block" data-go="diamonds">Купить ещё 🎄</button>
    <div class="o-info warn">Если WhatsApp не открылся — скопируй заказ и отправь на +${WA_NUMBER.slice(0,3)} ${WA_NUMBER.slice(3)}.</div>
  </div>`;
  document.getElementById('waSend').href=waLink(buildText());
  if(o.nick){const n=box.querySelector('.o-id small:last-child');if(n)n.textContent='Ник: '+o.nick;}
  const pb=document.getElementById('payBal');
  if(pb&&canBal) pb.onclick=()=>{
    const w2=loadWallet(); if(w2.bal<o.price) return;
    w2.bal=r2(w2.bal-o.price); w2.n++; saveWallet(w2);
    o.paid=true; o.token=h(SECRET+'|p|'+o.no+'|'+o.price.toFixed(2)+'|'+o.playerId);
    store.setItem('lastOrder',JSON.stringify(o)); confetti(); renderOrder();
  };
  box.querySelectorAll('[data-pay]').forEach(btn=>btn.addEventListener('click',()=>{
    payBank=btn.dataset.pay;
    box.querySelectorAll('.pay-card').forEach(c=>c.classList.toggle('sel',c===btn));
    document.getElementById('waSend').href=waLink(buildText());
    copyText(PHONE_SHOW).catch(()=>{});
    const d=document.getElementById('payDetail'); d.style.display='block';
    d.innerHTML=payDetailHTML(payBank,o.price); wirePay(d,payBank);
    d.scrollIntoView({behavior:'smooth',block:'center'});
  }));
  document.getElementById('copyOrder').onclick=e=>{
    const b=e.currentTarget;
    copyText(buildText()).then(()=>b.textContent='✅ Скопировано').catch(()=>b.textContent='Не удалось скопировать');
  };
}

updateBalUI();

/* ================= ОТЗЫВЫ ================= */
const AV=['#22d3ee','#a78bfa','#f472b6','#fbbf24','#34d399','#f87171'];
function renderReviews(){
  const list=JSON.parse(store.getItem('reviews')||'[]');
  const el=document.getElementById('reviewList'), sm=document.getElementById('rvSummary'); el.innerHTML='';
  const total=list.length, avg=total?list.reduce((s,r)=>s+r.s,0)/total:0;
  const cnt=[5,4,3,2,1].map(n=>list.filter(r=>r.s===n).length);
  sm.innerHTML=`<div class="rv-avg">${total?avg.toFixed(1).replace('.',','):'—'}</div>
    <div class="rv-stars">${[1,2,3,4,5].map(i=>`<span class="${avg>=i-.25?'on':''}">★</span>`).join('')}</div>
    <div class="rv-cnt">${total?total+' '+(total%10===1&&total%100!==11?'отзыв':(total%10>=2&&total%10<=4&&(total%100<10||total%100>=20)?'отзыва':'отзывов')):'Пока нет отзывов'}</div>
    <div class="rv-bars">${[5,4,3,2,1].map((n,i)=>`<div><span>${n}★</span><i><u style="width:${total?cnt[i]/total*100:0}%"></u></i><em>${cnt[i]}</em></div>`).join('')}</div>`;
  if(!total){el.innerHTML='<div class="glass rv-empty"><div>⛄</div>Отзывов пока нет — будь первым!</div>';return;}
  list.forEach((r,i)=>{
    const d=document.createElement('div'); d.className='glass item';
    const av=document.createElement('div'); av.className='rv-av'; av.style.background=AV[(r.n.charCodeAt(0)||0)%AV.length]; av.textContent=(r.n[0]||'?').toUpperCase();
    const body=document.createElement('div'); body.className='rv-body';
    const top=document.createElement('div'); top.className='rv-top';
    const n=document.createElement('b'); n.textContent=r.n;
    const s=document.createElement('span'); s.className='rv-st'; s.textContent='★'.repeat(r.s)+'☆'.repeat(5-r.s);
    top.append(n,s);
    const t=document.createElement('p'); t.textContent=r.t;
    const dt=document.createElement('small'); dt.textContent=r.d||'';
    body.append(top,t,dt); d.append(av,body); el.append(d);
  });
}
let rvStar=5;
function setStars(n){rvStar=n;document.getElementById('rvStars').value=n;document.querySelectorAll('#starsPick button').forEach(b=>b.classList.toggle('on',+b.dataset.s<=n));}
document.querySelectorAll('#starsPick button').forEach(b=>b.addEventListener('click',()=>setStars(+b.dataset.s)));
setStars(5);
document.getElementById('rvBtn').addEventListener('click',()=>{
  const n=rvName.value.trim(), t=rvText.value.trim();
  if(!n||!t){(n?rvText:rvName).focus();return;}
  const list=JSON.parse(store.getItem('reviews')||'[]');
  list.unshift({n,s:rvStar,t,d:new Date().toLocaleDateString('ru-RU')});
  store.setItem('reviews',JSON.stringify(list.slice(0,30)));
  rvName.value='';rvText.value=''; setStars(5); renderReviews(); confetti();
});
renderReviews();

/* ================= FAQ ================= */
document.getElementById('faqList').innerHTML=FAQ.map(([q,a])=>`<details class="glass"><summary>${q}<span class="plus">+</span></summary><p>${a}</p></details>`).join('');

/* ================= ГИРЛЯНДА ================= */
const cols=['#ef4444','#22c55e','#fbbf24','#38bdf8','#f472b6'];
document.getElementById('lights').innerHTML=Array.from({length:44},(_,i)=>`<i style="background:${cols[i%5]};color:${cols[i%5]};animation-delay:${(i%5)*.3}s"></i>`).join('');

/* ================= ОТСЧЁТ ДО НОВОГО ГОДА ================= */
function tick(){
  const now=new Date(), target=new Date(now.getFullYear()+1,0,1);
  const d=Math.max(0,target-now);
  const v=[['дней',Math.floor(d/864e5)],['часов',Math.floor(d/36e5)%24],['минут',Math.floor(d/6e4)%60],['секунд',Math.floor(d/1e3)%60]];
  document.getElementById('countdown').innerHTML=v.map(([l,n])=>`<div><b>${String(n).padStart(2,'0')}</b><span>${l}</span></div>`).join('');
}
tick(); setInterval(tick,1000);

/* ================= СЧЁТЧИКИ ================= */
document.querySelectorAll('[data-count]').forEach(el=>{
  const t=+el.dataset.count;let n=0;const s=setInterval(()=>{n++;el.textContent=n;if(n>=t)clearInterval(s);},55);
});

/* ================= ПОЯВЛЕНИЕ ПРИ ПРОКРУТКЕ ================= */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in');}),{threshold:.08});
function observe(){document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));}

/* ================= 3D-НАКЛОН И СВЕЧЕНИЕ ЗА КУРСОРОМ ================= */
const glow=document.getElementById('cursorGlow');
document.addEventListener('mousemove',e=>{
  glow.style.left=e.clientX+'px'; glow.style.top=e.clientY+'px';
  const t=(e.target.closest&&!e.target.closest('.btn'))?e.target.closest('.tilt'):null;
  document.querySelectorAll('.tilt').forEach(el=>{if(el!==t)el.style.transform='';});
  if(t){const r=t.getBoundingClientRect();const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    t.style.transform=`perspective(800px) rotateX(${-y*12}deg) rotateY(${x*12}deg) translateY(-6px) scale(1.03)`;}
});
document.addEventListener('mouseleave',()=>document.querySelectorAll('.tilt').forEach(el=>el.style.transform=''));

/* ================= ИСКРЫ И КОНФЕТТИ ================= */
function sparkles(x,y,n=6,em=['✨','❄️','⭐','💎']){
  for(let i=0;i<n;i++){const s=document.createElement('div');s.className='spark';s.textContent=em[i%em.length];
    s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--x',(Math.random()*160-80)+'px');s.style.setProperty('--y',(Math.random()*160-80)+'px');
    document.body.appendChild(s);setTimeout(()=>s.remove(),900);}
}
function confetti(){for(let i=0;i<8;i++)setTimeout(()=>sparkles(Math.random()*innerWidth,Math.random()*innerHeight*.5+80,8,['🎉','🎁','❄️','⭐','💎','🎄']),i*120);}

/* ================= СНЕГ ================= */
const cv=document.getElementById('snow'),cx=cv.getContext('2d');let flakes=[];
function rs(){cv.width=innerWidth;cv.height=innerHeight;flakes=Array.from({length:Math.min(110,Math.floor(innerWidth/9))},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*3+1,s:Math.random()+.4,d:Math.random()*Math.PI*2}));}
rs();addEventListener('resize',rs);
(function loop(){cx.clearRect(0,0,cv.width,cv.height);cx.fillStyle=document.documentElement.getAttribute('data-theme')==='light'?'rgba(56,130,200,.55)':'rgba(255,255,255,.85)';
  flakes.forEach(f=>{f.y+=f.s;f.d+=.01;f.x+=Math.sin(f.d)*.6;if(f.y>cv.height){f.y=-5;f.x=Math.random()*cv.width;}cx.beginPath();cx.arc(f.x,f.y,f.r,0,7);cx.fill();});
  requestAnimationFrame(loop);})();

/* ================= СТАРТ ================= */
route((location.hash||'#home').slice(1));
addEventListener('hashchange',()=>route(location.hash.slice(1)));
setTimeout(()=>document.querySelectorAll('.reveal').forEach(e=>e.classList.add('in')),1500);
