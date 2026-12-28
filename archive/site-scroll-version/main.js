{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
const root = document.documentElement, live = root.classList.contains('live');
window.ready = true;

if (live) {
  /* ---------- Smooth wheel scrolling (touch keeps its own) ---------- */
  const lenis = window.Lenis ? new Lenis({ lerp: .1, anchors: true }) : null;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- Opening: the count follows the real loading of the first image and fonts ---------- */
  const loader = $('.loader'), tasks = [$('.hero img').decode(), document.fonts.ready, wait(700)];
  let done = 0, shown = 0;
  tasks.forEach(t => t.catch(() => {}).then(() => done++));
  const late = performance.now() + 3500;
  const open = () => { root.classList.add('opened'); setTimeout(() => loader.remove(), 1300); };
  const count = () => {
    const goal = performance.now() > late ? 100 : 30 + done / tasks.length * 70;
    shown = Math.min(goal, shown + Math.max(1, (goal - shown) * .09));
    $('b', loader).textContent = Math.round(shown); $('i', loader).style.transform = `scaleX(${shown / 100})`;
    shown >= 100 ? open() : requestAnimationFrame(count);
  };
  if (location.hash || scrollY > 50) { loader.remove(); root.classList.add('opened'); } else count();

  /* ---------- Type that rises line by line ---------- */
  const split = el => {
    el.dataset.text ||= el.textContent;
    el.innerHTML = el.dataset.text.split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    let top = null, line = -1;
    $$('.w', el).forEach(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } w.firstChild.style.transitionDelay = `${line * 90}ms`; });
  };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.fonts.ready.then(() => $$('.lines,.words').forEach(el => { split(el); seen.observe(el); }));
  $$('figure,.list li,dl>div,.two').forEach(el => seen.observe(el));
  // The closing wordmark ends the page, so it may never climb past the usual trigger line.
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } }).observe($('.giant'));

  /* ---------- Sketch: the drawing inks in patch by patch, then turns into the room ---------- */
  const canvas = $('canvas'), ctx = canvas.getContext('2d'), ink = new Image(), COLS = 48, ROWS = 34;
  canvas.width = 1600; canvas.height = 1143;
  // Each patch has its own moment: a loose spread from the middle, broken up by chance.
  const order = Array.from({ length: COLS * ROWS }, (_, i) => {
    const x = i % COLS / COLS - .5, y = (i / COLS | 0) / ROWS - .55, n = Math.sin(i * 127.1) * 43758.5;
    return clamp(Math.hypot(x, y) * .85 + (n - Math.floor(n)) * .4);
  });
  let inked = -1;
  const draw = p => {
    if (p === inked || !ink.naturalWidth) return; inked = p;
    const w = canvas.width / COLS, h = canvas.height / ROWS, sw = ink.naturalWidth / COLS, sh = ink.naturalHeight / ROWS;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (p >= 1) return ctx.drawImage(ink, 0, 0, canvas.width, canvas.height);
    order.forEach((o, i) => {
      const a = clamp((p * 1.2 - o) / .2); if (!a) return;
      const x = i % COLS, y = i / COLS | 0; ctx.globalAlpha = a;
      ctx.drawImage(ink, x * sw, y * sh, sw, sh, x * w, y * h, w, h);
    });
    ctx.globalAlpha = 1;
  };
  ink.onload = () => { inked = -1; queue(); }; ink.onerror = () => $('.turn').classList.add('plain'); ink.src = 'img/sketch.webp';

  /* ---------- Everything tied to scroll position ---------- */
  const turn = $('.turn'), track = $('.track'), full = $('.full'), model = $('.model'), steps = $$('.steps span');
  const wheel = $('.wheel'), spokes = $('.spokes'), titles = $$('.wheel h2 span');
  const orbit = $('.orbit'), tiles = $$('.ring img'), since = $('.since'), list = $('.counts'), counts = $$('li', list), shifts = $$('.shift');
  const through = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -innerHeight && r.top < innerHeight * 2; };
  const bar = $('header'), hero = $('.hero'), night = $('.night');
  let raf = 0, last = scrollY;
  const frame = () => {
    raf = 0; const W = innerWidth, H = innerHeight, small = W < 760;
    const y = scrollY, over = el => { const r = el.getBoundingClientRect(); return r.top <= 28 && r.bottom > 28; };
    if (Math.abs(y - last) > 4 || y < 60) { bar.classList.toggle('away', y > last && y > 60); last = y; }
    bar.dataset.on = hero.getBoundingClientRect().bottom > 60 ? 'photo' : over(night) ? 'dark' : over(wheel) && wheel.classList.contains('dark') ? 'olive' : 'light';

    shifts.forEach(el => { const r = el.parentNode.getBoundingClientRect(); if (r.bottom > 0 && r.top < H) el.style.transform = `translateY(${el.closest('.hero') ? -r.top * .35 : (r.top + r.height / 2 - H / 2) * -.12}px)`; });

    if (near(track) && !turn.classList.contains('plain')) {
      const r = track.getBoundingClientRect(), p = through(track);
      draw(Math.round(part(H * .75 - r.top, 0, H * 1.25) * 200) / 200); // starts inking as it enters
      const bare = part(p, .3, .48), fin = part(p, .6, .8);
      model.style.opacity = bare; full.style.opacity = fin; canvas.style.opacity = 1 - fin;
      steps.forEach((s, i) => s.classList.toggle('on', i === (p > .7 ? 2 : p > .38 ? 1 : 0)));
    }

    if (near(wheel)) {
      const r = wheel.getBoundingClientRect(), p = through(wheel), travel = (H - r.top) / (r.height + H), dark = p > .5;
      spokes.style.setProperty('--turn', `${travel * 200 - 60}deg`);
      wheel.classList.toggle('dark', dark);
      titles[0].classList.toggle('on', r.top < H * .6 && !dark); titles[1].classList.toggle('on', dark);
    }

    if (near(orbit)) {
      const p = through(orbit), travel = (H - orbit.getBoundingClientRect().top) / H;
      const a = part(p, .34, .5), b = part(p, .5, .62);        // gather, then open again beside the numbers
      const wide = small ? W * .5 : Math.min(W * .42, H * .8), tight = small ? W * .22 : H * .2, side = small ? W * .62 : H * .62;
      const R = mix(mix(wide, tight, a), side, b), size = mix(small ? 66 : clamp(W * .1, 100, 180), small ? 66 : clamp(W * .09, 96, 150), a);
      const x = mix(W / 2, small ? W / 2 : W * .12, b), y = mix(H / 2, small ? 0 : H / 2, b), spin = travel * 70 + a * 60;
      tiles.forEach((t, i) => { t.style.transform = `translate(${x - 85}px,${y - 85}px) rotate(${i * 360 / tiles.length + spin}deg) translateY(${-R}px) scale(${size / 170})`; });
      since.style.opacity = part(p, 0, .06) * (1 - part(p, .28, .38));
      since.style.transform = `translate(-50%,-50%) translateY(${mix(H * .1, -H * .06, clamp(p / .38))}px)`;
      list.style.opacity = part(p, .52, .6);
      const at = clamp(Math.floor((p - .6) / .4 * counts.length), 0, counts.length - 1);
      counts.forEach((c, i) => c.classList.toggle('on', i === at));
    }
  };
  const queue = () => raf ||= requestAnimationFrame(frame);
  lenis?.on('scroll', queue);
  (function tick(t) { lenis?.raf(t); requestAnimationFrame(tick); })(performance.now());
  addEventListener('scroll', queue, { passive: true });
  let width = innerWidth;
  addEventListener('resize', () => { queue(); if (innerWidth !== width) { width = innerWidth; $$('.lines,.words').forEach(split); } });
  frame();
  if (location.hash) $(location.hash)?.scrollIntoView({ behavior: 'instant' });
}

/* ---------- Enquiry: written here, sent by the visitor from WhatsApp ---------- */
const WHATSAPP = '201004965000';
const form = $('form'), out = $('.result');
const problem = el => {
  const v = el.value.trim();
  if (el.id === 'q-name' && !v) return 'Add your name.';
  if (el.id === 'q-place' && !v) return 'Add a compound, area or address.';
  return '';
};
const mark = el => {
  const msg = problem(el); let e = $('#' + el.id + '-err');
  if (msg && !e) { e = Object.assign(document.createElement('span'), { id: el.id + '-err', className: 'err' }); e.style.display = 'block'; el.after(e); el.setAttribute('aria-describedby', e.id); }
  if (e) e.textContent = msg;
  if (msg) el.setAttribute('aria-invalid', 'true'); else { el.removeAttribute('aria-invalid'); e?.remove(); el.removeAttribute('aria-describedby'); }
  return !msg;
};
const need = $$('[required]', form);
need.forEach(el => el.addEventListener('input', () => el.hasAttribute('aria-invalid') && mark(el)));
form.addEventListener('submit', ev => {
  ev.preventDefault(); out.hidden = true;
  const bad = need.filter(el => !mark(el)); if (bad.length) return bad[0].focus();
  const d = Object.fromEntries(new FormData(form));
  const text = `Hello, I am ${d.name.trim()}.\n${d.kind} in ${d.place.trim()}\nNeed: ${d.need}\nStart: ${d.when}${d.more.trim() ? '\n\n' + d.more.trim() : ''}`;
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  out.replaceChildren(el('b', { textContent: 'Press send in WhatsApp to finish.' }), el('pre', { textContent: text }), el('a', { href: url, target: '_blank', rel: 'noopener', textContent: 'Open WhatsApp again' }));
  out.hidden = false; open(url, '_blank', 'noopener'); out.focus();
});
}
