/* ============ Robo School — interactive effects ============ */
(function () {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const dark = () => root.dataset.theme === 'dark';
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- scroll progress + back-to-top gear ---------- */
  const GEAR = '<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="29.5" fill="none" stroke-width="15"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(0 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(45 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(90 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(135 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(180 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(225 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(270 50 50)"/><rect x="42.5" y="2" width="15" height="17" rx="2" transform="rotate(315 50 50)"/></svg>';
  document.body.insertAdjacentHTML('beforeend',
    `<div class="progress" aria-hidden="true"><i></i></div>
     <button class="to-top" id="toTop" aria-label="Back to top" data-i18n-attr="aria-label:fx.top">${GEAR}<span>↑</span></button>`);
  const bar = document.querySelector('.progress i'), toTop = document.getElementById('toTop');
  let lastY = scrollY, velocity = 0;
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    bar.style.transform = `scaleX(${p})`;
    toTop.classList.toggle('show', scrollY > 600);
    toTop.querySelector('svg').style.transform = `rotate(${scrollY * .35}deg)`;
    velocity += scrollY - lastY; lastY = scrollY;
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }));

  if (reduce) return; // everything below is motion

  /* ---------- marquee reacts to scroll speed & direction ---------- */
  const track = document.querySelector('.marquee .track');
  if (track) {
    track.style.animation = 'none';
    let x = 0, dir = 1, boost = 0, mqVisible = true;
    new IntersectionObserver(([e]) => { mqVisible = e.isIntersecting; }).observe(track);
    (function loop() {
      if (!mqVisible) { velocity *= .85; requestAnimationFrame(loop); return; }
      const v = velocity; velocity *= .85;
      if (Math.abs(v) > 1) dir = v > 0 ? 1 : -1;
      boost = boost * .92 + Math.min(Math.abs(v), 120) * .08;
      const half = track.scrollWidth / 2;
      x += (0.6 + boost * .35) * dir; // moves left → right; scrolling up reverses it
      if (x <= -half) x += half; if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- magnetic buttons ---------- */
  if (fine) document.querySelectorAll('.btn, .to-top, .car-nav button').forEach(b => {
    b.addEventListener('pointermove', e => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.transform = `translate(${dx * .22}px, ${dy * .32}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* ---------- click sparks ---------- */
  const COLORS = ['#fcbf12', '#3ee6ff', '#0a2a5c', '#ff5ca8'];
  addEventListener('pointerdown', e => {
    if (e.target.closest('input,textarea,select,.lightbox,.gear-train')) return;
    for (let i = 0; i < 12; i++) {
      const s = document.createElement('i'); s.className = 'spark';
      const c = COLORS[i % COLORS.length], a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 50;
      s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;background:${c};${i % 3 === 0 ? 'border-radius:2px;' : ''}`;
      document.body.appendChild(s);
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
                 { transform: `translate(calc(-50% + ${Math.cos(a) * d}px), calc(-50% + ${Math.sin(a) * d}px)) scale(0) rotate(${Math.random() * 360}deg)`, opacity: 0 }],
        { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => s.remove();
    }
  });

  /* ---------- 3D tilt + glare ---------- */
  if (fine) document.querySelectorAll('.feat, .proj, .plan, .scan, .slides, .sch, .ci li a').forEach(el => {
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.insertAdjacentHTML('beforeend', '<span class="glare" aria-hidden="true"></span>');
    const max = el.matches('.ci li a') ? 3 : 7;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.transform = `perspective(900px) rotateX(${(py - .5) * -max}deg) rotateY(${(px - .5) * max}deg) translateY(-4px)`;
      el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });

  /* ---------- split text into letters (hover bounce + drop-in) ---------- */
  function splitChars(el) {
    let i = 0;
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            [...part].forEach(ch => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; c.style.setProperty('--i', i++); w.appendChild(c); });
            frag.appendChild(w);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(el); el.classList.add('chars');
  }
  const doSplit = () => document.querySelectorAll('[data-split]').forEach(splitChars);
  doSplit(); document.addEventListener('langchange', () => requestAnimationFrame(doSplit));

  /* ---------- words light up while scrolling ---------- */
  function splitWords(el) {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(p => {
          if (!p) return;
          if (/^\s+$/.test(p)) frag.appendChild(document.createTextNode(p));
          else { const s = document.createElement('span'); s.className = 'wd'; s.textContent = p; frag.appendChild(s); }
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
    walk(el);
  }
  const lightEls = () => document.querySelectorAll('[data-light]');
  const doWords = () => lightEls().forEach(splitWords);
  doWords(); document.addEventListener('langchange', () => requestAnimationFrame(() => { doWords(); lightUp(); }));
  function lightUp() {
    lightEls().forEach(el => {
      const r = el.getBoundingClientRect();
      const p = clamp((innerHeight * .85 - r.top) / (innerHeight * .55), 0, 1);
      const ws = el.querySelectorAll('.wd'), n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('lit', i < n));
    });
  }
  addEventListener('scroll', lightUp, { passive: true }); lightUp();

  /* ---------- hero: orbit parallax ---------- */
  const stage = document.querySelector('.orbit-stage');
  if (stage && fine) {
    const hero = stage.closest('.hero');
    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
      stage.style.transform = `perspective(1000px) rotateY(${px * 14}deg) rotateX(${py * -14}deg)`;
      stage.style.setProperty('--px', px); stage.style.setProperty('--py', py);
    });
    hero.addEventListener('pointerleave', () => { stage.style.transform = ''; stage.style.setProperty('--px', 0); stage.style.setProperty('--py', 0); });
  }

  /* ---------- hero: interactive circuit network ---------- */
  const cv = document.getElementById('netCanvas');
  if (cv) {
    const ctx = cv.getContext('2d'), hero = cv.closest('.hero');
    let W = 0, H = 0, dpr = 1, nodes = [], pulses = [], bursts = [], mouse = { x: -999, y: -999 }, running = true;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = hero.clientWidth; H = hero.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(clamp(W * H / 15000, 30, 95));
      nodes = [...Array(count)].map(() => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: 1.5 + Math.random() * 2 }));
    };
    resize(); addEventListener('resize', resize);
    hero.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    hero.addEventListener('pointerdown', e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      bursts.push({ x, y, t: 0 });
      nodes.forEach(n => { const dx = n.x - x, dy = n.y - y, d = Math.hypot(dx, dy) || 1; if (d < 220) { n.vx += dx / d * 3; n.vy += dy / d * 3; } });
    });
    new IntersectionObserver(([e]) => { running = e.isIntersecting; if (running) frame(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { running = !document.hidden; if (running) frame(); });
    const LINK = 130;
    function frame() {
      if (!running) return;
      const dk = dark();
      const lineC = dk ? '120,150,255' : '10,42,92', nodeC = dk ? 'rgba(160,185,255,.7)' : 'rgba(10,42,92,.55)';
      ctx.clearRect(0, 0, W, H);
      for (const n of nodes) {
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < 180 && d > 1) { n.vx += dx / d * .06; n.vy += dy / d * .06; }
        n.vx *= .97; n.vy *= .97; n.vx += (Math.random() - .5) * .02; n.vy += (Math.random() - .5) * .02;
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1; if (n.y < 0 || n.y > H) n.vy *= -1;
        n.x = clamp(n.x, 0, W); n.y = clamp(n.y, 0, H);
      }
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(${lineC},${(1 - d / LINK) * (dk ? .35 : .32)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); // circuit-style elbow
          if (Math.random() < .0009 && pulses.length < 26) pulses.push({ a, b, t: 0 });
        }
      }
      for (const n of nodes) {
        const d = Math.hypot(mouse.x - n.x, mouse.y - n.y);
        if (d < 160) {
          ctx.strokeStyle = `rgba(252,191,18,${(1 - d / 160) * .9})`; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(n.x, n.y); ctx.stroke(); ctx.lineWidth = 1;
        }
        ctx.fillStyle = d < 160 ? '#fcbf12' : nodeC;
        ctx.beginPath(); ctx.arc(n.x, n.y, d < 160 ? n.r + 1.2 : n.r, 0, 7); ctx.fill();
      }
      pulses = pulses.filter(p => {
        p.t += .025; if (p.t >= 1) return false;
        const midT = .5, x = p.t < midT ? p.a.x + (p.b.x - p.a.x) * (p.t / midT) : p.b.x,
              y = p.t < midT ? p.a.y : p.a.y + (p.b.y - p.a.y) * ((p.t - midT) / midT);
        ctx.fillStyle = Math.random() < .5 ? '#fcbf12' : (dk ? '#3ee6ff' : '#0284a8');
        ctx.shadowColor = '#fcbf12'; ctx.shadowBlur = 10;
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
        return true;
      });
      bursts = bursts.filter(b => {
        b.t += .03; if (b.t >= 1) return false;
        ctx.strokeStyle = `rgba(252,191,18,${1 - b.t})`; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 10 + b.t * 140, 0, 7); ctx.stroke();
        ctx.strokeStyle = `rgba(62,230,255,${(1 - b.t) * .7})`;
        ctx.beginPath(); ctx.arc(b.x, b.y, 4 + b.t * 80, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
        return true;
      });
      requestAnimationFrame(frame);
    }
    frame();
  }

  /* ---------- interactive gear train (logo-style gears, GPU-rotated) ---------- */
  const train = document.querySelector('.gear-train');
  if (train) {
    const M = 10; // module: pitch radius = M * teeth / 2
    // logo gear proportions: ring + straight rectangular teeth
    const gearSVG = (n, rp, cls) => {
      const body = rp - .62 * M, tip = rp + .55 * M, ring = 1.45 * M, tw = .45 * Math.PI * 2 * rp / n;
      const R = tip + 2;
      const teeth = [...Array(n)].map((_, i) => `<rect x="${(-tw / 2).toFixed(1)}" y="${(-tip).toFixed(1)}" width="${tw.toFixed(1)}" height="${(tip - body + .4 * M).toFixed(1)}" rx="${(.14 * M).toFixed(1)}" transform="rotate(${(i * 360 / n).toFixed(2)})"/>`).join('');
      return `<svg viewBox="${-R} ${-R} ${2 * R} ${2 * R}" class="${cls}"><circle r="${(body - ring / 2).toFixed(1)}" fill="none" stroke-width="${ring.toFixed(1)}"/>${teeth}</svg>`;
    };
    const spec = [{ n: 12, cls: 'g-main' }, { n: 8, p: 0, phi: -40, cls: 'g-cyan' }, { n: 8, p: 1, phi: 50, cls: 'g-ink' }, { n: 10, p: 0, phi: 115, cls: 'g-main2' }];
    const g = spec.map(s => ({ ...s, rp: M * s.n / 2 }));
    g.forEach(s => { if (s.p == null) { s.x = 0; s.y = 0; return; } const P = g[s.p], d = P.rp + s.rp, a = s.phi * Math.PI / 180; s.x = P.x + Math.cos(a) * d; s.y = P.y + Math.sin(a) * d; });
    const pad = M * 1.2;
    const minX = Math.min(...g.map(s => s.x - s.rp)) - pad, maxX = Math.max(...g.map(s => s.x + s.rp)) + pad;
    const minY = Math.min(...g.map(s => s.y - s.rp)) - pad, maxY = Math.max(...g.map(s => s.y + s.rp)) + pad;
    const BW = maxX - minX, BH = maxY - minY;
    train.style.aspectRatio = `${BW} / ${BH}`;
    train.innerHTML = g.map((s, i) => {
      const size = (s.rp + .55 * M + 2) * 2;
      return `<div class="gt-g" style="left:${((s.x - minX - size / 2) / BW * 100).toFixed(2)}%;top:${((s.y - minY - size / 2) / BH * 100).toFixed(2)}%;width:${(size / BW * 100).toFixed(2)}%">${gearSVG(s.n, s.rp, s.cls)}</div>`;
    }).join('') + (() => { const s = g[0], size = (s.rp + .55 * M + 2) * 2; return `<div class="gt-hint" style="left:${((s.x - minX - size / 2) / BW * 100).toFixed(2)}%;top:${((s.y - minY - size / 2) / BH * 100).toFixed(2)}%;width:${(size / BW * 100).toFixed(2)}%"><svg viewBox="-20 -20 40 40"><path d="M-12 -3a13 13 0 1 1 3 10M-12 -3l-1 -8M-12 -3l8 -1"/></svg></div>`; })();
    const els = [...train.querySelectorAll('.gt-g')];
    const angles = th => {
      const out = [th];
      for (let i = 1; i < g.length; i++) { const s = g[i], P = g[s.p]; out[i] = s.phi + 180 + (s.phi - out[s.p]) * P.n / s.n - 180 / s.n; }
      return out;
    };
    let theta = 0, vel = 0, drag = null, visible = false, raf = 0;
    const MAXV = 14;
    const centerPx = () => { const r = train.getBoundingClientRect(); return { x: r.left + (-minX) / BW * r.width, y: r.top + (-minY) / BH * r.height }; };
    const render = () => angles(theta).forEach((a, i) => { els[i].style.transform = `rotate(${a.toFixed(2)}deg)`; });
    const loop = () => {
      raf = 0;
      if (!visible) return;
      if (!drag) { vel *= .95; theta += vel + .15; }
      theta %= 360 * 120; // keep numbers small
      render();
      raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; kick(); }).observe(train);
    document.addEventListener('visibilitychange', () => { visible = !document.hidden && train.getBoundingClientRect().bottom > 0; kick(); });
    let sy = scrollY;
    addEventListener('scroll', () => { if (visible && !drag) vel = clamp(vel + (scrollY - sy) * .02, -MAXV, MAXV); sy = scrollY; }, { passive: true });
    const end = () => { if (!drag) return; drag = null; train.classList.remove('grab'); };
    train.addEventListener('pointerdown', e => {
      if (e.button > 0) return;
      const c = centerPx(); drag = { a: Math.atan2(e.clientY - c.y, e.clientX - c.x) * 180 / Math.PI, c, id: e.pointerId };
      try { train.setPointerCapture(e.pointerId); } catch (_) {}
      train.classList.add('grab'); vel = 0; kick();
    });
    train.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.buttons === 0 && e.pointerType === 'mouse') return end();
      const a = Math.atan2(e.clientY - drag.c.y, e.clientX - drag.c.x) * 180 / Math.PI;
      let d = a - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
      theta += d; vel = clamp(d, -MAXV, MAXV); drag.a = a;
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => train.addEventListener(t, end));
    addEventListener('blur', end);
    render();
  }
})();
