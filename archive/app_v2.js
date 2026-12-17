// The profile turns its own pages: each chapter is a pinned stage, scroll is the timeline.
// No navigation to click. Progress p (0..1) of each chapter drives text, 3D and the folio.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const map = (v, a, b) => clamp((v - a) / (b - a));
const sm = v => v * v * (3 - 2 * v);

const chapters = $$('.ch');
const names = JSON.parse($('#chapters').textContent);
const floors = JSON.parse($('#floors').textContent);

/* ---------- smooth, inertial scroll (off for reduced motion) ---------- */
let lenis = null;
if (!calm && window.Lenis) lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });

/* ---------- scrub text: words fill from grey to ink as you read ---------- */
$$('.scrub').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="wd">${w}</span>`).join(' ');
  el.setAttribute('aria-label', words.join(' '));
});

/* ---------- horizontal project strip: section length follows the track ---------- */
const strip = $('.ch-strip'), track = $('#track');
function sizeStrip() {
  const over = Math.max(0, track.scrollWidth - innerWidth + 48);
  strip.style.setProperty('--len', `${over + innerHeight * 1.15}px`);
}

/* ---------- 3D ---------- */
let scene = null;
const canvas = $('#gl');
(async () => {
  try {
    const t = document.createElement('canvas');
    if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw 0;
    const { createScene } = await import('./scene.js');
    scene = await createScene(canvas);
    document.documentElement.classList.add('gl-on');
  } catch { document.documentElement.classList.add('gl-off'); }
})();

/* ---------- the choreography: chapter progress -> scene targets ---------- */
function choreograph(c, p, phone) {
  // x, y in fractions of half the viewport; phones stack object above text
  const X = (d, m) => (phone ? m : d);
  switch (c) {
    case 0: return { lock: { x: X(.42, 0), y: X(.02, .36), s: X(1.25, 1.05) - p * .1, ry: -0.55 + p * 1.2, rx: .1, unlock: 0 },
                     dia: { s: 0, a: 0 }, tower: { s: 0 } };
    case 1: return { lock: { x: X(-.45, 0), y: X(0, .62), s: X(1.15, .62), ry: 0.6 + p * 0.9, rx: .05, unlock: sm(map(p, .05, .45)) },
                     dia: { s: 0, a: 0, x: X(.45, 0), y: X(0, .4) }, tower: { s: 0 } };
    case 2: {
      const lotoHalf = p > .5;
      return { lock: { x: X(.42, .28), y: X(lotoHalf ? 0 : -1.6, lotoHalf ? .62 : 1.6), s: lotoHalf ? X(1.1, .55) : 0, ry: -0.4 + p, unlock: 0 },
               dia: { x: X(.42, 0), y: X(lotoHalf ? 1.6 : 0, lotoHalf ? 1.6 : .62), s: lotoHalf ? 0 : X(1, .55), a: map(p, 0, .32), ry: -0.25 + p * 0.6 },
               tower: { s: 0 } };
    }
    case 3: return { lock: { s: 0, y: -1.5 }, dia: { s: 0 },
                     tower: { x: X(.3, 0), y: X(-.02, .6), s: X(.62, .4), f: clamp(p * 1.06 - .02, 0, 1) * 17 } };
    case 4: return { lock: { x: X(-.44, 0), y: X(0, .64), s: X(1.2, .6), ry: -0.3 + p * 2.4, rx: .12, unlock: p > .2 && p < .9 ? 1 : 0 },
                     dia: { s: 0 }, tower: { s: 0, f: 17 } };
    case 5: return { lock: { s: 0, y: -2.2 }, dia: { s: 0 }, tower: { s: 0 } };
    case 6: return { lock: { s: 0 }, dia: { s: 0 }, tower: { s: 0 } };
    case 7: return { lock: { x: X(-.44, 0), y: X(0, .6), s: X(1.15, .5), ry: 0.3 + p * 1.1, rx: .06, unlock: p < .62 ? 1 : 0 },
                     dia: { s: 0 }, tower: { s: 0 } };
    case 8: return { lock: { x: X(.62, .55), y: X(.45, .72), s: X(.55, .35), ry: 0.8, unlock: 0 }, dia: { s: 0 }, tower: { s: 0 } };
  }
}

/* ---------- per-frame: progress, reveals, folio, 3D ---------- */
const foN = $('#fo-n'), foT = $('#fo-t'), foBar = $('#fo-bar');
const flN = $('#fl-n'), flT = $('#fl-t'), flI = $('#fl-i'), flIdx = $$('.fl-idx li');
const steps = $$('#steps li');
let lastFloor = -1, lastCh = -1;

function showFloor(i) {
  if (i === lastFloor) return; lastFloor = i;
  const f = floors[i];
  flN.textContent = f.n; flT.textContent = f.t;
  const show = f.items.slice(0, 6);
  flI.innerHTML = show.map((x, k) => `<li style="--i:${k}">${x}</li>`).join('') +
    (f.items.length > 6 ? `<li class="more" style="--i:6">+ ${f.items.length - 6} more lines</li>` : '');
  flIdx.forEach((li, k) => li.classList.toggle('on', k === i));
  const fl = $('.floor'); fl.classList.remove('flip'); void fl.offsetWidth; fl.classList.add('flip');
}

function tick() {
  const vh = innerHeight, phone = innerWidth < 700;
  let active = 0, activeP = 0;
  for (const sec of chapters) {
    const r = sec.getBoundingClientRect();
    const len = Math.max(1, r.height - vh);
    const p = clamp(-r.top / len);
    const c = +sec.dataset.ch;
    if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) { active = c; activeP = p; }
    if (r.bottom < -vh || r.top > vh * 2) continue;
    sec.style.setProperty('--p', p.toFixed(4));
    for (const el of sec.querySelectorAll('[data-in]')) {
      const a = +el.dataset.in, b = el.dataset.out ? +el.dataset.out : 2;
      el.classList.toggle('on', p >= a && p < b && r.top < vh * 0.6);
    }
    for (const el of sec.querySelectorAll('[data-out]:not([data-in])')) el.classList.toggle('off', p >= +el.dataset.out);
    for (const el of sec.querySelectorAll('.scrub')) {
      const [a, b] = el.dataset.scrub.split(',').map(Number);
      const words = el.children, n = words.length, q = map(p, a, b) * n;
      for (let i = 0; i < n; i++) words[i].style.opacity = (0.16 + 0.84 * clamp(q - i)).toFixed(3);
    }
    if (c === 3) showFloor(Math.round(clamp(p * 1.06 - .02, 0, 1) * 17));
    if (c === 5) track.style.transform = `translate3d(${-p * Math.max(0, track.scrollWidth - innerWidth + 48)}px,0,0)`;
    if (c === 6) $$('.mq-in', sec).forEach((m, i) => {
      const dir = i === 1 ? 1 : -1, w = m.scrollWidth / 2;
      m.style.transform = `translate3d(${(dir < 0 ? -p * w * .55 : -w * .55 + p * w * .55)}px,0,0)`;
    });
    if (c === 7) {
      const s = Math.min(5, Math.floor(map(p, .08, .8) * 6));
      steps.forEach((li, i) => { li.classList.toggle('done', i < s); li.classList.toggle('now', i === s && p > .06); });
      sec.querySelector('.steps').style.setProperty('--sp', map(p, .08, .8).toFixed(3));
    }
  }
  if (active !== lastCh) {
    lastCh = active;
    foN.textContent = String(active).padStart(2, '0'); foT.textContent = names[active];
    document.body.dataset.ch = active;
  }
  const doc = document.documentElement;
  foBar.style.transform = `scaleX(${clamp(scrollY / (doc.scrollHeight - vh)).toFixed(4)})`;
  if (scene) { scene.set(choreograph(active, activeP, phone)); scene.frame(); }
}

function raf(t) { lenis && lenis.raf(t); tick(); requestAnimationFrame(raf); }
addEventListener('resize', sizeStrip);
addEventListener('load', sizeStrip);
sizeStrip();
requestAnimationFrame(raf);

/* ---------- Dubai time on the back cover ---------- */
const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit', hour12: true });
const tc = () => { clock.textContent = `It's ${fmt.format(new Date())} in Dubai.`; };
tc(); setInterval(tc, 30000);
