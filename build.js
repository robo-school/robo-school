#!/usr/bin/env node
/* Robo School — static site builder (no dependencies).
   Reads content/*.json (edited in the admin panel at /admin) and writes the site to dist/.
     node build.js             → dist/ (what Netlify publishes)
     node build.js --preview   → also Robo-School-preview.html (one file, photos embedded)  */
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const ROOT = __dirname, OUT = path.join(ROOT, 'dist');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const json = f => JSON.parse(read(f));
const C = {}; for (const n of ['settings', 'home', 'programs', 'about', 'enroll', 'contact', 'gallery']) C[n] = json(`content/${n}.json`);
const UI = json('src/ui-pl.json');
const ON_NETLIFY = process.env.NETLIFY === 'true';

/* ---------- helpers ---------- */
const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// *word* → highlighted word
const md = (s, cls) => esc(s).replace(/\*([^*]+)\*/g, `<span class="${cls}">$1</span>`);
const PL = {}; let keyN = 0, PAGE = '';
// element with EN text + Polish translation registered under an auto key
function tx(tag, obj, attrs = '', cls = 'accent') {
  obj = obj || {}; const k = `${PAGE}.${++keyN}`;
  PL[k] = md(obj.pl || obj.en, cls);
  return `<${tag}${attrs ? ' ' + attrs : ''} data-i18n="${k}">${md(obj.en, cls)}</${tag}>`;
}
function altKey(obj) { const k = `${PAGE}.a${++keyN}`; PL[k] = esc(obj.pl || obj.en); return `alt="${esc(obj.en)}" data-i18n-attr="alt:${k}"`; }
// image path from CMS ("/images/x.jpg") → page URL; on Netlify use the free image CDN for resizing
function img(src, w) {
  if (!src) return '';
  if (/^https?:/.test(src)) return src;
  const rel = src.replace(/^\//, '');
  return ON_NETLIFY ? `/.netlify/images?url=/${encodeURI(rel)}&w=${w}` : encodeURI(rel);
}
const DAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_PL = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
const DAY_S_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], DAY_S_PL = ['Nd', 'Pon', 'Wt', 'Śr', 'Czw', 'Pt', 'Sob'];
const dayNum = v => /^\d$/.test(String(v)) ? +v : DAY_EN.indexOf(String(v));
const joinDays = (days, names, and) => days.map((d, i) => i ? names[dayNum(d)].toLowerCase() : names[dayNum(d)]).join(` ${and} `).replace(/^./, c => c.toUpperCase());
const enJoin = days => days.map(d => DAY_EN[dayNum(d)]).join(' & ');

const GEAR = '<circle cx="50" cy="50" r="29.5" fill="none" stroke-width="15"/>' + [...Array(8)].map((_, i) => `<rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(${i * 45} 50 50)"/>`).join('');
const ICO = {
  code: '<path d="M8 6 2 12l6 6M16 6l6 6-6 6M14 4l-4 16"/>',
  cube: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/>',
  robot: '<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M2 12v3M22 12v3"/><circle cx="12" cy="3" r="1"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 1v4M12 19v4M4.2 4.2l2.8 2.8M17 17l2.8 2.8M1 12h4M19 12h4M4.2 19.8 7 17M17 7l2.8-2.8"/>',
  bulb: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/>',
  tools: '<path d="M14.7 6.3a4 4 0 0 0 5 5L22 14l-8 8-2.3-2.3a4 4 0 0 0-5-5L4 12l8-8z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 4 7"/>',
  cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v6"/>',
  heart: '<path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11z"/>',
  star: '<path d="M12 2l3 6.6 7 .8-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.8z"/>'
};
const ico = k => `<div class="ico"><svg viewBox="0 0 24 24">${ICO[k] || ICO.star}</svg></div>`;
const d = i => (i % 3 ? ' d' + (i % 3) : '');
const S = C.settings;
for (const k of Object.keys(S)) if (typeof S[k] === 'string') S[k] = S[k].trim(); // ignore stray spaces typed in the admin panel
const formMain = esc(S.enroll_form_main), formEnroll = esc(S.enroll_form_enroll_page);
const btnEnroll = href => `<a class="btn" href="${href}" target="_blank" rel="noopener" data-rs-enrollment="true" data-i18n="btn.enroll">ENROLL NOW</a>`;

/* ---------- page shell ---------- */
const FAVICON = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="378 434 152 152"><g fill="#FFB800"><circle cx="454" cy="510" r="43" fill="none" stroke="#FFB800" stroke-width="22"/>${Array.from({length:8},(_,i)=>`<rect x="443" y="440" width="22" height="22" rx="3" transform="rotate(${i*45} 454 510)"/>`).join('')}</g></svg>`);
const consentMarkup = `<!-- Google Consent Mode V2 -->
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  window.rsApplyConsent = function(choice){
    var analytics = choice === 'all' || choice === 'analytics';
    var ads = choice === 'all' || choice === 'ads';
    window.rsAdsAllowed = ads;
    if (!analytics && !ads) return;
    gtag('consent', 'update', {
      analytics_storage: analytics ? 'granted' : 'denied',
      ad_storage: ads ? 'granted' : 'denied',
      ad_user_data: ads ? 'granted' : 'denied',
      ad_personalization: 'denied'
    });
    gtag('js', new Date());
    if (analytics) gtag('config', 'G-DZCDKW61TY');
    if (ads) gtag('config', 'AW-18617558292', {allow_ad_personalization_signals:false,allow_enhanced_conversions:false});
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + (analytics ? 'G-DZCDKW61TY' : 'AW-18617558292');
    document.head.appendChild(script);
  };
</script>
<!-- Robo School Cookie Consent -->
<script>
(function(){
  var key = 'rs-cookie-consent-v2';
  var choice = null;

  try {
    choice = localStorage.getItem(key);
  } catch(e) {}

  if(choice !== 'all'){
    document.cookie.split(';').forEach(function(c){
      var name = c.split('=')[0].trim();
      if((choice !== 'ads' && (name.indexOf('_gcl_') === 0 || name.indexOf('_gac_') === 0)) || (choice !== 'analytics' && (name === '_ga' || name.indexOf('_ga_') === 0))){
        ['', ';domain=roboschool.pl', ';domain=.roboschool.pl'].forEach(function(d){document.cookie = name + '=;Max-Age=0;path=/' + d;});
      }
    });
  }
  if(['all','analytics','ads','rejected'].indexOf(choice) !== -1){
    window.rsApplyConsent(choice);
  }

  document.addEventListener('DOMContentLoaded', function(){

    var style = document.createElement('style');
    style.textContent =
      '#rs-cookie-banner{position:fixed;bottom:20px;left:20px;right:20px;max-width:520px;z-index:99999;background:#0b1020;color:#fff;padding:22px;border:1px solid #ffb800;border-radius:14px;box-shadow:0 10px 40px #0006;font-family:Arial,sans-serif}' +
      '#rs-cookie-banner h3{margin:0 0 12px;color:#ffb800;font-size:20px}' +
      '#rs-cookie-banner p{font-size:14px;line-height:1.6;margin:0 0 16px}' +
      '#rs-cookie-banner button{flex:1;background:#ffb800;color:#111;border:0;border-radius:7px;padding:12px;cursor:pointer;font-weight:bold}' +
      '#rs-cookie-buttons{display:flex;gap:10px;flex-wrap:wrap}' +
      '#rs-cookie-settings{background:transparent;color:inherit;border:0;text-decoration:underline;cursor:pointer;padding:12px;font-size:13px}' +
      '#rs-cookie-banner[hidden]{display:none}';

    document.head.appendChild(style);

    var banner = document.createElement('section');
    banner.id = 'rs-cookie-banner';
    banner.hidden = ['all','analytics','ads','rejected'].indexOf(choice) !== -1;

    banner.innerHTML =
      '<h3 id="rs-cookie-title"></h3>' +
      '<p id="rs-cookie-text"></p>' +
      '<div id="rs-cookie-buttons">' +
      '<button type="button" id="rs-cookie-accept"></button>' +
      '<button type="button" id="rs-cookie-analytics"></button>' +
      '<button type="button" id="rs-cookie-ads"></button>' +
      '<button type="button" id="rs-cookie-reject"></button>' +
      '</div>';

    document.body.appendChild(banner);

    var settings = document.createElement('button');
    settings.id = 'rs-cookie-settings';
    settings.type = 'button';

    var footer = document.querySelector('footer');
    (footer || document.body).appendChild(settings);

    function updateLanguage(){
      var pl = document.documentElement.lang === 'pl';

      document.getElementById('rs-cookie-title').textContent =
        pl ? 'Szanujemy Twoją prywatność' :
        'We respect your privacy';

      document.getElementById('rs-cookie-text').textContent =
        pl ? 'Za Twoją zgodą używamy Google Analytics do analizy ruchu oraz Google Ads do pomiaru skuteczności reklam (potwierdzone wysłanie formularza zapisów). Dane mogą być przekazywane Google. Nie włączamy personalizacji reklam. Możesz wybrać cele, odmówić lub zmienić decyzję w ustawieniach plików cookie. Szczegóły: ' :
        'With your permission, we use Google Analytics to measure website traffic and Google Ads to measure ad effectiveness (successful registration form submissions). Data may be shared with Google. We do not enable ad personalization. You can choose purposes, decline or change your choice in Cookie Settings. Details: ';

      var details = document.createElement('a');
      details.href = 'https://policies.google.com/technologies/partner-sites';
      details.target = '_blank';
      details.rel = 'noopener noreferrer';
      details.style.color = '#ffb800';
      details.textContent = pl ? 'Jak Google wykorzystuje dane' : 'How Google uses data';
      document.getElementById('rs-cookie-text').appendChild(details);

      document.getElementById('rs-cookie-accept').textContent =
        pl ? 'Akceptuj wszystkie' : 'Accept all';

      document.getElementById('rs-cookie-analytics').textContent =
        pl ? 'Tylko analityka' : 'Analytics only';
      document.getElementById('rs-cookie-ads').textContent =
        pl ? 'Tylko pomiar reklam' : 'Ad measurement only';

      document.getElementById('rs-cookie-reject').textContent =
        pl ? 'Odrzuć wszystkie' : 'Reject all';

      settings.textContent =
        pl ? 'Ustawienia plików cookie' : 'Cookie Settings';
    }

    function saveChoice(value){
      try {
        localStorage.setItem(key, value);
      } catch(e) {}
      choice = value;
      banner.hidden = true;
    }

    function clearCookies(analytics, ads){
      document.cookie.split(';').forEach(function(c){
        var name = c.split('=')[0].trim();
        if ((!analytics && (name === '_ga' || name.indexOf('_ga_') === 0)) ||
            (!ads && (name.indexOf('_gcl_') === 0 || name === '_gac' || name.indexOf('_gac_') === 0))) {
          ['', ';domain=roboschool.pl', ';domain=.roboschool.pl'].forEach(function(d){
            document.cookie = name + '=;Max-Age=0;path=/' + d;
          });
        }
      });
    }

    function changeChoice(value){
      var analytics = value === 'all' || value === 'analytics';
      var ads = value === 'all' || value === 'ads';
      window.rsAdsAllowed = false;
      if (!analytics) window['ga-disable-G-DZCDKW61TY'] = true;
      saveChoice(value);
      clearCookies(analytics, ads);
      // Reload to remove previously loaded tags and apply the new choice from scratch.
      location.reload();
    }
    document.getElementById('rs-cookie-accept').onclick = function(){changeChoice('all');};
    document.getElementById('rs-cookie-analytics').onclick = function(){changeChoice('analytics');};
    document.getElementById('rs-cookie-ads').onclick = function(){changeChoice('ads');};
    document.getElementById('rs-cookie-reject').onclick = function(){changeChoice('rejected');};

    settings.onclick = function(){
      banner.hidden = false;
    };

    updateLanguage();

    new MutationObserver(updateLanguage).observe(
      document.documentElement,
      {attributes:true, attributeFilter:['lang']}
    );
  });
})();
</script>
`;
const shell = (page, title, desc, body) => `<!doctype html>
<html lang="en" data-theme="dark">
<head>
${consentMarkup}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="icon" href="${FAVICON}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&family=Orbitron:wght@700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/style.css">
<script>(function(){var t,l;try{t=localStorage.getItem('rs-theme');l=localStorage.getItem('rs-lang')}catch(e){}var d=document.documentElement;d.dataset.theme=t==='light'?'light':'dark';if(l==='pl'){d.lang='pl';d.classList.add('swapping')}})()</script>
</head>
<body data-page="${page}">
${body}
<script src="assets/site.js"></script>
<script src="assets/i18n.js"></script>
<script src="assets/main.js"></script>
<script src="assets/fx.js"></script>
</body>
</html>
`;
const circuit = (h = 600) => `<svg class="circuit" viewBox="0 0 1440 ${h}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M1440 110 H1180 L1120 170 H960"/><path d="M0 ${h - 120} H220 L280 ${h - 180} H460"/>
    <path class="flow" d="M1440 110 H1180 L1120 170 H960"/><path class="flow c" style="animation-delay:-3s" d="M0 ${h - 120} H220 L280 ${h - 180} H460"/>
    <circle cx="960" cy="170" r="6"/><circle cx="460" cy="${h - 180}" r="6"/></svg>`;
const cta = (c, form) => `
<section class="sec tight"><div class="wrap"><div class="cta-band rv">
  <svg class="g1" viewBox="0 0 100 100" aria-hidden="true">${GEAR}</svg><svg class="g2" viewBox="0 0 100 100" aria-hidden="true">${GEAR}</svg>
  ${tx('h2', c.title)}
  ${tx('p', c.text)}
  ${btnEnroll(form)}
</div></div></section>`;
const corners = '<span class="corner tl"></span><span class="corner tr"></span><span class="corner bl"></span><span class="corner br"></span>';

/* ---------- pages ---------- */

// "Upcoming events" block (home, programs, enroll; list from home.json). Shown events are sorted by date; ended ones are dropped
// at build time and again in main.js. One event = a single poster, several = a carousel.
const MON_EN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], MON_PL = ['sty','lut','mar','kwi','maj','cze','lip','sie','wrz','paź','lis','gru'];
const evTime = t => /^\d{1,2}:\d{2}$/.test((t || '').trim()) ? t.trim().padStart(5, '0') : '';
function eventSlide(E) {
  const dt = new Date(E.date + 'T12:00:00Z'), wd = dt.getUTCDay(), dd = dt.getUTCDate(), mo = dt.getUTCMonth();
  const kd = `${PAGE}.evd${++keyN}`; PL[kd] = `${DAY_S_PL[wd]}, ${dd} ${MON_PL[mo]}`;
  const time = esc([E.start, E.end].filter(Boolean).join('–'));
  const join = E.join_url ? esc(E.join_url) : formMain, more = esc(E.more_url || '');
  return `<article class="event" data-event-start="${E.date}T${evTime(E.start) || '00:00'}:00" data-event-end="${E.date}T${evTime(E.end) || '23:59'}:00">
    <img src="${img(E.image, 1600)}" ${altKey(E.title)} loading="lazy">
    <div class="in">
      <span class="tag" data-i18n="ev.tag">// UPCOMING EVENT</span>
      ${tx('h3', E.title)}
      ${tx('p', E.text)}
      <div class="meta"><span>📅 <b data-i18n="${kd}">${DAY_S_EN[wd]}, ${dd} ${MON_EN[mo]}</b></span>${time ? `<span>🕥 ${time}</span>` : ''}${E.place && E.place.en ? `<span>📍 ${tx('b', E.place)}</span>` : ''}</div>
      <div class="row"><div class="cd" data-cd aria-hidden="true"></div>
        <a class="btn" href="${join}" target="_blank" rel="noopener"${join === formMain || join === formEnroll ? ' data-rs-enrollment="true"' : ''}>${tx('span', E.join_label || { en: 'Join the event', pl: 'Dołącz' })} →</a>
        ${more ? `<a class="btn ghost" href="${more}" data-i18n="ev.more">Learn more</a>` : ''}</div>
    </div>
  </article>`;
}
function eventBlock(list, own = true) {
  const today = new Date().toISOString().slice(0, 10);
  const evs = (Array.isArray(list) ? list : [list]).filter(E => E && E.show && /^\d{4}-\d{2}-\d{2}/.test(E.date || '') && !isNaN(new Date(E.date.slice(0, 10) + 'T12:00:00Z')))
    .map(E => ({ ...E, date: E.date.slice(0, 10) })).filter(E => E.date >= today)
    .sort((a, b) => (a.date + evTime(a.start)).localeCompare(b.date + evTime(b.start)));
  if (!evs.length) return '';
  const slides = evs.map(eventSlide).join('\n');
  const box = evs.length === 1 ? `<div class="ev-car rv">${slides}</div>` : `<div class="ev-car rv" data-ev-car>
    <div class="vp"><div class="track">${slides}</div></div>
    <div class="nav"><button type="button" class="prev" aria-label="Previous event">←</button><button type="button" class="next" aria-label="Next event">→</button></div>
    <div class="count"></div>
  </div>
  <div class="ev-dots"></div>`;
  return own ? `
<section class="sec tight event-sec" data-events><div class="wrap">
  ${box}
</div></section>` : `<div class="event-sec" style="margin-top:40px" data-events>${box}</div>`;
}
const pages = {};

PAGE = 'home'; { const H = C.home, pos = [['50%', '3%'], ['93%', '72%'], ['7%', '72%'], ['97%', '35%'], ['3%', '35%']];
pages.index = shell('index', 'Robo School', H.hero.lead.en, `
<header class="hero has-net">
  <canvas id="netCanvas" aria-hidden="true"></canvas>
  ${circuit(800)}
  <div class="wrap">
    <div>
      ${tx('h1', H.hero.title, 'data-split', 'hl')}
      ${tx('p', H.hero.lead, 'class="lead rv d1"')}
      <div class="cta-row rv d2">${btnEnroll(formMain)}</div>
    </div>
    <div class="orbit-stage rv d2">
      <div class="ring"></div><div class="ring r2"></div>
      <div class="photo"><img src="${img(H.hero.image, 1000)}" alt="Robo School"></div>
      <div class="orbit">
${(H.hero.orbit || []).slice(0, 5).map((o, i) => `        <div class="pill" style="left:${pos[i][0]};top:${pos[i][1]}"><span><i></i>${tx('span', o)}</span></div>`).join('\n')}
      </div>
    </div>
  </div>
  <span class="scroll-cue" aria-hidden="true"></span>
</header>

<section class="sec"><div class="wrap">
  ${tx('h2', H.areas.title, 'class="rv"')}
  <div class="areas">
${H.areas.items.map((a, i) => `    <article class="feat rv${d(i)}">
      <div class="ph"><img loading="lazy" src="${img(a.image, 800)}" ${altKey(a.title)}><span class="num">${String(i + 1).padStart(2, '0')}</span></div>
      <div class="bd">${tx('h3', a.title)}${tx('p', a.text)}</div>
    </article>`).join('\n')}
  </div>
</div></section>

<section class="sec tight"><div class="wrap">
  ${tx('h2', H.why.title, 'class="rv"')}
  <div class="why">
${H.why.items.map((w, i) => w.image
    ? `    <article class="feat why-card rv${d(i)}">
      <div class="ph"><img loading="lazy" src="${img(w.image, 800)}" ${altKey(w.title)}></div>
      <div class="bd"><span class="why-ico">${ico(w.icon)}</span>${tx('h3', w.title)}${tx('p', w.text)}</div>
    </article>`
    : `    <article class="mod rv${i ? ' d' + i : ''}"><span class="led"></span>${ico(w.icon)}${tx('h3', w.title)}${tx('p', w.text)}</article>`).join('\n')}
  </div>
  ${eventBlock(H.events, false)}
  <div class="band with-gears rv" style="margin-top:40px">
    ${tx('blockquote', H.quote, 'data-light')}
    <div class="gear-train" role="img" aria-label="Spin the gears" data-i18n-attr="aria-label:fx.gears"></div>
  </div>
</div></section>`); }

PAGE = 'programs'; { const P = C.programs;
pages.programs = shell('programs', 'Robo School: STEM Education Programs for Children', P.hero.lead.en, `
<header class="hero short">
  ${circuit()}
  <div class="wrap"><div>
    ${tx('h1', P.hero.title, 'class="md rv"', 'hl')}
    ${tx('p', P.hero.lead, 'class="lead rv d1" style="max-width:780px"')}
  </div></div>
</header>

<section class="sec tight" id="how"><div class="wrap">
  ${tx('h2', P.steps.title, 'class="rv center"')}
  <div class="pipe">
    <span class="fill"></span>
${P.steps.items.map((s, i) => { const k = `${PAGE}.step${i}`; PL[k] = `KROK ${i + 1}`;
  return `    <div class="ps"><div class="bubble-n">${String(i + 1).padStart(2, '0')}</div><div><div class="step-k" data-i18n="${k}">STEP ${i + 1}</div>${tx('h4', s.title)}${tx('p', s.text)}</div>
      <div class="photo"><img loading="lazy" src="${img(s.image, 700)}" ${altKey(s.title)}></div></div>`; }).join('\n')}
  </div>
</div></section>

<section class="sec tight"><div class="wrap">
  <div class="row-head">
    ${tx('h2', P.projects.title, 'class="rv"')}
    <div class="car-nav rv" data-car="projects"><button data-dir="prev" aria-label="Previous">←</button><button data-dir="next" aria-label="Next">→</button></div>
  </div>
  <div class="carousel" id="projects">
${P.projects.images.map((p, i) => `    <article class="proj"><div class="ph" style="aspect-ratio:13/8"><img loading="lazy" src="${img(p.image, 900)}" alt="Robo School project ${i + 1}" data-i18n-attr="alt:alt.proj"></div></article>`).join('\n')}
  </div>
</div></section>
${eventBlock(C.home.events)}
${cta(P.cta, formMain)}`); }

PAGE = 'about'; { const A = C.about, ROBOT = read('src/robot.svg');
pages.about = shell('about', 'STEM Education for Children at Robo School', A.hero.p1.en, `
<header class="hero short">
  ${circuit()}
  <div class="wrap split">
    <div>
      ${tx('h1', A.hero.title, 'class="md rv"', 'hl')}
      ${tx('p', A.hero.p1, 'class="lead rv d1"')}
      ${tx('p', A.hero.p2, 'class="lead rv d2" style="margin-top:16px"')}
    </div>
    <div class="scan rv d2"><img src="${img(A.hero.image, 1200)}" alt="Robo School">${corners}</div>
  </div>
</header>

<section class="sec"><div class="wrap split">
  <div class="robot-stage rv">
    <div class="ring"></div><div class="ring r2"></div>
    <div class="bubble"><span class="mono" id="say">&gt; Learn.</span><span class="caret"></span></div>
    ${ROBOT}
  </div>
  <div>
    ${tx('h2', A.mission.title, 'class="rv"')}
    ${tx('p', A.mission.p1, 'class="rv d1" style="font-size:20px;color:var(--text)"')}
    ${tx('p', A.mission.p2, 'class="rv d2"')}
    ${tx('p', A.mission.p3, 'class="rv d3"')}
    ${tx('blockquote', A.mission.quote, 'class="big-quote rv d4"')}
  </div>
</div></section>`); }

PAGE = 'enroll'; { const E = C.enroll;
const plan = (p, i) => `    <article class="plan${p.highlight ? ' hot' : ''} rv${d(i)}">
      ${tx('h2', p.name)}
      <div class="row"><span class="em" aria-hidden="true">📅</span>${tx('span', p.days)}</div>
${(p.features || []).map(f => `      <div class="row"><span class="em" aria-hidden="true">${esc(f.emoji || '✓')}</span>${tx('span', f.text)}</div>`).join('\n')}
      <div class="price-tag"><span aria-hidden="true">🏷️</span><span>${esc(p.price)} <span data-i18n="e.pm">PLN / month</span></span></div>
    </article>`;
const groups = E.schedule.groups || [];
const colorVar = c => c === 'cyan' ? 'var(--cyan)' : c === 'pink' ? 'var(--pink)' : 'var(--gold)';
const slotCls = c => c === 'cyan' ? 'w' : c === 'pink' ? 'i2' : 'i1';
const grid = [1, 2, 3, 4, 5, 6, 0].map(day => {
  const slots = groups.flatMap(g => (g.entries || []).filter(e => (e.days || []).map(dayNum).includes(day)).map(e => ({ g, e })));
  if (!slots.length && day === 0) return '';
  return `        <div class="day" data-day="${day}"><h5 data-i18n="d.${DAY_S_EN[day].toLowerCase()}">${DAY_S_EN[day]}</h5>${slots.map(({ g, e }) => `<div class="slot ${slotCls(g.color)}"><b>${esc(e.time)}</b>${tx('span', g.short || g.name)}</div>`).join('')}</div>`;
}).join('\n');
const list = g => (g.entries || []).map((e, i, arr) => {
  const k = `${PAGE}.days${++keyN}`; PL[k] = esc(joinDays(e.days || [], DAY_PL, 'i'));
  return `        <li><span data-i18n="${k}">${esc(enJoin(e.days || []))}</span> — <span>${esc(e.time)}</span></li>`;
}).join('\n');
pages.enroll = shell('enroll', 'Enroll', E.hero.title.en.replace(/\*/g, ''), `
<header class="hero short">
  ${circuit()}
  <div class="wrap split">
    <div>${tx('h1', E.hero.title, 'class="md rv"', 'hl')}</div>
    <div class="slides rv d1">
${E.hero.slides.map((s, i) => `      <img src="${img(s.image, 1300)}" alt="Robo School project ${i + 1}" data-i18n-attr="alt:alt.proj"${i ? '' : ' class="on"'}>`).join('\n')}
      <div class="dots"></div>
    </div>
  </div>
</header>

<section class="sec tight"><div class="wrap"><div class="plans">
${E.plans.map(plan).join('\n')}
</div></div></section>

<section class="sec tight"><div class="wrap">
  ${tx('h2', E.schedule.title, 'class="rv"')}
  <div class="sch-cards">
${groups.map((g, i) => `      <div class="sch rv${d(i)}"><h5><i style="background:${colorVar(g.color)}"></i>${tx('span', g.name)}</h5><ul>
${list(g)}
      </ul></div>`).join('\n')}
  </div>
  <div class="sched rv d1"><div class="sched-grid">
${grid}
  </div></div>
</div></section>
${eventBlock(C.home.events)}
${cta(E.cta, formEnroll)}`); }

PAGE = 'contact'; { const K = C.contact, q = encodeURIComponent(S.map_query || S.address).replace(/%20/g, '+');
const SV = p => `<span class="ico"><svg viewBox="0 0 24 24">${p}</svg></span>`;
const PH = '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>';
const ML = '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/>';
const IG = '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>';
const FB = '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>';
const PIN = '<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>';
const tel = 'tel:' + String(S.phone).replace(/[^\d+]/g, '');
const rows = (S.hours || []).map(h => { const dd = dayNum(h.day);
  return h.closed
    ? `          <tr data-day="${dd}"><td data-i18n="dl.${DAY_S_EN[dd].toLowerCase()}">${DAY_EN[dd]}</td><td data-i18n="c.closed">Closed</td></tr>`
    : `          <tr data-day="${dd}" data-open="${esc(h.open)}" data-close="${esc(h.close)}"><td data-i18n="dl.${DAY_S_EN[dd].toLowerCase()}">${DAY_EN[dd]}</td><td>${esc(h.open)} – ${esc(h.close)}</td></tr>`; }).join('\n');
pages.contact = shell('contact', 'STEM Academy Warsaw | Contact Robo School', K.hero.lead.en, `
<header class="hero short">
  ${circuit()}
  <div class="wrap split">
    <div>
      ${tx('h1', K.hero.title, 'class="md rv"', 'hl')}
      ${tx('p', K.hero.lead, 'class="lead rv d1"')}
      <div class="cta-row rv d2">${btnEnroll(formMain)}</div>
    </div>
    <div class="scan rv d2"><img src="${img(K.hero.image, 1100)}" alt="Robo School">${corners}</div>
  </div>
</header>

<section class="sec tight"><div class="wrap">
  ${tx('h2', K.touch.title, 'class="rv"')}
  <div class="contact-grid">
    <div class="gi">
      ${tx('p', K.touch.question, 'class="q rv"')}
      <h3 class="rv">Robo School</h3>
      <ul class="ci">
        <li class="rv"><a href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener">${SV(PIN)}<div><small data-i18n="c.addr">Address</small><b>${esc(S.address)}</b></div></a></li>
        <li class="rv"><a href="${esc(tel)}">${SV(PH)}<div><small data-i18n="c.phone">Phone &amp; WhatsApp</small><b>${esc(S.phone)}</b></div></a></li>
        <li class="rv"><a href="mailto:${esc(S.email)}">${SV(ML)}<div><small>Email</small><b>${esc(S.email)}</b></div></a></li>
        <li class="rv"><a href="${esc(S.instagram_url)}" target="_blank" rel="noopener">${SV(IG)}<div><small>Instagram</small><b>${esc(S.instagram_handle)}</b></div></a></li>
        <li class="rv"><a href="${esc(S.facebook_url)}" target="_blank" rel="noopener">${SV(FB)}<div><small>Facebook</small><b>${esc(S.facebook_name)}</b></div></a></li>
      </ul>
      <div class="hours rv">
        <div class="hours-head"><h3 data-i18n="c.hours">Opening Hours</h3><span class="status" id="openStatus"></span></div>
        <table id="hours">
${rows}
        </table>
      </div>
    </div>
    <div class="map rv d1">
      <iframe title="Robo School — Google Maps" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${q}&z=15&output=embed"></iframe>
      <a class="btn sm map-open" href="https://www.google.com/maps/search/?api=1&query=${q}" target="_blank" rel="noopener" data-i18n="c.map">Open in Google Maps ↗</a>
    </div>
  </div>
</div></section>`); }

PAGE = 'gallery'; { const G = C.gallery;
pages.gallery = shell('gallery', 'Robo School: After-School STEM Program Gallery', 'Robo School photo gallery.', `
<header class="hero short" style="padding-bottom:0">
  ${circuit(400)}
  <div class="wrap"><div>${tx('h1', G.title, 'class="md rv"', 'hl')}</div></div>
</header>
<section class="sec tight"><div class="wrap"><div class="masonry">
${G.images.map((g, i) => `  <button class="tile rv${d(i)}" data-n="${String(i + 1).padStart(2, '0')}" data-full="${img(g.image, 1800)}"><img loading="lazy" src="${img(g.image, 700)}" alt="Robo School ${i + 1}" data-i18n-attr="alt:alt.g">${'<span class="corner tl"></span><span class="corner br"></span>'}</button>`).join('\n')}
</div></div></section>`); }

/* ---------- write dist/ ---------- */
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const [name, html] of Object.entries(pages)) fs.writeFileSync(path.join(OUT, name + '.html'), html);
for (const f of ['style.css', 'main.js', 'fx.js']) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(OUT, 'assets', f));
const site = { phone: S.phone, email: S.email, address: S.address, instagram_url: S.instagram_url, instagram_handle: S.instagram_handle, facebook_url: S.facebook_url, facebook_name: S.facebook_name, marquee: S.marquee };
fs.writeFileSync(path.join(OUT, 'assets/site.js'), `window.SITE = ${JSON.stringify(site, null, 2)};\n`);
const pl = Object.assign({}, UI.pl, PL, { mq: esc(S.marquee.pl || S.marquee.en) });
fs.writeFileSync(path.join(OUT, 'assets/i18n.js'), `/* generated by build.js from content/*.json — edit content in /admin, not here */\nwindow.I18N = ${JSON.stringify({ pl, js: UI.js }, null, 1)};\n`);
fs.cpSync(path.join(ROOT, 'images'), path.join(OUT, 'images'), { recursive: true });
fs.cpSync(path.join(ROOT, 'admin'), path.join(OUT, 'admin'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'admin/config.yml'), '# generated from src/cms-config.js by build.js\n' + JSON.stringify(require('./src/cms-config.js'), null, 2) + '\n');
fs.writeFileSync(path.join(OUT, '404.html'), pages.index);
console.log(`Built ${Object.keys(pages).length} pages → dist/  (${Object.keys(PL).length} PL strings${ON_NETLIFY ? ', Netlify image CDN on' : ''})`);

/* ---------- optional one-file preview with embedded, downsized photos ---------- */
if (process.argv.includes('--preview')) {
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'rs-prev-'));
  const cache = {};
  const embed = rel => {
    if (cache[rel]) return cache[rel];
    const src = path.join(ROOT, decodeURI(rel)), ext = path.extname(src).toLowerCase(), out = path.join(tmp, path.basename(src) + '.jpg');
    try { execSync(`sips -s format jpeg -s formatOptions 70 -Z 1100 "${src}" --out "${out}"`, { stdio: 'ignore' }); }
    catch (e) { fs.copyFileSync(src, out); }
    return (cache[rel] = 'data:image/jpeg;base64,' + fs.readFileSync(out).toString('base64'));
  };
  const linkRe = /(["'])(index|programs|about|enroll|contact|gallery)\.html/g;
  const fix = s => s.replace(linkRe, '$1#$2').replace(/(["'(])(images\/[^"')]+)/g, (m, q, rel) => q + embed(rel));
  const titles = {}, bodies = [];
  for (const [name, html] of Object.entries(pages)) {
    titles[name] = /<title>(.*?)<\/title>/.exec(html)[1];
    const body = /<body[^>]*>([\s\S]*?)<script src=/.exec(html)[1];
    bodies.push(`<div class="pg" data-pg="${name}" hidden>\n${fix(body)}\n</div>`);
  }
  const head = pages.index.slice(0, pages.index.indexOf('<link rel="stylesheet"')).replace(/<title>.*?<\/title>/, '<title>Robo School — website preview</title>');
  const asset = f => fs.readFileSync(path.join(OUT, 'assets', f), 'utf8');
  const router = `<script>(function(){var T=${JSON.stringify(titles)},P=[].slice.call(document.querySelectorAll('.pg'));
function show(id,top){P.forEach(function(p){p.hidden=p.dataset.pg!==id});document.body.dataset.page=id;document.title=T[id]+' — preview';
document.querySelectorAll('nav.site .links a').forEach(function(a){var on=a.getAttribute('href')==='#'+id;a.classList.toggle('active',on)});
var l=document.getElementById('links');if(l)l.classList.remove('open');if(top)scrollTo(0,0);setTimeout(function(){dispatchEvent(new Event('resize'));dispatchEvent(new Event('scroll'))},30)}
function route(first){var id=(location.hash||'#index').slice(1);if(!T[id]){var el=document.getElementById(id),h=el&&el.closest('.pg');if(h){show(h.dataset.pg,false);el.scrollIntoView();return}id='index'}show(id,!first)}
window.__route=route;addEventListener('hashchange',function(){route(false)});route(true)})();</script>`;
  const file = head + `<style>\n${asset('style.css')}\n.pg[hidden]{display:none!important}\n</style>\n</head>\n<body data-page="index">\n${bodies.join('\n')}\n${router}\n`
    + ['site.js', 'i18n.js', 'main.js', 'fx.js'].map(f => `<script>\n${asset(f).replace(linkRe, '$1#$2')}\n</script>`).join('\n')
    + `\n<script>window.__route&&window.__route(true)</script>\n</body>\n</html>\n`;
  fs.writeFileSync(path.join(ROOT, 'Robo-School-preview.html'), file);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`Preview → Robo-School-preview.html (${(file.length / 1048576).toFixed(1)} MB, works offline except fonts & map)`);
}

// Use the same consent controls for direct visits to the standalone form.
const formSource = read('registration.html');
if (!formSource.includes('<!-- rs-consent -->')) throw Error('Missing registration consent marker');
fs.writeFileSync(path.join(OUT,'registration.html'), formSource.replace('<!-- rs-consent -->', () => consentMarkup));
