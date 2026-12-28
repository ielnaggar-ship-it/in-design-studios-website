{
const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = t => t * t * (3 - 2 * t);

/* ---------- Hero: drawing, then the bare room, then the finished room ----------
   The drawing is traced from the project image itself, so the two line up exactly. */
const STEPS = [['Design', 0], ['Build', .5], ['Keys', .92]];
const sketch = $('.sketch');
const start = () => {
  const hero = $('.hero'), room = $('.room'), model = $('.model'), full = $('.full'), head = $('h1'), bar = $('.steps'), where = $('.where');
  let raf = 0;
  document.documentElement.classList.add('live');
  bar.innerHTML = STEPS.map(([n]) => `<button type="button">${n}</button>`).join('');
  const tabs = $$('button', bar), span = () => hero.offsetHeight - innerHeight;
  tabs.forEach((b, i) => b.onclick = () => scrollTo({ top: hero.offsetTop + STEPS[i][1] * span(), behavior: 'smooth' }));
  const frame = () => {
    raf = 0;
    const p = clamp((scrollY - hero.offsetTop) / span()), rise = ease(clamp((p - .05) / .23));
    const soft = Math.min(1, (1 - rise) * 4);
    // The drawing starts below the headline and moves up to fill the screen.
    room.style.transform = `translateY(${(1 - rise) * Math.max(0, head.offsetHeight - innerHeight * .15)}px)`;
    room.style.maskImage = room.style.webkitMaskImage = rise < 1 ? `linear-gradient(transparent ${soft * 5}%, #000 ${soft * 24}%)` : 'none';
    head.style.opacity = 1 - clamp((p - .02) / .08); head.style.visibility = p > .1 ? 'hidden' : '';
    const bare = ease(clamp((p - .3) / .16)), done = ease(clamp((p - .62) / .2));
    model.style.opacity = bare; full.style.opacity = done; sketch.style.opacity = 1 - done;
    where.style.opacity = bare;
    let at = 0; STEPS.forEach(([, s], i) => { if (p >= s - .12) at = i; });
    tabs.forEach((b, i) => { b.classList.toggle('on', i <= at); b.classList.toggle('at', i === at); b.setAttribute('aria-pressed', i === at); });
  };
  const queue = () => raf ||= requestAnimationFrame(frame);
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
  document.fonts?.ready.then(queue); frame();
  if (location.hash) $(location.hash)?.scrollIntoView({ behavior: 'instant' }); // the hero just got taller
};
// If the drawing cannot load, or motion is unwelcome, the finished room simply stays.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) sketch.decode().then(start, () => {});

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
