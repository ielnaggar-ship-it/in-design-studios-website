{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * t * (t * (6 * t - 15) + 10); };
const mix = (a, b, t) => a + (b - a) * t;
const root = document.documentElement, live = root.classList.contains('live'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
window.ready = true;
const lenis = live && window.Lenis ? new Lenis({ lerp: .085 }) : null;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Projects open into a full screen gallery, growing out of the picture that was pressed ---------- */
const sets = JSON.parse($('#sets').textContent), viewer = $('.viewer'), strip = $('.strip');
let from = null, shut = false;
const fly = async (a, b, src) => {            // one picture travels from box a to box b
  const im = Object.assign(new Image(), { src, className: 'fly' }); viewer.append(im);
  const box = r => ({ left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  await im.animate([box(a), box(b)], { duration: 850, easing: 'cubic-bezier(.65,0,.15,1)', fill: 'both' }).finished; return im;
};
const now = () => { const m = strip.scrollLeft + strip.clientWidth / 2; let best = 0, d = 1e9; $$('img', strip).forEach((im, i) => { const x = Math.abs(im.offsetLeft + im.offsetWidth / 2 - m); if (x < d) { d = x; best = i; } }); return best; };
const label = () => { const n = strip.children.length, i = now(); $('.count').textContent = `${i + 1} of ${n}`; $('[data-go="-1"]').disabled = i === 0; $('[data-go="1"]').disabled = i === n - 1; };
const go = (i, smooth = true) => { const im = strip.children[clamp(i, 0, strip.children.length - 1)]; strip.scrollTo({ left: im.offsetLeft + im.offsetWidth / 2 - strip.clientWidth / 2, behavior: smooth && live ? 'smooth' : 'instant' }); };
const show = async (key, pic) => {
  const set = sets[key]; from = pic; shut = false;
  const src = pic?.getAttribute('src'), list = [...set.images].sort((a, b) => (b[0] === src) - (a[0] === src));
  strip.replaceChildren(...list.map(([s, w, h], i) => Object.assign(new Image(w, h), { src: s, alt: `${set.name}, image ${i + 1} of ${list.length}`, draggable: false, style: `--r:${w / h}` })));
  $('.tools b').textContent = set.name; $('.tools span').textContent = set.place;
  lenis?.stop(); viewer.showModal(); viewer.append($('.cur')); root.classList.add('viewing'); go(0, false); label(); strip.focus({ preventScroll: true });
  if (!live) return viewer.classList.add('shown');
  if (pic) { const a = pic.closest('.frame').getBoundingClientRect(), b = strip.firstChild.getBoundingClientRect(); viewer.classList.add('flying'); requestAnimationFrame(() => viewer.classList.add('shown')); const im = await fly(a, b, src); viewer.classList.remove('flying'); im.remove(); }
  else requestAnimationFrame(() => viewer.classList.add('shown'));
};
const hide = async () => {
  if (shut) return; shut = true;
  const im = strip.children[now()], home = from?.closest('.frame').getBoundingClientRect();
  viewer.classList.remove('shown');
  if (live && home && im.getAttribute('src') === from.getAttribute('src') && home.bottom > 0 && home.top < innerHeight) { viewer.classList.add('flying'); (await fly(im.getBoundingClientRect(), home, im.src)).remove(); viewer.classList.remove('flying'); }
  else if (live) await wait(500);
  document.body.append($('.cur')); viewer.close(); root.classList.remove('viewing'); lenis?.start();
};
$$('[data-set]').forEach(el => { const a = el.matches('a') ? el : $('a', el); a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); show(el.dataset.set, $('img', a)); }); });
viewer.addEventListener('cancel', e => { e.preventDefault(); hide(); });
viewer.addEventListener('click', e => { const b = e.target.closest('button'); if (b?.dataset.go) go(now() + +b.dataset.go); else if (b || (e.target === strip && !strip.moved)) hide(); });
viewer.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(now() + d); } });
strip.addEventListener('scroll', () => requestAnimationFrame(label), { passive: true });
// Mouse users can drag the strip; touch already swipes.
strip.addEventListener('pointerdown', e => {
  strip.moved = false; if (e.pointerType !== 'mouse') return;
  const x = e.clientX, at = strip.scrollLeft, i = now(); let dx = 0;
  const move = ev => { dx = ev.clientX - x; if (Math.abs(dx) > 5) { strip.moved = true; strip.classList.add('held'); strip.scrollLeft = at - dx; } };
  const up = () => { removeEventListener('pointermove', move); strip.classList.remove('held'); if (strip.moved) go(Math.abs(dx) > 60 ? Math.max(0, now() === i ? i - Math.sign(dx) : now()) : i); };
  addEventListener('pointermove', move); addEventListener('pointerup', up, { once: true });
});

if (live) {
  /* ---------- Text that rises line by line ---------- */
  const split = el => {
    el.dataset.text ||= el.textContent;
    el.innerHTML = el.dataset.text.split(/\s+/).map(w => `<span class="w"><span>${w}</span></span>`).join(' ');
    let top = null, line = -1;
    $$('.w', el).forEach(w => { if (w.offsetTop !== top) { top = w.offsetTop; line++; } w.firstChild.style.transitionDelay = `${line * 110}ms`; });
  };
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
  document.fonts.ready.then(() => $$('.lines').forEach(el => { split(el); seen.observe(el); }));
  $$('figure,.list li,dl>div').forEach(el => seen.observe(el));
  // The closing wordmark ends the page, so it may never climb past the usual trigger line.
  new IntersectionObserver(([e], io) => { if (e.isIntersecting) { e.target.classList.add('in'); io.disconnect(); } }).observe($('.giant'));

  /* ---------- Menu links pass through a doorway instead of racing down the page ---------- */
  const veil = $('.veil'); let busy = false;
  const sweep = (a, b) => veil.animate({ clipPath: [a, b] }, { duration: 850, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }).finished;
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', async e => {
    e.preventDefault(); if (busy) return; busy = true;
    veil.style.visibility = 'visible'; await sweep('inset(100% 0 -60vw round 50vw 50vw 0 0)', 'inset(-60vw 0 -60vw round 50vw 50vw 0 0)');
    const target = $(a.getAttribute('href')), y = target.id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - ($('header').offsetHeight - 1);
    lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: 'instant' });
    history.replaceState(null, '', a.getAttribute('href')); target.tabIndex = -1; target.focus({ preventScroll: true });
    await wait(140); await sweep('inset(-60vw 0 -60vw round 0 0 50vw 50vw)', 'inset(-60vw 0 100% round 0 0 50vw 50vw)'); veil.style.visibility = ''; busy = false;
  }));

  /* ---------- Sketch: the drawing inks in patch by patch, then turns into the room ---------- */
  const canvas = $('canvas'), ctx = canvas.getContext('2d'), ink = new Image(), COLS = 48, ROWS = 34;
  canvas.width = 1600; canvas.height = 1143;
  const order = Array.from({ length: COLS * ROWS }, (_, i) => {   // a loose spread from the middle, broken up by chance
    const x = i % COLS / COLS - .5, y = (i / COLS | 0) / ROWS - .55, n = Math.sin(i * 127.1) * 43758.5;
    return clamp(Math.hypot(x, y) * .85 + (n - Math.floor(n)) * .4);
  });
  let inked = -1;
  const draw = p => {
    if (p === inked || !ink.naturalWidth) return; inked = p;
    const w = canvas.width / COLS, h = canvas.height / ROWS, sw = ink.naturalWidth / COLS, sh = ink.naturalHeight / ROWS;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (p >= 1) return ctx.drawImage(ink, 0, 0, canvas.width, canvas.height);
    order.forEach((o, i) => { const a = clamp((p * 1.2 - o) / .2); if (!a) return; const x = i % COLS, y = i / COLS | 0; ctx.globalAlpha = a; ctx.drawImage(ink, x * sw, y * sh, sw, sh, x * w, y * h, w, h); });
    ctx.globalAlpha = 1;
  };
  ink.onload = () => { inked = -1; queue(); }; ink.onerror = () => $('.turn').classList.add('plain'); ink.src = 'img/sketch.webp';

  /* ---------- One colour for the whole page, always on its way to the next ---------- */
  const TONE = { sand: [232, 226, 212], stone: [176, 164, 142], olive: [80, 76, 44], ink: [35, 23, 17] };
  const blend = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const parts = $$('[data-tone]'), door = $('.door'), orbit = $('.orbit');
  const through = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); };
  const toneOf = el => el === door ? blend(TONE.ink, TONE.sand, part(through(door), .5, .62))
    : el === orbit ? blend(blend(TONE.stone, TONE.olive, part(through(orbit), .12, .24)), TONE.ink, part(through(orbit), .38, .5)) : TONE[el.dataset.tone];
  let shade = '';
  const paint = H => {
    const mid = H * .5, reach = H * .32, rs = parts.map(e => e.getBoundingClientRect());
    const i = Math.max(0, rs.findIndex(r => r.bottom > mid)); let c = toneOf(parts[i]);
    const down = rs[i].bottom - mid, up = mid - rs[i].top;
    if (down < reach && parts[i + 1]) c = blend(c, toneOf(parts[i + 1]), .5 * part(1 - down / reach, 0, 1));
    else if (up < reach && parts[i - 1]) c = blend(c, toneOf(parts[i - 1]), .5 * part(1 - up / reach, 0, 1));
    const css = `rgb(${c.map(Math.round)})`; if (css === shade) return; shade = css;
    root.style.setProperty('--bg', css); root.classList.toggle('dusk', c[0] < 125);
  };

  /* ---------- The ring can be turned by hand ---------- */
  let turned = 0, speed = 0, held = false;
  const stage = $('.stage', orbit);
  stage.addEventListener('pointerdown', e => {
    held = true; speed = 0; let x = e.clientX; stage.classList.add('held');
    const move = ev => { speed = (ev.clientX - x) * .16; x = ev.clientX; turned += speed; queue(); };
    const up = () => { held = false; stage.classList.remove('held'); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
  });

  /* ---------- Everything tied to scroll position ---------- */
  const view = $('.view'), villa = $('img', view), sheet = $('.sheet'), group = $('g', sheet), step = $('.step'), intro = $('.intro'), title = $('h1');
  const turn = $('.turn'), track = $('.track'), full = $('.full'), model = $('.model'), lens = $('.lens'), steps = $$('.steps span');
  const band = $('.band'), bandBox = $('div', band), works = $$('figure'), bar = $('header');
  const tiles = $$('.ring li').map(li => ({ li, svg: $('svg', li), im: $('img', li) })), titles = $$('.orbit h2 span'), list = $('.counts'), counts = $$('li', list);
  const near = el => { const r = el.getBoundingClientRect(); return r.bottom > -innerHeight && r.top < innerHeight * 2; };
  let raf = 0, last = scrollY;
  const frame = () => {
    raf = 0; const W = innerWidth, H = innerHeight, small = W < 760, y = scrollY;
    paint(H);
    if (Math.abs(y - last) > 4 || y < 60) { bar.classList.toggle('away', y > last && y > 60); last = y; }

    if (near(door)) {
      const p = through(door), z = part(p, 0, .3);
      // The logo's doorway is 223 by 616 units; it grows until the wall is out of sight.
      const small0 = Math.min(W * .56, H * .46, 440) / 830, big = Math.max(W / 223, H / 400) * 1.7, k = small0 * (big / small0) ** z;
      const cx = mix(W / 2 - (415 - 160) * small0, W / 2, part(z, 0, .3)), cy = mix(H * .44 + (520 - 415) * small0, H / 2, part(z, 0, .4));
      group.setAttribute('transform', `translate(${cx} ${cy}) scale(${k}) translate(-160 -520)`);
      sheet.style.visibility = z >= 1 ? 'hidden' : ''; step.style.opacity = 1 - part(p, .01, .07);
      title.classList.toggle('in', p > .27 && p < .5); bar.classList.toggle('ghost', p > .2 && p < .52);
      // Then the full screen narrows again into an arch, like the one the visitor came through.
      const a = part(p, .5, .76), w = small ? W * .62 : Math.min(W * .36, H * .62), h = small ? H * .44 : H * .74;
      const left = small ? (W - w) / 2 : W * .57, top = small ? 84 : H * .16;
      view.style.clipPath = a ? `inset(${top * a}px ${(W - left - w) * a}px ${(H - top - h) * a}px ${left * a}px round ${w / 2 * a}px ${w / 2 * a}px 0 0)` : 'none';
      villa.style.transform = `translate(${small ? 0 : (left + w / 2 - W / 2) * a * .82}px,${small ? (top + h / 2 - H / 2) * a : 0}px) scale(${mix(mix(.62, 1.06, z), small ? .72 : .84, a)})`;
      intro.style.opacity = part(p, .7, .82); intro.style.transform = `translateY(${(1 - part(p, .68, .86)) * 60}px)`; intro.inert = p < .6;
    }
    if (near(band)) { const r = band.getBoundingClientRect(), o = part((H - r.top) / H, .15, 1); bandBox.style.clipPath = `inset(${(1 - o) * 12}% ${(1 - o) * 26}% 0 round ${(1 - o) * W * .24}px ${(1 - o) * W * .24}px 0 0)`; $('img', band).style.transform = `translateY(${(r.top + r.height / 2 - H / 2) * -.1}px) scale(1.16)`; }

    if (near(track) && !turn.classList.contains('plain')) {
      const r = track.getBoundingClientRect(), p = through(track);
      draw(Math.round(part(H * .75 - r.top, 0, H * 1.25) * 200) / 200); // starts inking as it enters
      const bare = part(p, .34, .54), fin = part(p, .62, .84);
      model.style.opacity = bare; full.style.opacity = fin; canvas.style.opacity = 1 - fin; lens.style.visibility = fin > .95 ? 'hidden' : '';
      steps.forEach((s, i) => s.classList.toggle('on', i === (p > .73 ? 2 : p > .44 ? 1 : 0)));
    }
    if (!small) works.forEach(f => { const r = f.getBoundingClientRect(); if (r.bottom > -200 && r.top < H + 200) f.style.setProperty('--y', `${(r.top + r.height / 2 - H / 2) * f.dataset.lag * -1}px`); });

    if (near(orbit)) {
      const p = through(orbit), travel = (H - orbit.getBoundingClientRect().top) / H, n = tiles.length;
      const wide = part(p, .36, .5), tight = part(p, .58, .7), side = part(p, .7, .82);
      const r0 = small ? W * .37 : Math.min(W * .34, H * .36), r1 = small ? W * .43 : Math.min(W * .4, H * .72), r2 = small ? W * .2 : H * .17, r3 = small ? W * .66 : H * .66;
      const R = mix(mix(mix(r0, r1, wide), r2, tight), r3, side), tall = small ? 1.35 : 1, icon = clamp(W * .045, 40, 68);
      const pic = mix(mix(small ? 74 : clamp(W * .1, 96, 160), small ? 96 : clamp(W * .13, 120, 210), wide), small ? 92 : clamp(W * .115, 110, 180), side);
      const x = mix(W / 2, small ? W / 2 : W * .1, side), yy = mix(H / 2, small ? H * .02 : H / 2, side), spin = travel * 62 + tight * 40 + turned;
      tiles.forEach(({ li, svg, im }, i) => {
        const a = (i * 360 / n + spin) * Math.PI / 180, o = part(p, .13 + i * .008, .24 + i * .008), size = mix(icon, pic, o);
        li.style.transform = `translate(${x + Math.sin(a) * R - 110}px,${yy - Math.cos(a) * R * mix(tall, 1, tight) - 137.5}px) scale(${size / 220})`;
        svg.style.opacity = 1 - part(o, 0, .5); im.style.clipPath = `inset(${(1 - o) * 50}% ${(1 - o) * 50}% 0 round 110px 110px 0 0)`;
      });
      const at = p > .56 ? -1 : p > .4 ? 2 : p > .18 ? 1 : orbit.getBoundingClientRect().top < H * .5 ? 0 : -1;
      titles.forEach((t, i) => t.classList.toggle('on', i === at));
      list.style.opacity = part(p, .74, .82); const c = clamp(Math.floor((p - .8) / .2 * counts.length), 0, counts.length - 1);
      counts.forEach((el, i) => el.classList.toggle('on', i === c));
    }
  };
  const queue = () => raf ||= requestAnimationFrame(frame);

  /* ---------- Pointer: a small label, a picture that follows, and a lamp over the drawing ---------- */
  // The pointer is a dot that is always exact, with a fine circle gliding behind it. Near a small link the circle settles around it.
  const cur = $('.cur'), dot = $('.dot', cur), halo = $('.halo', cur), word = $('span', cur), peek = $('.peek'), places = $('.where h2'), at = { x: 0, y: 0 }, soft = { x: 0, y: 0, lx: 0, ly: 0, lr: 0 }; let lit = false, pull = null;
  if (fine) {
    root.classList.add('mouse');
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return root.classList.remove('pointing');
      if (!e.clientX && !e.clientY) return;   // browsers send an empty move at the corner while the page settles
      at.x = e.clientX; at.y = e.clientY;
      if (!root.classList.contains('pointing')) { soft.x = at.x; soft.y = at.y; root.classList.add('pointing'); }
    }, { passive: true });
    root.addEventListener('mouseleave', () => root.classList.remove('pointing'));
    addEventListener('pointerdown', () => cur.classList.add('press')); ['pointerup', 'pointercancel'].forEach(n => addEventListener(n, () => cur.classList.remove('press')));
    document.addEventListener('pointerover', e => {
      const on = s => !!e.target.closest?.(s), say = on('figure a') ? 'Open' : on('.orbit .stage') || on('.strip img') ? 'Drag' : '';
      if (say) word.textContent = say;
      cur.classList.toggle('say', !!say); cur.classList.toggle('ajar', !say && on('a,button,label,.room')); cur.classList.toggle('rest', on('input:not([type=radio]),textarea,select'));
      const row = e.target.closest?.('.list a'); peek.classList.toggle('on', !!row);
      if (row && peek.dataset.key !== row.dataset.set) { peek.dataset.key = row.dataset.set; const im = Object.assign(new Image(), { src: row.getAttribute('href'), alt: '' }); peek.append(im); [...peek.children].slice(0, -2).forEach(o => o.remove()); }
      lit = !!e.target.closest?.('.room'); pull = e.target.closest?.('header a,.cols a,.tools button') || null;
    });
  }
  (function tick(t) {
    lenis?.raf(t);
    if (!held && Math.abs(speed) > .01) { speed *= .955; turned += speed; queue(); }
    if (fine) {
      let tx = at.x, ty = at.y;
      if (pull?.isConnected) { const r = pull.getBoundingClientRect(); tx = mix(at.x, r.left + r.width / 2, .6); ty = mix(at.y, r.top + r.height / 2, .6); }
      soft.x = mix(soft.x, tx, .18); soft.y = mix(soft.y, ty, .18);
      dot.style.transform = `translate(${at.x}px,${at.y}px)`;
      halo.style.transform = `translate(${soft.x}px,${soft.y}px)`; if (peek.classList.contains('on')) peek.style.transform = `translateY(${Math.min(innerHeight - 400, Math.max(soft.y - 190, places.getBoundingClientRect().bottom + 36))}px)`;
      soft.lr = mix(soft.lr, lit ? 190 : 0, .08);
      if (soft.lr > .5 && lens.style.visibility !== 'hidden') { const r = lens.getBoundingClientRect(); const m = `radial-gradient(circle ${soft.lr}px at ${soft.x - r.left}px ${soft.y - r.top}px,#000 55%,transparent)`; lens.style.maskImage = lens.style.webkitMaskImage = m; lens.style.opacity = 1; } else lens.style.opacity = 0;
    }
    requestAnimationFrame(tick);
  })(performance.now());
  lenis?.on('scroll', queue); addEventListener('scroll', queue, { passive: true });
  let width = innerWidth;
  addEventListener('resize', () => { queue(); if (innerWidth !== width) { width = innerWidth; $$('.lines').forEach(split); } });
  frame();
  // The door opens once the first picture and the typefaces have really arrived (or after 3.5 seconds).
  Promise.race([Promise.all([villa.decode(), document.fonts.ready, wait(500)]).catch(() => {}), wait(3500)]).then(() => root.classList.add('opened'));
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
