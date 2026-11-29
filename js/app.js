(() => {
'use strict';
const $ = id => document.getElementById(id);
const T = {
  en: { title:'Password Generator', sub:'Generated locally in your browser. Nothing is sent or stored.', tag:'Secure • Offline • Private', mPassword:'Password', mPhrase:'Passphrase', mPin:'PIN', length:'Length', words:'Words', lower:'Lowercase (abc)', upper:'Uppercase (ABC)', digit:'Numbers (123)', sym:'Symbols (!?#)', amb:'Avoid similar (Il1O0)', cap:'Capitalize words', rsep:'Random separators', pnum:'Numbers in separators', count:'How many', gen:'Generate', copied:'COPIED!', pick:'Select at least one option', vweak:'Very weak', weak:'Weak', fair:'Fair', strong:'Strong', vstrong:'Very strong', bits:'bits', license:'Licensed under the', note:'Uses the Web Crypto API (crypto.getRandomValues). Works offline.',
    crackTitle:'Estimated time to crack (average)', sc1:'Online login (100 guesses/s)', sc2:'One GPU, fast hash (10 billion/s)', sc3:'Large cluster (10 trillion/s)',
    now:'instantly', sec:'seconds', min:'minutes', hour:'hours', day:'days', month:'months', year:'years', kyear:'thousand years', myear:'million years', byear:'billion years', forever:'> age of the universe',
    warn:'Educational estimate only. It assumes the attacker guesses blindly and knows how this password was made. Real speed depends on how the website stores passwords (slow hashes like bcrypt/Argon2 are far tougher than the fast-hash case). Passwords that are reused or leaked in a breach can be found instantly, so use a unique one for every account.', warnPin:'PINs are only safe when the device or service locks you out after a few wrong guesses. Without a lockout, any PIN falls in seconds.' },
  fi: { title:'Salasanageneraattori', sub:'Luodaan paikallisesti selaimessasi. Mitään ei lähetetä tai tallenneta.', tag:'Turvallinen • Offline • Yksityinen', mPassword:'Salasana', mPhrase:'Salalause', mPin:'PIN', length:'Pituus', words:'Sanoja', lower:'Pienet kirjaimet (abc)', upper:'Isot kirjaimet (ABC)', digit:'Numerot (123)', sym:'Erikoismerkit (!?#)', amb:'Vältä samannäköisiä (Il1O0)', cap:'Isot alkukirjaimet', rsep:'Satunnaiset erottimet', pnum:'Numeroita erottimiin', count:'Montako', gen:'Luo', copied:'KOPIOITU!', pick:'Valitse vähintään yksi vaihtoehto', vweak:'Erittäin heikko', weak:'Heikko', fair:'Kohtalainen', strong:'Vahva', vstrong:'Erittäin vahva', bits:'bittiä', license:'Lisenssi:', note:'Käyttää Web Crypto API:a (crypto.getRandomValues). Toimii offline.',
    crackTitle:'Arvioitu murtoaika (keskimäärin)', sc1:'Verkkokirjautuminen (100 arvausta/s)', sc2:'Yksi näytönohjain, nopea hash (10 mrd/s)', sc3:'Suuri klusteri (10 biljoonaa/s)',
    now:'heti', sec:'sekuntia', min:'minuuttia', hour:'tuntia', day:'päivää', month:'kuukautta', year:'vuotta', kyear:'tuhatta vuotta', myear:'miljoonaa vuotta', byear:'miljardia vuotta', forever:'> maailmankaikkeuden ikä',
    warn:'Vain suuntaa antava, opetuksellinen arvio. Se olettaa, että hyökkääjä arvaa sokkona ja tietää miten salasana on luotu. Todellinen nopeus riippuu siitä, miten palvelu tallentaa salasanat (hitaat tiivisteet kuten bcrypt/Argon2 ovat paljon kestävämpiä kuin tässä oletettu nopea hash). Uudelleen käytetyt tai vuotaneet salasanat löytyvät heti, joten käytä jokaiselle tilille omaa salasanaa.', warnPin:'PIN on turvallinen vain, jos laite tai palvelu lukitsee muutaman väärän arvauksen jälkeen. Ilman lukitusta mikä tahansa PIN murtuu sekunneissa.' }
};
const RANGES = { password:[4,128], phrase:[3,10], pin:[4,12] };
const KEY = 'pwgen_settings_v1';
const OPTS = ['lower','upper','digit','sym','amb','cap','rsep','pnum'];
let S = { lang:(navigator.language||'en').toLowerCase().startsWith('fi') ? 'fi' : 'en', mode:'password', len:{password:20,phrase:5,pin:6}, lower:true, upper:true, digit:true, sym:true, amb:false, cap:true, rsep:true, pnum:true, count:'1' };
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
// Separator pool: every gap between words is drawn independently, so symbols/digits appear in random places
const SEPS = '-_.,:;+=~!@#$%&*';
const sepPool = () => (S.rsep ? SEPS : '-') + (S.pnum ? '0123456789' : '');

function make() {
  const len = S.len[S.mode];
  if (S.mode === 'pin') { let p = ''; for (let i = 0; i < len; i++) p += rnd(10); return { text:p, bits:len * Math.log2(10) }; }
  if (S.mode === 'phrase') {
    const pool = sepPool(), w = Array.from({ length:len }, word); let txt = w[0];
    for (let i = 1; i < len; i++) txt += pick(pool) + w[i];
    return { text:txt, bits:len * SPW * Math.log2(SYL) + (len - 1) * Math.log2(pool.length) };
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
const RATES = [1e2, 1e10, 1e13], YR = 31557600;
function fmtTime(sec) {
  if (sec < 1) return t('now');
  const u = [[60, 'sec', 1], [3600, 'min', 60], [86400, 'hour', 3600], [30.44 * 86400, 'day', 86400], [YR, 'month', 30.44 * 86400]];
  for (const [lim, k, div] of u) if (sec < lim) return Math.round(sec / div) + ' ' + t(k);
  const y = sec / YR, n = v => v >= 100 ? Math.round(v) : +v.toPrecision(2);
  if (y > 1.38e10) return t('forever');
  if (y < 1000) return n(y) + ' ' + t('year');
  if (y < 1e6) return n(y / 1e3) + ' ' + t('kyear');
  if (y < 1e9) return n(y / 1e6) + ' ' + t('myear');
  return n(y / 1e9) + ' ' + t('byear');
}
function setMeter(bits) {
  const lvl = !bits ? 0 : bits < 28 ? 1 : bits < 40 ? 2 : bits < 60 ? 3 : bits < 80 ? 4 : 5;
  $('bars').className = 'bars s' + lvl;
  $('strength').textContent = lvl ? t(['', 'vweak', 'weak', 'fair', 'strong', 'vstrong'][lvl]) : '';
  $('bits').textContent = bits ? '~' + Math.round(bits) + ' ' + t('bits') : '';
  $('crack').hidden = !bits;
  if (!bits) return;
  RATES.forEach((r, i) => { $('c' + (i + 1)).textContent = fmtTime(Math.pow(2, bits - 1) / r); });
  $('warn').textContent = t('warn') + (S.mode === 'pin' ? ' ' + t('warnPin') : '');
  $('crack').className = 'crack l' + lvl;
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
