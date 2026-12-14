// Mobile menu
const btn = document.querySelector('.menu-btn');
const links = document.querySelector('.nav-links');
if (btn) btn.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  btn.setAttribute('aria-expanded', open);
});

// Footer year
document.querySelectorAll('[data-year]').forEach(e => e.textContent = new Date().getFullYear());

// Hero terminal: reveal the playbook run line by line, once
const term = document.querySelector('.term pre');
if (term && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const lines = [...term.querySelectorAll('.ln')];
  lines.forEach(l => l.hidden = true);
  let n = 0;
  const next = () => {
    if (n >= lines.length) return;
    const l = lines[n++];
    l.hidden = false;
    setTimeout(next, l.dataset.wait ? +l.dataset.wait : 170);
  };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => {
      if (es[0].isIntersecting) { io.disconnect(); setTimeout(next, document.documentElement.classList.contains('intro-pending') ? 2800 : 300); }
    }, { threshold: .35 });
    io.observe(term);
  } else next();
}

// Contact form
// To receive messages by email without a server, get a free access key at https://web3forms.com
// and paste it into the data-key attribute of the form in contact/index.html.
// With no key, the form opens the visitor's email app instead.
const form = document.querySelector('#contact-form');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = form.querySelector('.form-msg');
  const data = Object.fromEntries(new FormData(form));
  if (data.botcheck) return;
  const key = form.dataset.key;
  const to = form.dataset.email;
  if (!key) {
    const body = `${data.message}\n\n— ${data.name} (${data.email})`;
    location.href = `mailto:${to}?subject=${encodeURIComponent('Website enquiry from ' + data.name)}&body=${encodeURIComponent(body)}`;
    return;
  }
  const b = form.querySelector('button');
  b.disabled = true; b.textContent = 'Sending…';
  try {
    const r = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: 'Portfolio enquiry from ' + data.name, from_name: 'Portfolio site', ...data })
    });
    const j = await r.json();
    if (!j.success) throw new Error(j.message);
    msg.className = 'form-msg ok'; msg.textContent = 'Thanks! Your message has been sent.';
    form.reset();
  } catch (err) {
    msg.className = 'form-msg err';
    msg.textContent = 'Sorry, something went wrong. Please email ' + to + ' directly.';
  }
  b.disabled = false; b.textContent = 'Send Message';
});

// ===== Motion & extras =====
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('.site-header');
const bar = document.querySelector('.progress');
const topBtn = document.querySelector('.to-top');
let ticking = false;
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  header && header.classList.toggle('scrolled', y > 40);
  topBtn && topBtn.classList.toggle('show', y > innerHeight * .8);
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
onScroll();
if (topBtn) topBtn.onclick = () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

// Scroll reveal with stagger
const revealSel = ['.section-head h2', '.section-head p', '.job', '.cert', '.verify', '.col', '.stack > div', '.case',
  '.quote', '.post-row', '.svc-item', '.svc-group > h2', '.page-hero h1', '.page-hero .lead', '.split > div',
  '.closing h2', '.closing p', '.closing .hero-actions', '.info li', '.stats-grid > div', '.article > *:not(h1):not(.meta):not(.back)'];
const toReveal = document.querySelectorAll(revealSel.join(','));
if (!reduce && 'IntersectionObserver' in window) {
  const ro = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
  }), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
  toReveal.forEach(el => {
    const sibs = [...el.parentElement.children].filter(c => c.matches(revealSel.join(',')));
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6));
    el.setAttribute('data-reveal', '');
    ro.observe(el);
  });
}

// Count-up numbers
const counters = document.querySelectorAll('[data-count]');
if (!reduce && 'IntersectionObserver' in window) {
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    co.unobserve(e.target);
    const el = e.target, end = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = t => {
      const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(end * eased);
      if (p < 1) requestAnimationFrame(step);
    };
    el.textContent = '0';
    requestAnimationFrame(step);
  }), { threshold: .6 });
  counters.forEach(c => co.observe(c));
}

// Hero spotlight + terminal tilt
const hero = document.querySelector('.hero');
const tilt = document.querySelector('.hero .term');
if (hero && !reduce && matchMedia('(hover: hover)').matches) {
  hero.addEventListener('pointermove', e => {
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    hero.style.setProperty('--my', (e.clientY - r.top) + 'px');
    if (tilt) {
      const t = tilt.getBoundingClientRect();
      const x = (e.clientX - t.left) / t.width - .5, y = (e.clientY - t.top) / t.height - .5;
      tilt.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      tilt.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
    }
  });
  hero.addEventListener('pointerleave', () => { tilt && (tilt.style.setProperty('--rx', '0deg'), tilt.style.setProperty('--ry', '0deg')); });
}

// ===== Futuristic layer =====
// Live Mauritius clock
const clockEl = document.getElementById('clock');
if (clockEl) {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Indian/Mauritius', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const tick = () => { clockEl.textContent = 'Mauritius ' + fmt.format(new Date()); };
  tick(); setInterval(tick, 1000);
}

// Cursor-follow light on cards and rows
const lit = '.cert,.job,.post-row,.stack > div,.col,.quote,.case';
document.addEventListener('pointermove', e => {
  const t = e.target.closest && e.target.closest(lit);
  if (!t) return;
  const r = t.getBoundingClientRect();
  t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
  t.style.setProperty('--my', (e.clientY - r.top) + 'px');
}, { passive: true });

// Heading decode effect
function decode(el) {
  if (reduce) return;
  const final = el.textContent, glyphs = '01<>/{}[]#$%&*+=', n = final.length;
  el.setAttribute('aria-label', final);
  let f = 0;
  el.classList.add('decoding');
  const id = setInterval(() => {
    f++;
    el.textContent = final.split('').map((c, i) => c === ' ' || i < f * n / 14 ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
    if (f >= 14) { clearInterval(id); el.textContent = final; el.classList.remove('decoding'); }
  }, 35);
}
if (!reduce && 'IntersectionObserver' in window) {
  const dio = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { dio.unobserve(e.target); decode(e.target); }
  }), { threshold: .6 });
  document.querySelectorAll('.section-head h2,.svc-group > h2').forEach(h => dio.observe(h));
}

// Hero network canvas
const cv = document.querySelector('.net');
if (cv && !reduce) {
  const ctx = cv.getContext('2d');
  let W, H, dpr, pts = [], mouse = { x: -999, y: -999 }, running = true;
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(90, Math.round(W * H / 16000));
    pts = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35,
      gold: Math.random() < .12
    }));
  };
  size();
  new ResizeObserver(size).observe(cv);
  cv.parentElement.addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  cv.parentElement.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
  const LINK = 130;
  const frame = () => {
    if (!running) return;
    ctx.clearRect(0, 0, W, H);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (d < 140) { p.x += dx / d * .6; p.y += dy / d * .6; }
    }
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK) {
          ctx.strokeStyle = `rgba(77,225,255,${(1 - d / LINK) * .28})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
      const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
      if (dm < 190) {
        ctx.strokeStyle = `rgba(212,169,68,${(1 - dm / 190) * .5})`;
        ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
      }
      ctx.fillStyle = a.gold ? 'rgba(212,169,68,.9)' : 'rgba(77,225,255,.8)';
      ctx.beginPath(); ctx.arc(a.x, a.y, a.gold ? 2 : 1.5, 0, 6.283); ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  const vis = new IntersectionObserver(es => {
    const on = es[0].isIntersecting && !document.hidden;
    if (on && !running) { running = true; requestAnimationFrame(frame); } else if (!on) running = false;
  });
  vis.observe(cv);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !running) { running = true; requestAnimationFrame(frame); } else if (document.hidden) running = false; });
  requestAnimationFrame(frame);
}

// ===== Logo placements =====
// Wings fly along the scroll progress bar
const fly = document.querySelector('.fly');
if (fly && !reduce) {
  const move = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    fly.style.transform = `translateX(${Math.round(p * (innerWidth - 26))}px)`;
  };
  addEventListener('scroll', move, { passive: true }); addEventListener('resize', move); move();
} else if (fly) { fly.remove(); }

// Hero watermark parallax
const heroEl = document.querySelector('.hero');
if (heroEl && !reduce && matchMedia('(hover: hover)').matches) {
  heroEl.addEventListener('pointermove', e => {
    const r = heroEl.getBoundingClientRect();
    heroEl.style.setProperty('--px', ((e.clientX - r.left) / r.width - .5).toFixed(3));
    heroEl.style.setProperty('--py', ((e.clientY - r.top) / r.height - .5).toFixed(3));
  });
}

// Intro: logo gleam, then reveal
const introEl = document.querySelector('.intro');
if (introEl && document.documentElement.classList.contains('intro-pending')) {
  const logoImg = introEl.querySelector('img');
  introEl.querySelector('.lg').style.setProperty('--logo', `url("${logoImg.src}")`);
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    introEl.classList.add('out');
    document.documentElement.classList.remove('intro-pending');
    try { sessionStorage.setItem('intro', '1'); } catch (e) {}
    setTimeout(() => introEl.remove(), 1000);
  };
  setTimeout(finish, 2600);
  introEl.addEventListener('click', finish);
  addEventListener('keydown', finish, { once: true });
}
