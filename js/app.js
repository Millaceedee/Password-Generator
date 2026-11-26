(() => {
'use strict';
const $ = id => document.getElementById(id);
const T = {
  en: { title:'Password Generator', sub:'Generated locally in your browser. Nothing is sent or stored.', mPassword:'Password', mPhrase:'Passphrase', mPin:'PIN', length:'Length', words:'Words', lower:'Lowercase (abc)', upper:'Uppercase (ABC)', digit:'Numbers (123)', sym:'Symbols (!?#)', amb:'Avoid similar (Il1O0)', cap:'Capitalize words', pnum:'Add a number', count:'How many', gen:'Generate', copied:'COPIED!', pick:'Select at least one option', weak:'Weak', fair:'Fair', strong:'Strong', vstrong:'Very strong', bits:'bits', license:'Licensed under the', note:'Uses the Web Crypto API (crypto.getRandomValues). Works offline.' },
  fi: { title:'Salasanageneraattori', sub:'Luodaan paikallisesti selaimessasi. Mitään ei lähetetä tai tallenneta.', mPassword:'Salasana', mPhrase:'Salalause', mPin:'PIN', length:'Pituus', words:'Sanoja', lower:'Pienet kirjaimet (abc)', upper:'Isot kirjaimet (ABC)', digit:'Numerot (123)', sym:'Erikoismerkit (!?#)', amb:'Vältä samannäköisiä (Il1O0)', cap:'Isot alkukirjaimet', pnum:'Lisää numero', count:'Montako', gen:'Luo', copied:'KOPIOITU!', pick:'Valitse vähintään yksi vaihtoehto', weak:'Heikko', fair:'Kohtalainen', strong:'Vahva', vstrong:'Erittäin vahva', bits:'bittiä', license:'Lisenssi:', note:'Käyttää Web Crypto API:a (crypto.getRandomValues). Toimii offline.' }
};
const RANGES = { password:[4,128], phrase:[3,10], pin:[4,12] };
const KEY = 'pwgen_settings_v1';
const OPTS = ['lower','upper','digit','sym','amb','cap','pnum'];
let S = { lang:(navigator.language||'en').toLowerCase().startsWith('fi') ? 'fi' : 'en', mode:'password', len:{password:20,phrase:5,pin:6}, lower:true, upper:true, digit:true, sym:true, amb:false, cap:true, pnum:true, count:'1' };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
if (!RANGES[S.mode]) S.mode = 'password';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const t = k => T[S.lang][k];

// Unbiased random integer in [0,n) via rejection sampling
function rnd(n) {
  const max = Math.floor(4294967296 / n) * n, b = new Uint32Array(1);
  do { crypto.getRandomValues(b); } while (b[0] >= max);
  return b[0] % n;
}
const pick = s => s[rnd(s.length)];
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function sets() {
  const f = s => S.amb ? s.replace(/[Il1O0o|]/g, '') : s, r = [];
  if (S.lower) r.push(f('abcdefghijklmnopqrstuvwxyz'));
  if (S.upper) r.push(f('ABCDEFGHIJKLMNOPQRSTUVWXYZ'));
  if (S.digit) r.push(f('0123456789'));
  if (S.sym) r.push('!@#$%^&*()-_+=');
  return r;
}

const CONS = 'bdfghjklmnprstvyz', VOW = 'aeiou', SYL = CONS.length * VOW.length, SPW = 3;
function word() { let w = ''; for (let i = 0; i < SPW; i++) w += pick(CONS) + pick(VOW); return S.cap ? w[0].toUpperCase() + w.slice(1) : w; }

function make() {
  const len = S.len[S.mode];
  if (S.mode === 'pin') { let p = ''; for (let i = 0; i < len; i++) p += rnd(10); return { text:p, bits:len * Math.log2(10) }; }
  if (S.mode === 'phrase') {
    let txt = Array.from({ length:len }, word).join('-'), bits = len * SPW * Math.log2(SYL);
    if (S.pnum) { txt += '-' + rnd(100); bits += Math.log2(100); }
    return { text:txt, bits };
  }
  const ss = sets(); if (!ss.length) return null;
  const n = Math.max(len, ss.length), pool = ss.join(''), c = ss.map(pick);
  while (c.length < n) c.push(pick(pool));
  return { text:shuffle(c).join(''), bits:n * Math.log2(pool.length) };
}

const ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return; } catch (e) {}
  const i = document.createElement('input'); i.value = text; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove();
}

function generate() {
  const out = $('out'); out.textContent = '';
  let first = null;
  for (let i = 0; i < +S.count; i++) {
    const r = make();
    if (!r) { out.textContent = t('pick'); setMeter(0); return; }
    first = first || r;
    const b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.className = 'pw'; s.textContent = r.text; b.appendChild(s); b.insertAdjacentHTML('beforeend', ICON);
    b.onclick = async () => { await copy(r.text); b.classList.add('ok'); s.textContent = t('copied'); setTimeout(() => { s.textContent = r.text; b.classList.remove('ok'); }, 900); };
    out.appendChild(b);
  }
  setMeter(first.bits);
}
function setMeter(bits) {
  const lvl = !bits ? 0 : bits < 40 ? 1 : bits < 64 ? 2 : bits < 100 ? 3 : 4;
  $('bars').className = 'bars s' + lvl;
  $('strength').textContent = lvl ? t(['', 'weak', 'fair', 'strong', 'vstrong'][lvl]) : '';
  $('bits').textContent = bits ? '~' + Math.round(bits) + ' ' + t('bits') : '';
}

function applyUI() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n]').forEach(e => e.textContent = t(e.dataset.i18n));
  document.querySelector('label[for=len] span span').textContent = t(S.mode === 'phrase' ? 'words' : 'length');
  $('lang').textContent = S.lang === 'en' ? 'FI' : 'EN';
  const [min, max] = RANGES[S.mode], len = $('len');
  len.min = min; len.max = max; len.value = S.len[S.mode]; $('lenV').textContent = len.value;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('on', b.dataset.mode === S.mode));
  document.querySelectorAll('.cb').forEach(l => l.hidden = l.dataset.modes !== S.mode);
  OPTS.forEach(k => $(k).checked = S[k]);
  $('count').value = S.count;
  const pct = (len.value - min) / (max - min) * 100;
  len.style.background = `linear-gradient(to right,#00ff41 ${pct}%,#1a1a1a ${pct}%)`;
}

$('len').oninput = e => { S.len[S.mode] = +e.target.value; save(); applyUI(); generate(); };
OPTS.forEach(k => $(k).onchange = e => { S[k] = e.target.checked; save(); generate(); });
$('count').onchange = e => { S.count = e.target.value; save(); generate(); };
$('modes').onclick = e => { const b = e.target.closest('.tab'); if (!b) return; S.mode = b.dataset.mode; save(); applyUI(); generate(); };
$('lang').onclick = () => { S.lang = S.lang === 'en' ? 'fi' : 'en'; save(); applyUI(); generate(); };
$('gen').onclick = generate;
applyUI(); generate();
})();
