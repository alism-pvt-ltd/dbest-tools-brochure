// DBEST profile v3. Scroll is the only navigation: each chapter is a pinned stage and its progress p (0..1)
// drives text, real 3D objects, the project zooms and the folio.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const map = (v, a, b) => clamp((v - a) / (b - a));
const sm = v => v * v * (3 - 2 * v);

const secs = $$('.ch');
const depts = JSON.parse($('#depts').textContent);

let lenis = null;
if (!calm && window.Lenis) lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.4 });

$$('.scrub').forEach(el => {
  const words = el.textContent.trim().split(/\s+/);
  el.innerHTML = words.map(w => `<span class="wd">${w}</span>`).join(' ');
});

/* ---------- 3D ---------- */
let scene = null;
(async () => {
  try {
    const t = document.createElement('canvas');
    if (!(t.getContext('webgl2') || t.getContext('webgl'))) throw 0;
    const { createScene } = await import('./scene.js');
    scene = await createScene($('#gl'));
    document.documentElement.classList.add('gl-on');
    const idle = window.requestIdleCallback || (f => setTimeout(f, 1500));
    idle(() => scene.preload([...new Set(depts.map(d => d.m))].slice(0, 6)));
  } catch { document.documentElement.classList.add('gl-off'); }
})();

function stage(kind, p, phone) {
  const X = (d, m) => (phone ? m : d);
  switch (kind) {
    case 'cover': return { kit: { x: X(.46, .04), y: X(.04, .74), s: X(1.4, .46), knoll: 0, vis: 1, cols: 4 }, piece: { vis: 0 } };
    case 'knoll': return { kit: { x: X(-.5, 0), y: X(.05, .5), s: X(.64, .56), knoll: sm(map(p, 0, .4)), vis: 1 - map(p, .84, 1), cols: phone ? 2 : 4 }, piece: { vis: 0 } };
    case 'dept': {
      const i = Math.min(17, Math.floor(clamp(p * 1.04 - .01) * 18));
      return { kit: { vis: 0, knoll: 1 }, piece: { id: depts[i].m, x: X(.24, 0), y: X(-.02, .4), s: X(3.6, 1.9), ry: p * 18 - .5, vis: 1 } };
    }
    case 'deliver': return { kit: { vis: 0 }, piece: { id: 'hand_truck', x: X(-.4, 0), y: X(0, .52), s: X(3.4, 1.5), ry: -0.6 + p * 2.4, vis: 1 } };
    default: return { kit: { vis: 0 }, piece: { vis: 0 } };
  }
}

/* ---------- department panel ---------- */
const dN = $('#d-n'), dT = $('#d-t'), dI = $('#d-i'), dIdx = $$('.d-idx li'), dPanel = $('.dept');
let lastD = -1;
function showDept(i) {
  if (i === lastD) return; lastD = i;
  const d = depts[i];
  dN.textContent = d.n; dT.textContent = d.t;
  dI.innerHTML = d.items.slice(0, 5).map((x, k) => `<li style="--i:${k}">${x}</li>`).join('') +
    (d.items.length > 5 ? `<li class="more" style="--i:5">+ ${d.items.length - 5} more lines</li>` : '');
  dIdx.forEach((li, k) => li.classList.toggle('on', k === i));
  dPanel.classList.remove('flip'); void dPanel.offsetWidth; dPanel.classList.add('flip');
}

/* ---------- 06 how we deliver: six drawn scenes, each scrubbed by its own share of the scroll ---------- */
const DV = ['Brief & planning', 'Quotation & procurement', 'Quality control', 'Packing & labelling', 'Delivery & handover', 'Aftercare'];
const vgs = $$('.vg'), dvDots = $$('.dv-dots li'), dvN = $('#dv-n'), dvL = $('#dv-l'), dvK = $('.dv-k');
const cnts = $$('.vg .cnt');
let lastStep = -1;
function deliver(p) {
  const P = map(p, .03, .95) * 6, s = Math.min(5, Math.floor(P));
  vgs.forEach((v, i) => {
    const q = calm ? (i <= s ? 1 : 0) : clamp(P - i);
    v.style.setProperty('--q', q.toFixed(4));
    v.classList.toggle('on', i === s);
    dvDots[i].style.setProperty('--f', clamp(P - i).toFixed(3));
  });
  cnts.forEach(c => { c.textContent = Math.round(+c.dataset.max * clamp((P - 2) / .62)); });
  steps.forEach((li, i) => { li.classList.toggle('done', i < s); li.classList.toggle('now', i === s); });
  $('#steps').style.setProperty('--sp', (P / 6).toFixed(3));
  if (s !== lastStep) {
    lastStep = s; dvN.textContent = String(s + 1).padStart(2, '0'); dvL.textContent = DV[s];
    dvK.classList.remove('flip'); void dvK.offsetWidth; dvK.classList.add('flip');
  }
}

/* ---------- 07 sign-off: hundreds of square fragments fly in and lock into the DBEST mark ---------- */
const frag = (() => {
  const cv = $('#frag'), ctx = cv.getContext('2d'), img = new Image();
  let parts = [], W = 0, H = 0, dpr = 1, ready = false, built = '';
  img.src = 'brand/dbest.svg';
  img.onload = () => { ready = true; };
  function build() {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lw = Math.min(W * (W < 700 ? .86 : .72), 980), lh = lw * 632 / 2088;
    const cell = Math.max(4, Math.round(lw / (W < 700 ? 95 : 150)));
    const oc = document.createElement('canvas'); oc.width = Math.ceil(lw); oc.height = Math.ceil(lh);
    const o = oc.getContext('2d'); o.drawImage(img, 0, 0, lw, lh);
    const d = o.getImageData(0, 0, oc.width, oc.height).data;
    let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    parts = [];
    for (let y = 0; y < oc.height; y += cell) for (let x = 0; x < oc.width; x += cell) {
      const k = (Math.min(oc.height - 1, y + (cell >> 1)) * oc.width + Math.min(oc.width - 1, x + (cell >> 1))) * 4;
      if (d[k + 3] < 110) continue;
      const ang = rnd() * Math.PI * 2, rad = (.55 + rnd() * .8) * Math.max(W, H);
      parts.push({ tx: x, ty: y, sx: W / 2 + Math.cos(ang) * rad, sy: H / 2 + Math.sin(ang) * rad,
        r0: (rnd() - .5) * 7, s0: 1.4 + rnd() * 2.6, dl: (x / lw) * .32 + rnd() * .22, c: `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`, cell });
    }
    built = `${W}x${H}`;
  }
  function draw(p, r, sec) {
    if (!ready || r.bottom < 0 || r.top > innerHeight) return;
    if (built !== `${innerWidth}x${innerHeight}`) build();
    const P = calm ? 1 : map(p, .02, .6);
    sec.classList.toggle('done', P >= 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (P >= 1) return;
    // the fragments land exactly where the real logo sits, so the hand-off is seamless
    const ref = $('.sign-logo').getBoundingClientRect(), ox = ref.left, oy = ref.top;
    for (const q of parts) {
      const t = clamp((P - q.dl) / .46), e = 1 - Math.pow(1 - t, 3);
      if (t <= 0) continue;
      const x = q.sx + (ox + q.tx - q.sx) * e, y = q.sy + (oy + q.ty - q.sy) * e, sz = q.cell * (1 + (q.s0 - 1) * (1 - e)) - (t < 1 ? 1 : 0);
      ctx.globalAlpha = Math.min(1, t * 2.5);
      ctx.fillStyle = q.c;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.translate(x + q.cell / 2, y + q.cell / 2); ctx.rotate(q.r0 * (1 - e));
      ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  return { draw };
})();

/* ---------- per frame ---------- */
const foN = $('#fo-n'), foT = $('#fo-t'), foBar = $('#fo-bar');
const steps = $$('#steps li');
const counter = $('.ct');
let lastSec = null;

function tick() {
  const vh = innerHeight, phone = innerWidth < 700;
  let active = secs[0], activeP = 0, activeZ = 0;
  for (const sec of secs) {
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - vh));
    const isActive = r.top <= vh * 0.5 && r.bottom > vh * 0.5;
    if (isActive) { active = sec; activeP = p; }
    if (r.bottom < -vh * .5 || r.top > vh * 1.5) continue;
    sec.style.setProperty('--p', p.toFixed(4));
    for (const el of sec.querySelectorAll('[data-in]')) {
      const a = +el.dataset.in, b = el.dataset.out ? +el.dataset.out : 2;
      el.classList.toggle('on', p >= a && p < b && r.top < vh * 0.6);
    }
    for (const el of sec.querySelectorAll('[data-out]:not([data-in])')) el.classList.toggle('off', p >= +el.dataset.out);
    for (const el of sec.querySelectorAll('.scrub')) {
      const [a, b] = el.dataset.scrub.split(',').map(Number);
      const w = el.children, n = w.length, q = map(p, a, b) * n;
      for (let i = 0; i < n; i++) w[i].style.opacity = (0.16 + 0.84 * clamp(q - i)).toFixed(3);
    }
    const cl = sec.classList;
    if (cl.contains('ch-dept')) showDept(Math.min(17, Math.floor(clamp(p * 1.04 - .01) * 18)));
    if (cl.contains('pz')) {
      // the mass zoom: catalogue card -> full bleed, then the facts settle in
      const z = calm ? (p > .05 ? 1 : 0) : sm(map(p, .02, .42));
      sec.style.setProperty('--z', z.toFixed(4));
      cl.toggle('meta-on', p > .3); cl.toggle('side-on', p > .45);
      if (isActive) activeZ = z;
    }
    if (cl.contains('ch-work') && counter) counter.textContent = Math.round(+counter.dataset.to * sm(map(p, 0, .28)));
    if (cl.contains('ch-wall')) sec.style.setProperty('--w', sm(map(p, .02, .62)).toFixed(4));
    if (cl.contains('ch-brands')) cl.toggle('lit', p > .04);
    if (cl.contains('ch-del')) deliver(p);
    if (cl.contains('ch-sign')) frag.draw(p, r, sec);
  }
  if (active !== lastSec) { lastSec = active; foN.textContent = active.dataset.n; foT.textContent = active.dataset.t; }
  document.body.classList.toggle('dark', activeZ > .6);
  foBar.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - vh)).toFixed(4)})`;
  if (scene) { scene.set(stage(active.dataset.scene || 'none', activeP, phone)); scene.frame(); }
}

function raf(t) { lenis && lenis.raf(t); tick(); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit', hour12: true });
const tc = () => { clock.textContent = `It's ${fmt.format(new Date())} in Dubai.`; };
tc(); setInterval(tc, 30000);
