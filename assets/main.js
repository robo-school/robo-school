/* ============ Robo School — shared behaviour ============ */
(function () {
  const root = document.documentElement;
  const page = document.body.dataset.page || '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  /* Contacts & links come from the admin panel (content/settings.json → window.SITE) */
  const S = window.SITE || {};
  const digits = (S.phone || '').replace(/[^\d+]/g, '');
  const LINKS = {
    instagram: S.instagram_url || '#', instagramHandle: S.instagram_handle || 'Instagram',
    facebook: S.facebook_url || '#', facebookName: S.facebook_name || 'Facebook',
    phone: S.phone || '', tel: 'tel:' + digits, whatsapp: 'https://wa.me/' + digits.replace('+', ''),
    email: S.email || '', address: S.address || ''
  };
  const I = window.I18N || { pl: {}, js: { en: {}, pl: {} } };
  const lang = () => (root.lang === 'pl' ? 'pl' : 'en');
  const js = key => (I.js[lang()] || {})[key] || I.js.en[key];

  /* ---------- shared chrome (same order as the live site) ---------- */
  const NAV = [
    ['index', 'index.html', 'nav.home', 'Home'],
    ['programs', 'programs.html', 'nav.programs', 'Programs'],
    ['about', 'about.html', 'nav.about', 'About'],
    ['enroll', 'enroll.html', 'nav.enroll', 'Enroll'],
    ['contact', 'contact.html', 'nav.contact', 'Contact'],
    ['gallery', 'gallery.html', 'nav.gallery', 'Gallery']
  ];
  const navLinks = NAV.map(([id, href, key, label]) =>
    `<li><a href="${href}" data-i18n="${key}"${id === page ? ' class="active" aria-current="page"' : ''}>${label}</a></li>`).join('');
  const teeth = [...Array(8)].map((_, i) => `<rect x="443" y="440" width="22" height="22" rx="3" transform="rotate(${i * 45} 454 510)"/>`).join('');
  const BRAND = `<svg viewBox="205 430 672 222" role="img" aria-label="Robo School"><title>Robo School</title>
    <path class="ink" d="M215 443H321a37 37 0 0 1 37 37v9a37 37 0 0 1-35 37L358 575H319L283 526H243V575H215V499H318a12 12 0 0 0 12-12v-4a12 12 0 0 0-12-12H215Z"/>
    <g class="gold gear"><circle cx="454" cy="510" r="43" fill="none" stroke="var(--logo-gold)" stroke-width="22"/>${teeth}</g>
    <path class="ink" fill-rule="evenodd" d="M550 443H657a33 33 0 0 1 33 33v6a26 26 0 0 1-22 26a25 25 0 0 1 25 25v10a32 32 0 0 1-32 32H550V496H655a10 10 0 0 0 10-10v-5a10 10 0 0 0-10-10H550ZM577 522H656a10 10 0 0 1 10 10v4a11 11 0 0 1-11 11H577Z"/>
    <path class="ink" fill-rule="evenodd" d="M759 443H827a40 40 0 0 1 40 40V535a40 40 0 0 1-40 40H759a40 40 0 0 1-40-40V483a40 40 0 0 1 40-40ZM769 470H817a22 22 0 0 1 22 22V526a22 22 0 0 1-22 22H769a22 22 0 0 1-22-22V492a22 22 0 0 1 22-22Z"/>
    <text class="gold" x="318" y="641" font-size="60" textLength="447" lengthAdjust="spacing">SCHOOL</text></svg>`;
  const IG = '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/></svg>';
  const FB = '<svg viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>';
  const PH = '<svg viewBox="0 0 24 24"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>';
  const ML = '<svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m2 7 10 6 10-6"/></svg>';
  const PIN = '<svg viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>';

  document.body.insertAdjacentHTML('afterbegin', `
    <div class="grid-bg"></div><div class="glow a"></div><div class="glow b"></div><div class="cursor" id="cursor"></div>
    <nav class="site"><div class="wrap">
      <a class="brand" href="index.html">${BRAND}</a>
      <ul class="links" id="links">${navLinks}</ul>
      <div class="nav-right">
        <div class="lang" role="group" aria-label="Language"><button data-lang="en">EN</button><button data-lang="pl">PL</button></div>
        <button class="tgl theme-tgl" id="themeTgl" aria-label="Toggle light / dark theme">
          <svg class="moon" viewBox="0 0 24 24"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>
          <svg class="sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v2.2M12 20.3v2.2M4.6 4.6l1.5 1.5M17.9 17.9l1.5 1.5M1.5 12h2.2M20.3 12h2.2M4.6 19.4l1.5-1.5M17.9 6.1l1.5-1.5"/></svg>
        </button>
        <button class="tgl burger" id="burger" aria-label="Menu" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button>
      </div>
    </div></nav>`);

  const MQ = (S.marquee && S.marquee.en) || '';
  const slogan = `<span><b data-i18n="mq">${MQ}</b></span>`;
  document.body.insertAdjacentHTML('beforeend', `
    <div class="marquee" aria-label="${MQ.replace(/"/g, '&quot;')}"><div class="track">${slogan.repeat(6)}</div></div>
    <footer class="site"><div class="wrap">
      <div class="foot">
        <div>
          <a class="brand" href="index.html">${BRAND}</a>
          <div class="social">
            <a href="${LINKS.instagram}" target="_blank" rel="noopener" aria-label="Instagram ${LINKS.instagramHandle}">${IG}<span>${LINKS.instagramHandle}</span></a>
            <a href="${LINKS.facebook}" target="_blank" rel="noopener" aria-label="Facebook ${LINKS.facebookName}">${FB}<span>${LINKS.facebookName}</span></a>
          </div>
        </div>
        <div><h6 data-i18n="foot.contact">Contact</h6><ul class="fc">
          <li><a href="${LINKS.tel}">${PH}<span>${LINKS.phone}</span></a></li>
          <li><a href="${LINKS.whatsapp}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24"><path d="M3 21l1.7-5A9 9 0 1 1 8 19.3z"/></svg><span>WhatsApp</span></a></li>
          <li><a href="mailto:${LINKS.email}">${ML}<span>${LINKS.email}</span></a></li>
          <li><a href="contact.html">${PIN}<span>${LINKS.address}</span></a></li>
        </ul></div>
        <div><h6 data-i18n="foot.pages">Pages</h6><ul>${NAV.map(([, h, k, l]) => `<li><a href="${h}" data-i18n="${k}">${l}</a></li>`).join('')}</ul></div>
      </div>
      <div class="copy"><span data-i18n="foot.copy">© 2026 Robo School. All Rights Reserved.</span></div>
    </div></footer>`);

  const fb = document.getElementById('fbLink'); if (fb) fb.href = LINKS.facebook;

  /* ---------- theme (light is primary) ---------- */
  document.getElementById('themeTgl').addEventListener('click', () => {
    const t = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = t; store.set('rs-theme', t);
  });

  /* ---------- language ---------- */
  const enCache = new WeakMap();
  function applyLang(l, animate) {
    const run = () => {
      document.querySelectorAll('[data-i18n]').forEach(el => {
        if (!enCache.has(el)) enCache.set(el, el.innerHTML);
        const v = l === 'pl' ? I.pl[el.dataset.i18n] : enCache.get(el);
        if (v != null) el.innerHTML = v;
      });
      document.querySelectorAll('[data-i18n-attr]').forEach(el => {
        el.dataset.i18nAttr.split(';').forEach(pair => {
          const [attr, key] = pair.split(':');
          const ck = '__en_' + attr;
          if (el[ck] === undefined) el[ck] = el.getAttribute(attr);
          el.setAttribute(attr, l === 'pl' ? (I.pl[key] ?? el[ck]) : el[ck]);
        });
      });
      root.lang = l;
      document.querySelectorAll('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === l));
      document.dispatchEvent(new CustomEvent('langchange', { detail: l }));
      root.classList.remove('swapping');
    };
    if (animate && !reduce) { root.classList.add('swapping'); setTimeout(run, 180); } else run();
  }
  document.querySelectorAll('.lang button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.lang === lang()) return;
    store.set('rs-lang', b.dataset.lang); applyLang(b.dataset.lang, true);
  }));
  applyLang(store.get('rs-lang') === 'pl' ? 'pl' : 'en', false);

  /* ---------- mobile menu ---------- */
  const burger = document.getElementById('burger'), links = document.getElementById('links');
  burger.addEventListener('click', () => { const open = links.classList.toggle('open'); burger.setAttribute('aria-expanded', open); });

  /* ---------- header: hide on scroll down, show on scroll up ---------- */
  const navEl = document.querySelector('nav.site');
  let lastY = scrollY, ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      const y = scrollY, dy = y - lastY;
      navEl.classList.toggle('scrolled', y > 10);
      if (y < 80 || links.classList.contains('open')) navEl.classList.remove('hidden');
      else if (dy > 6) navEl.classList.add('hidden');
      else if (dy < -6) navEl.classList.remove('hidden');
      if (Math.abs(dy) > 6 || y < 80) lastY = y;
      ticking = false;
    });
  }, { passive: true });
  navEl.addEventListener('focusin', () => navEl.classList.remove('hidden'));

  /* ---------- reveal on scroll ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.rv, .scan, .pipe').forEach(el => io.observe(el));

  /* ---------- counters ---------- */
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const fmt = n => el.dataset.sep ? n.toLocaleString('en-US') : String(n);
    cio.unobserve(el);
    if (reduce) { el.textContent = fmt(to); return; }
    const tick = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }));
  document.querySelectorAll('[data-count]').forEach(el => cio.observe(el));

  /* ---------- robot ---------- */
  const robot = document.getElementById('robot');
  if (robot) {
    const pupils = robot.querySelectorAll('.pupil');
    addEventListener('pointermove', e => {
      const r = robot.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height * .32;
      const a = Math.atan2(e.clientY - cy, e.clientX - cx);
      const d = Math.min(Math.hypot(e.clientX - cx, e.clientY - cy) / 60, 1) * 6;
      pupils.forEach(p => p.setAttribute('transform', `translate(${Math.cos(a) * d} ${Math.sin(a) * d})`));
    });
    let li = 0; const say = document.getElementById('say');
    const next = () => { const lines = js('robot'); li = (li + 1) % lines.length; say.textContent = lines[li]; };
    robot.addEventListener('click', next);
    setInterval(next, 2200);
    document.addEventListener('langchange', () => { li = -1; next(); });
  }

  /* ---------- tilt + spotlight cards ---------- */
  document.querySelectorAll('.mod').forEach(card => {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
      if (!reduce && e.pointerType === 'mouse') card.style.transform = `perspective(800px) rotateX(${(y / r.height - .5) * -8}deg) rotateY(${(x / r.width - .5) * 8}deg) translateY(-4px)`;
    });
    card.addEventListener('pointerleave', () => card.style.transform = '');
  });

  /* ---------- slideshow ---------- */
  document.querySelectorAll('.slides').forEach(sl => {
    const imgs = [...sl.querySelectorAll('img')]; if (imgs.length < 2) return;
    const dots = sl.querySelector('.dots');
    imgs.forEach((_, i) => dots.insertAdjacentHTML('beforeend', `<button aria-label="Slide ${i + 1}"></button>`));
    let i = 0, timer;
    const go = n => {
      i = (n + imgs.length) % imgs.length;
      imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      dots.querySelectorAll('button').forEach((d, k) => d.classList.toggle('on', k === i));
    };
    const start = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 3500); };
    dots.querySelectorAll('button').forEach((d, k) => d.addEventListener('click', () => { go(k); start(); }));
    go(0); start();
  });

  /* ---------- carousel (drag + buttons) ---------- */
  document.querySelectorAll('.carousel').forEach(car => {
    let down = false, sx = 0, sl = 0, moved = false;
    car.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = car.scrollLeft; });
    addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) { moved = true; car.classList.add('drag'); } car.scrollLeft = sl - dx; });
    addEventListener('pointerup', () => { if (!down) return; down = false; car.classList.remove('drag'); });
    car.addEventListener('click', e => { if (moved) e.preventDefault(); }, true);
    const nav = document.querySelector(`[data-car="${car.id}"]`);
    if (nav) nav.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      const w = car.querySelector('.proj').offsetWidth + 20;
      car.scrollBy({ left: b.dataset.dir === 'next' ? w : -w, behavior: reduce ? 'auto' : 'smooth' });
    }));
  });

  /* ---------- Warsaw time helpers ---------- */
  const warsawNow = () => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), min: (+p.hour % 24) * 60 + +p.minute };
  };
  document.querySelectorAll('.day[data-day]').forEach(d => { if (+d.dataset.day === warsawNow().day) d.classList.add('today'); });
  const hours = document.getElementById('hours');
  if (hours) {
    const toMin = t => { const m = /(\d{1,2})[:.](\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
    const H = {};
    hours.querySelectorAll('tr[data-open]').forEach(tr => { const a = toMin(tr.dataset.open), b = toMin(tr.dataset.close); if (a != null && b != null) H[+tr.dataset.day] = [a, b]; });
    const render = () => {
      const { day, min } = warsawNow(), h = H[day];
      const open = h && min >= h[0] && min < h[1];
      hours.querySelectorAll('tr').forEach(tr => tr.classList.toggle('today', +tr.dataset.day === day));
      const st = document.getElementById('openStatus');
      st.className = 'status ' + (open ? 'open' : 'closed');
      st.innerHTML = `<span class="dot"></span>${open ? js('open') : js('closed')}`;
    };
    render(); setInterval(render, 60000); document.addEventListener('langchange', render);
  }

  /* ---------- upcoming events: countdown per event, ended events removed, carousel when there are several ---------- */
  // event times are Warsaw local time; find the Warsaw UTC offset for that date
  const warsaw = s => { const t = new Date(s + 'Z'), w = new Date(t.toLocaleString('en-US', { timeZone: 'Europe/Warsaw' })), u = new Date(t.toLocaleString('en-US', { timeZone: 'UTC' })); return t.getTime() - (w - u); };
  document.querySelectorAll('[data-events]').forEach(sec => {
    const car = sec.querySelector('[data-ev-car]'), track = sec.querySelector('.track'), dots = sec.querySelector('.ev-dots'), count = sec.querySelector('.count');
    let evs = [...sec.querySelectorAll('.event')].map(el => ({ el, start: warsaw(el.dataset.eventStart), end: warsaw(el.dataset.eventEnd), cd: el.querySelector('[data-cd]') }));
    let idx = 0, auto = null;
    const pad = n => String(n).padStart(2, '0');
    const go = i => {
      if (!car) return;
      idx = (i + evs.length) % evs.length;
      track.style.transform = `translateX(${-idx * 100}%)`;
      evs.forEach((e, j) => { e.el.inert = j !== idx; e.el.setAttribute('aria-hidden', j !== idx); });
      count.textContent = `${pad(idx + 1)} / ${pad(evs.length)}`;
      [...dots.children].forEach((d, j) => d.classList.toggle('on', j === idx));
    };
    const layout = () => {
      if (!car) return;
      const many = evs.length > 1;
      car.classList.toggle('single', !many); dots.hidden = !many;
      dots.innerHTML = evs.map((_, j) => `<button type="button" aria-label="${j + 1}"></button>`).join('');
      go(Math.min(idx, evs.length - 1));
    };
    const stop = () => { clearInterval(auto); auto = null; };
    const tick = () => {
      const now = Date.now(), before = evs.length;
      evs = evs.filter(e => now <= e.end || (e.el.remove(), false));
      if (!evs.length) { sec.remove(); clearInterval(timer); stop(); return; }
      if (evs.length !== before) layout();
      const L = js('cd') || ['DAYS', 'HRS', 'MIN', 'SEC'];
      evs.forEach(e => {
        const s = Math.max(0, Math.floor((e.start - now) / 1000));
        e.cd.innerHTML = s ? [s / 86400, s % 86400 / 3600, s % 3600 / 60, s % 60].map((n, i) => `<div><b>${pad(Math.floor(n))}</b><span>${L[i]}</span></div>`).join('') : '';
      });
    };
    if (car) {
      const user = i => { stop(); go(i); };
      car.querySelector('.prev').addEventListener('click', () => user(idx - 1));
      car.querySelector('.next').addEventListener('click', () => user(idx + 1));
      dots.addEventListener('click', e => { const b = e.target.closest('button'); if (b) user([...dots.children].indexOf(b)); });
      car.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') user(idx - 1); if (e.key === 'ArrowRight') user(idx + 1); });
      let x0 = null;
      car.addEventListener('pointerdown', e => { x0 = e.clientX; });
      car.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) user(idx + (dx < 0 ? 1 : -1)); });
      if (!reduce) {
        auto = setInterval(() => { if (!car.matches(':hover, :focus-within') && evs.length > 1) go(idx + 1); }, 7000);
      }
      layout();
    }
    const timer = setInterval(tick, 1000); tick(); document.addEventListener('langchange', tick);
  });

  /* ---------- lightbox ---------- */
  const tiles = [...document.querySelectorAll('.tile')];
  if (tiles.length) {
    document.body.insertAdjacentHTML('beforeend', `<div class="lightbox" id="lb" role="dialog" aria-modal="true" aria-label="Photo viewer">
      <button class="lb-btn lb-close" aria-label="Close">✕</button><button class="lb-btn lb-prev" aria-label="Previous">←</button>
      <img alt=""><button class="lb-btn lb-next" aria-label="Next">→</button><div class="lb-count"></div></div>`);
    const lb = document.getElementById('lb'), img = lb.querySelector('img'), cnt = lb.querySelector('.lb-count');
    let idx = 0, last = null;
    const show = i => {
      idx = (i + tiles.length) % tiles.length;
      img.src = tiles[idx].dataset.full; img.alt = tiles[idx].querySelector('img').alt;
      img.style.animation = 'none'; img.offsetHeight; img.style.animation = '';
      cnt.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(tiles.length).padStart(2, '0')}`;
    };
    const close = () => { lb.classList.remove('open'); document.body.style.overflow = ''; last && last.focus(); };
    tiles.forEach((t, i) => t.addEventListener('click', () => { last = t; show(i); lb.classList.add('open'); document.body.style.overflow = 'hidden'; lb.querySelector('.lb-close').focus(); }));
    lb.querySelector('.lb-close').onclick = close;
    lb.querySelector('.lb-prev').onclick = () => show(idx - 1);
    lb.querySelector('.lb-next').onclick = () => show(idx + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(idx - 1); if (e.key === 'ArrowRight') show(idx + 1);
    });
    let tx = 0;
    lb.addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
    lb.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1)); });
  }

  /* ---------- cursor ring ---------- */
  const cur = document.getElementById('cursor');
  addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; cur.style.opacity = 1; cur.style.left = e.clientX + 'px'; cur.style.top = e.clientY + 'px'; });
  document.addEventListener('pointerover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.mod,#robot,.tile,.proj,.feat')));
})();
