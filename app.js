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
// the guided scroll below owns all movement; no smoothing library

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
    const all = [...new Set(depts.map(d => d.m))];
    idle(() => scene.preload(all.slice(0, 6)));
    setTimeout(() => idle(() => scene.preload(all.slice(6))), 3500);
  } catch { document.documentElement.classList.add('gl-off'); }
})();

// one full turn per department; at each stop the object faces you at a three-quarter angle
const turn = p => -0.65 + Math.PI * 2 * ((clamp(p * 1.04 - .01)) * 18 - .5);
const band = { knoll: null, dept: null, cover: null };
function measureBands() {
  const B = (a, b) => { if (!a || !b) return null; const o = a.closest('.stick').getBoundingClientRect().top;
    const t = a.getBoundingClientRect().bottom - o, u = b.getBoundingClientRect().top - o, h = innerHeight / 2;
    return { y: (h - (t + u) / 2) / h, g: Math.max(0, u - t) / innerHeight }; };
  const kn = $('[data-scene="knoll"]');
  band.knoll = kn ? B(kn.querySelector('.scrub'), kn.querySelector('.stats')) : null;
  band.dept = B($('#d-t'), $('#d-i'));
  const cv = $('.ch-cover .cv'), cs = cv && cv.closest('.stick');
  if (cv) { const o = cs.getBoundingClientRect().top, t = 58, u = cv.getBoundingClientRect().top - o, h = innerHeight / 2;
    band.cover = { y: (h - (t + u) / 2) / h, g: Math.max(0, u - t) / innerHeight }; }
}
function stage(kind, p, phone) {
  const X = (d, m) => (phone ? m : d), W = Math.min(1, 1.75 / (innerWidth / innerHeight));
  if (phone && kind === 'cover' && band.cover) {
    const b = band.cover;
    return { kit: { x: 0, y: b.y + .03, s: Math.min(.8 * Math.min(1, innerWidth / innerHeight / .46), b.g * 1.35), knoll: 0, vis: 1, cols: 4 }, piece: { vis: 0 } };
  }
  if (phone && kind === 'knoll' && band.knoll) {
    const b = band.knoll;
    return { kit: { x: 0, y: b.y - .02, s: Math.min(.7, b.g * 1.55), knoll: sm(map(p, 0, .4)), vis: 1 - map(p, .84, 1), cols: 2 }, piece: { vis: 0 } };
  }
  if (phone && kind === 'dept' && band.dept) {
    const b = band.dept, i = dCur;
    return { kit: { vis: 0, knoll: 1 }, piece: { id: depts[i].m, x: 0, y: b.y - b.g * .22, s: Math.min(2.2, b.g * 3.3), ry: -0.65 + dCur * Math.PI * 2 + p * .8, vis: 1, center: true } };
  }
  switch (kind) {
    case 'cover': return { kit: { x: X(.46, .02), y: X(.1, .6), s: X(1.28, .54), knoll: 0, vis: 1, cols: 4 }, piece: { vis: 0 } };
    case 'knoll': return { kit: { x: X(-.5, 0), y: X(.05, .62), s: X(.64, .62), knoll: sm(map(p, 0, .4)), vis: 1 - map(p, .84, 1), cols: phone ? 2 : 4 }, piece: { vis: 0 } };
    case 'dept': {
      const i = dCur;
      return { kit: { vis: 0, knoll: 1 }, piece: { id: depts[i].m, x: X(.24, 0), y: X(-.02, .5), s: X(3.7 * W, 1.25), ry: -0.65 + dCur * Math.PI * 2 + p * .8, vis: 1, center: false } };
    }
    case 'deliver': return { kit: { vis: 0 }, piece: { id: 'hand_truck', x: X(-.4, 0), y: X(0, .52), s: X(3.4, 1.5), ry: -0.6 + p * 2.4, vis: 1, center: false } };
    default: return { kit: { vis: 0 }, piece: { vis: 0 } };
  }
}

/* ---------- department panel ---------- */
const dN = $('#d-n'), dT = $('#d-t'), dI = $('#d-i'), dIdx = $$('.d-idx li'), dPanel = $('.dept');
let lastD = -1, dCur = 0;
const dBar = $$('.d-bar i');
function showDept(i) {
  if (i === lastD) return; const back = i < lastD; lastD = i;
  const d = depts[i];
  dN.textContent = d.n; dT.textContent = d.t;
  dI.innerHTML = d.items.slice(0, 5).map((x, k) => `<li style="--i:${k}">${x}</li>`).join('') +
    (d.items.length > 5 ? `<li class="more" style="--i:5">+ ${d.items.length - 5} more lines</li>` : '');
  if (scene) scene.preload([depts[Math.min(17, i + 1)].m, depts[Math.min(17, i + 2)].m]);
  dIdx.forEach((li, k) => li.classList.toggle('on', k === i));
  dBar.forEach((el, k) => el.style.setProperty('--f', k < i ? 1 : 0));
  dPanel.classList.remove('flip', 'back'); void dPanel.offsetWidth; dPanel.classList.add('flip'); dPanel.classList.toggle('back', back);
  fitAll(); measureBands();
}

/* ---------- 06 how we deliver: six drawn scenes, each scrubbed by its own share of the scroll ---------- */
const DV = ['Brief & planning', 'Quotation & procurement', 'Quality control', 'Packing & labelling', 'Delivery & handover', 'Aftercare'];
const vgs = $$('.vg'), dvDots = $$('.dv-dots li'), dvN = $('#dv-n'), dvL = $('#dv-l'), dvK = $('.dv-k');
const cnts = $$('.vg .cnt');
let lastStep = -1;
function deliver(P) {
  P = Math.max(0, Math.min(6, P)); const s = Math.min(5, Math.floor(P));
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
    fitAll();
  }
}

/* ---------- 07 sign-off: hundreds of square fragments fly in and lock into the DBEST mark ---------- */
const frag = (() => {
  const cv = $('#frag'), ctx = cv.getContext('2d'), img = new Image();
  let parts = [], W = 0, H = 0, dpr = 1, ready = false, built = '', t0 = 0;
  const SIGN = 4800;   // the build plays in real time once the page arrives: slow, heavy, never rushed by the scroll
  img.src = 'brand/dbest.svg';
  img.onload = () => { ready = true; };
  function build(force) {
    dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lw = Math.min(W * (W < 700 || W / H <= .8 ? .86 : .72), 980), lh = lw * 632 / 2088;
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
        r0: (rnd() - .5) * 7, s0: 2.2 + rnd() * 3.4, dl: ((x / lw) * .32 + rnd() * .22) * .8, c: `rgb(${d[k]},${d[k + 1]},${d[k + 2]})`, cell });
    }
    built = `${W}x${H}`;
  }
  function draw(p, r, sec) {
    if (!ready || r.bottom < 0 || r.top > innerHeight) return;
    if (built !== `${innerWidth}x${innerHeight}`) build();
    const now = performance.now();
    if (p < .3) t0 = 0; else if (p >= .45 && !t0) t0 = now;
    const P = calm ? 1 : t0 ? (now - t0) / SIGN : 0;
    sec.classList.toggle('done', P >= 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    if (P >= 1) return;
    // the fragments land exactly where the real logo sits, so the hand-off is seamless
    const ref = $('.sign-logo').getBoundingClientRect(), ox = ref.left, oy = ref.top;
    // each fragment comes in from in front of the screen, large and blurred by its own speed, and slows hard into place
    const pos = (q, t) => { const e = 1 - Math.pow(1 - clamp(t), 4);
      return [q.sx + (ox + q.tx - q.sx) * e, q.sy + (oy + q.ty - q.sy) * e, q.cell * (1 + (q.s0 - 1) * (1 - e)), e]; };
    for (const q of parts) {
      const t = clamp((P - q.dl) / .55);
      if (t <= 0) continue;
      ctx.fillStyle = q.c;
      // motion trail: fading copies along the path while the piece is still travelling
      if (t < .85) for (let g = 3; g >= 1; g--) {
        const [gx, gy, gs, ge] = pos(q, t - g * .03); if (t - g * .03 <= 0) continue;
        ctx.globalAlpha = Math.min(1, t * 2) * .16 / g;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.translate(gx + q.cell / 2, gy + q.cell / 2); ctx.rotate(q.r0 * (1 - ge));
        ctx.fillRect(-gs / 2, -gs / 2, gs, gs);
      }
      const [x, y, sz0, e] = pos(q, t), sz = sz0 - (t < 1 ? 1 : 0);
      ctx.globalAlpha = Math.min(1, t * 2);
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

const glEl = $('#gl');
function tick() {
  const vh = innerHeight, phone = innerWidth < 700 || (innerWidth < 1200 && innerWidth / innerHeight <= .8);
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
    if (cl.contains('ch-dept')) showDept(dCur);
    if (cl.contains('pz')) {
      // the mass zoom: catalogue card -> full bleed, then the facts settle in
      const z = calm ? (p > .05 ? 1 : 0) : sm(map(p, .02, .42));
      sec.style.setProperty('--z', z.toFixed(4));
      cl.toggle('meta-on', p > .3); cl.toggle('side-on', p > .45);
      if (isActive) activeZ = z;
    }
    if (cl.contains('ch-work') && counter) {
      // counts up once, then holds: it never runs backwards as you leave
      if (p >= .28) counter.dataset.done = '1';
      counter.textContent = counter.dataset.done ? counter.dataset.to : Math.round(+counter.dataset.to * sm(map(p, 0, .28)));
    }
    if (cl.contains('ch-wall')) cl.toggle('lit', p > .02);
    if (cl.contains('ch-brands')) cl.toggle('lit', p > .04);
    if (cl.contains('ch-del')) deliver(dvCur + Math.min(1, dvT / PLAY) * .9999);
    if (cl.contains('ch-sign')) frag.draw(p, r, sec);
  }
  if (active !== lastSec) { lastSec = active; foN.textContent = active.dataset.n; foT.textContent = active.dataset.t; }
  document.body.classList.toggle('dark', activeZ > .6);
  foBar.style.transform = `scaleX(${clamp(scrollY / (document.documentElement.scrollHeight - vh)).toFixed(4)})`;
  let sSec = active, sP = activeP, lift = 0;
  if ((active.dataset.scene || 'none') === 'none') {
    lift = -vh * 1.2;   // no 3D chapter on screen: keep the layer parked above the fold
    for (const sec of secs) {
      if ((sec.dataset.scene || 'none') === 'none') continue;
      const r = sec.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) { sSec = sec; sP = r.top > 0 ? 0 : 1; lift = r.top > 0 ? r.top : Math.min(0, r.bottom - vh); break; }
    }
  }
  if (sSec === active && (active.dataset.scene || 'none') !== 'none') {
    // the 3D chapter is still the active one but already scrolling away: the model leaves with it
    const r = active.getBoundingClientRect(), nx = active.nextElementSibling;
    if (r.bottom < vh && nx && (nx.dataset.scene || 'none') === 'none') lift = r.bottom - vh;
  }
  if (glEl) glEl.style.transform = lift ? `translate3d(0,${lift.toFixed(1)}px,0)` : '';
  if (scene) { scene.set(stage(sSec.dataset.scene || 'none', sP, phone)); scene.frame(); }
}

/* ---------- fit: every text block shrinks to fit the screen it is on, never overflowing or overlapping ---------- */
const fits = $$('[data-fit]');
function fitAll() {
  const vh = innerHeight;
  for (const el of fits) {
    el.style.zoom = '';
    const mode = el.dataset.fit;
    let need, avail;
    if (mode === 'self') {
      const cs = getComputedStyle(el);
      avail = el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      need = 0;
      for (const k of el.children) {
        const c = getComputedStyle(k);
        if (c.position === 'absolute' || c.display === 'none') continue;
        need += k.offsetHeight + parseFloat(c.marginTop) + parseFloat(c.marginBottom);
      }
    } else if (mode === 'abs') {
      avail = vh - 72 - parseFloat(getComputedStyle(el).bottom || 0);
      need = el.offsetHeight;
    } else {
      const box = el.parentElement, cs = getComputedStyle(box);
      avail = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      need = el.offsetHeight;
    }
    const z = Math.max(.45, Math.min(1, (avail - 6) / Math.max(1, need)));
    if (z < .995) el.style.zoom = z.toFixed(3);
  }
}

/* ---------- pacing: each chapter has stop points; when you pause near one, the page settles onto it ---------- */
const nudge = $('#nudge');
let beats = [];
let deptBeat = -1, delBeat = -1;
const heroBeats = new Set();   // the one-time showpieces: how we deliver, and the logo assembling
function buildBeats() {
  heroBeats.clear();
  beats = [];
  for (const sec of secs) {
    const b = sec.dataset.beats; if (b == null) continue;
    const span = Math.max(0, sec.offsetHeight - innerHeight), top = sec.offsetTop;
    let ps;
    ps = b.split(',').map(Number);
    for (const p of ps) { const y = Math.round(top + p * span); beats.push(y); if (sec.matches('.ch-del,.ch-sign')) heroBeats.add(y); }
    if (sec.classList.contains('ch-dept')) deptBeat = Math.round(top + ps[0] * span);
    if (sec.classList.contains('ch-del')) delBeat = Math.round(top + ps[0] * span);
  }
  beats.sort((a, b) => a - b);
}
/* ---------- guided scroll: one gesture = one stop, whatever its size ----------
   A flick, a long trackpad swipe or a single notch all move the story exactly one stop.
   Between stops the page glides at a set pace, so every animation plays out in full. */
let queued = 0, gliding = false, restAt = performance.now(), cur = -1, lastWheel = 0, lastAbs = 0, gestStart = 0, freeAt = 0;
const D = document.documentElement;
const nearest = y => { let b = 0; for (let i = 1; i < beats.length; i++) if (Math.abs(beats[i] - y) < Math.abs(beats[b] - y)) b = i; return b; };
const ease = t => -(Math.cos(Math.PI * t) - 1) / 2;
function glide(to) {
  const y0 = scrollY, y1 = beats[to], dist = Math.abs(y1 - y0);
  if (beats[to] === deptBeat) setDept(to > cur ? 0 : 17);
  if (beats[to] === delBeat) { dvCur = to > cur ? 0 : 5; dvT = to > cur ? 0 : PLAY; }
  cur = to; nudge.classList.remove('on'); story = 0;
  if (dist < 2) { restAt = performance.now(); return; }
  if (calm) { scrollTo(0, y1); restAt = performance.now(); return; }
  // pace: long enough to read the motion, never a wait
  const up = y1 < y0;
  const hero = !up && heroBeats.has(y1);
  const dur = hero ? Math.min(3400, Math.max(2400, 2000 + dist / innerHeight * 500)) : up ? Math.min(750, Math.max(420, 380 + dist / innerHeight * 160)) : Math.min(1600, Math.max(900, 780 + dist / innerHeight * 320));
  const t0 = performance.now(); gliding = true;
  const step = now => {
    const t = Math.min(1, (now - t0) / dur);
    scrollTo(0, y0 + (y1 - y0) * ease(t));
    if (t < 1) requestAnimationFrame(step); else { gliding = false; restAt = performance.now() - (up ? 300 : 0); flush(); }
  };
  requestAnimationFrame(step);
}
// a scroll made mid-glide is never lost: it waits, then moves exactly one more stop
const HOLD = 320;
const busy = () => gliding || performance.now() - restAt < HOLD;
function flush() { if (!queued) return; const q = queued; queued = 0; setTimeout(() => go(q), HOLD); }
function ask(d) { if (busy()) queued = d; else go(d); }
const lastBeat = () => beats[beats.length - 1];
// inside the free zone (the back cover, past the last stop) the page scrolls normally
const free = d => scrollY > lastBeat() + 2 || (d > 0 && scrollY >= lastBeat() - 2 && D.scrollHeight - innerHeight > lastBeat() + 4);
function go(d) {
  if (!beats.length) return;
  // at the departments a scroll turns the page; only past 18 (or before 01) does it leave the section
  if (atDept() && Math.abs(beats[cur] - scrollY) < 4 && (d > 0 ? dCur < 17 : dCur > 0)) { setDept(dCur + d); restAt = performance.now(); return; }
  if (atDel() && Math.abs(beats[cur] - scrollY) < 4 && (d > 0 ? dvCur < 5 : dvCur > 0)) { dvCur += d; dvT = 0; story = 0; restAt = performance.now(); return; }
  if (cur < 0 || Math.abs(beats[cur] - scrollY) > 4 && !gliding) cur = nearest(scrollY);
  const to = Math.max(0, Math.min(beats.length - 1, cur + d));
  if (to !== cur) glide(to);
}
addEventListener('wheel', ev => {
  if (ev.ctrlKey) return;                       // pinch-zoom stays the browser's
  const d = Math.sign(ev.deltaY), a = Math.abs(ev.deltaY), now = performance.now();
  if (!d) return;
  if (free(d)) { lastWheel = now; return; }
  ev.preventDefault();
  // a new gesture starts after a pause, or when a trackpad swipe re-accelerates past its own momentum
  const fresh = now - lastWheel > 180 || (a > lastAbs * 2.2 && a > 24 && now - gestStart > 350);
  lastWheel = now; lastAbs = a;
  if (!fresh || a < 2) return;
  gestStart = now; ask(d);
}, { passive: false });
let ty = 0, tx = 0, tMoved = false;
addEventListener('touchstart', ev => { ty = ev.touches[0].clientY; tx = ev.touches[0].clientX; tMoved = false; }, { passive: true });
addEventListener('touchmove', ev => {
  const dy = ty - ev.touches[0].clientY;
  if (free(Math.sign(dy) || 1)) return;
  if (ev.cancelable) ev.preventDefault();
  tMoved = true;
}, { passive: false });
addEventListener('touchend', ev => {
  const t = ev.changedTouches[0], dy = ty - t.clientY, dx = tx - t.clientX;
  if (atDept() && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { setDept(dCur + Math.sign(dx)); return; }
  if (atDel() && Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) { go(Math.sign(dx)); return; }
  if (!tMoved || Math.abs(dy) < 24 || Math.abs(dy) < Math.abs(dx)) return;
  ask(Math.sign(dy));
}, { passive: true });
addEventListener('keydown', ev => {
  if (ev.target.closest && ev.target.closest('input,textarea,select,[contenteditable]')) return;
  const k = ev.key, d = (k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !ev.shiftKey)) ? 1
    : (k === 'ArrowUp' || k === 'PageUp' || (k === ' ' && ev.shiftKey)) ? -1 : 0;
  if ((k === 'ArrowRight' || k === 'ArrowLeft') && atDel()) { ev.preventDefault(); go(k === 'ArrowRight' ? 1 : -1); return; }
  if ((k === 'ArrowRight' || k === 'ArrowLeft') && atDept()) { ev.preventDefault(); setDept(dCur + (k === 'ArrowRight' ? 1 : -1)); return; }
  if (k === 'Home' || k === 'End') { ev.preventDefault(); glide(k === 'Home' ? 0 : beats.length - 1); return; }
  if (!d || free(d)) return;
  ev.preventDefault(); if (!ev.repeat) ask(d);
});
// anything that moves the page without a gesture (scrollbar drag, find-in-page, a link) settles on the nearest stop
let movedAt = 0, lastSY = scrollY;
// story timer: after STORY ms at a stop the profile moves on by itself; press and hold anywhere to pause it
const STORY = 2000, DSTEP = 2000, edge = $('#edge');
// the departments play as a reel: a page every DSTEP ms; swipe sideways, tap the bar or use the arrows to flip by hand
function setDept(i) { dCur = Math.max(0, Math.min(17, i)); story = 0; if (lastD >= 0) showDept(dCur); }
const atDept = () => cur >= 0 && beats[cur] === deptBeat && !gliding;
// how we deliver: each of the six steps draws itself in full (PLAY ms), rests (REST ms), then the next begins
const PLAY = 2600, REST = 1700;
let dvCur = 0, dvT = 0;
const atDel = () => cur >= 0 && beats[cur] === delBeat && !gliding;
dBar.forEach((el, k) => el.addEventListener('click', () => setDept(k)));
dIdx.forEach((el, k) => el.addEventListener('click', () => setDept(k)));
let story = 0, held = false, lastPace = performance.now();
addEventListener('pointerdown', () => { held = true; }, true);
addEventListener('pointerup', () => { held = false; }, true);
addEventListener('pointercancel', () => { held = false; }, true);
addEventListener('blur', () => { held = false; });
const secAt = y => secs.find(x => y >= x.offsetTop - 2 && y < x.offsetTop + x.offsetHeight);
function pace(now) {
  const dt = Math.min(250, now - lastPace); lastPace = now;
  if (queued && !busy()) { const q = queued; queued = 0; go(q); }
  const rest = cur >= 0 && !gliding && !queued && !document.hidden && now - restAt > HOLD;
  // how we deliver plays each step in full on arrival, then waits for you
  if (rest && beats[cur] === delBeat) dvT = Math.min(PLAY, dvT + dt);
  // the story timer runs only on the two repeating reels: the 18 departments and the featured projects
  const sc = rest ? secAt(beats[cur]) : null, nx = rest && cur < beats.length - 1 ? secAt(beats[cur + 1]) : null;
  const atD = rest && beats[cur] === deptBeat;
  const pzAuto = !!(sc && nx && sc.classList.contains('pz') && nx.classList.contains('pz'));
  const live = (atD && dCur < 17) || pzAuto;
  if (live && !held) story += dt;
  if (edge) {
    const t = !live ? 0 : atD ? (dCur + Math.min(1, story / DSTEP)) / 18 : Math.min(1, story / STORY);
    edge.style.setProperty('--t', t.toFixed(4));
    edge.classList.toggle('held', held && live); edge.classList.toggle('gone', !live);
  }
  if (atD && dBar[dCur]) dBar[dCur].style.setProperty('--f', live ? Math.min(1, story / DSTEP).toFixed(3) : dCur < 17 ? 0 : 1);
  if (live && atD && story >= DSTEP) { story = 0; setDept(dCur + 1); }
  else if (live && pzAuto && story >= STORY) { story = 0; go(1); }
  if (scrollY !== lastSY) { lastSY = scrollY; if (!gliding) { movedAt = now; cur = -1; nudge.classList.remove('on'); } }
  if (gliding || !beats.length) return;
  if (cur < 0 && now - movedAt > 260 && !free(1)) glide(nearest(scrollY));
}
/* ---------- brand wall: endless rows, tiles that keep changing shape ---------- */
const rail = sel => {
  const sec = $(sel); if (!sec) return () => {};
  const box = sec.querySelector('.mq'), isP = box.classList.contains('pq');
  const SH = ['s-sq', 's-round', 's-pill', 's-card', 's-wide'];
  const fits = t => t.classList.contains('pq-t') ? ['s-sq', 's-card', 's-wide', 's-wide']
    : t.classList.contains('pq-h') ? ['s-sq', 's-card']
    : t.classList.contains('mq-n') ? ['s-sq', 's-card']
    : t.classList.contains('mq-x') ? (t.textContent.length > 14 ? ['s-pill', 's-wide', 's-card'] : ['s-pill', 's-card', 's-wide', 's-sq'])
    : (+t.dataset.ar || 3) > 3.2 ? ['s-pill', 's-card', 's-wide'] : SH;
  const pick = (a, not) => { const b = a.filter(x => x !== not); return b[(Math.random() * b.length) | 0]; };
  // the source order: projects read market by market, brands stay mixed
  const src = [...box.querySelectorAll('.mq-r')].map(r => [...r.querySelector('.mq-u').children]);
  let tiles = [];
  if (isP) tiles = src.flat();
  else { const L = Math.max(...src.map(r => r.length)); for (let i = 0; i < L; i++) src.forEach(r => r[i] && tiles.push(r[i])); }
  tiles.forEach((t, i) => { t.dataset.i = i; const sh = pick(fits(t)); t.classList.add(sh); t.dataset.s = sh;
    if (!t.classList.contains('dk') && t.classList.contains('mq-b') && i % 3 === 0) t.classList.add('paper'); });
  let rows = [], key = '';
  // rows fill the whole stage: as many as the screen holds, each one endless
  function build(force) {
    const k = innerWidth + 'x' + innerHeight; if (!force && k === key) return; key = k;
    const phone = innerWidth < 700 || (innerWidth < 1200 && innerWidth / innerHeight <= .8);
    box.replaceChildren();
    const gap = parseFloat(getComputedStyle(box).rowGap) || 10, avail = box.clientHeight;
    const target = isP ? (phone ? 132 : 210) : (phone ? 82 : 112);
    const n = Math.max(isP ? 3 : 4, Math.min(isP ? 7 : 9, Math.round((avail + gap) / (target + gap))));
    const th = Math.max(46, Math.min(isP ? 260 : 140, (avail - gap * (n - 1)) / n));
    box.style.setProperty('--th', th.toFixed(1) + 'px');
    const b = Array.from({ length: n }, () => []);
    if (isP) { const per = Math.ceil(tiles.length / n); tiles.forEach((t, i) => b[Math.min(n - 1, Math.floor(i / per))].push(t)); }
    else tiles.forEach((t, i) => b[i % n].push(t));
    rows = b.filter(x => x.length).map((base, ri) => {
      const r = document.createElement('div'); r.className = 'mq-r'; r.style.setProperty('--rd', ri * 70 + 'ms');
      const ul = document.createElement('ul'); ul.className = 'mq-u'; base.forEach(t => ul.appendChild(t));
      r.appendChild(ul); box.appendChild(r);
      const copies = Math.max(2, Math.ceil(innerWidth * 2.4 / Math.max(1, ul.scrollWidth)));
      for (let c = 0; c < copies; c++) base.forEach(t => { const m = t.cloneNode(true); m.setAttribute('aria-hidden', 'true'); m.querySelectorAll('img').forEach(im => im.alt = ''); ul.appendChild(m); });
      return { ul, base, k: copies + 1, dir: ri % 2 ? 1 : -1, sp: 18 + (ri % 4) * 6, x: -Math.random() * 400 };
    });
  }
  build();
  let last = 0, morphAt = 0, lastY = scrollY;
  const run = now => {
    const rc = sec.getBoundingClientRect();
    if (calm || rc.bottom < 0 || rc.top > innerHeight) { last = now; lastY = scrollY; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const sv = scrollY - lastY; lastY = scrollY;
    for (const r of rows) {
      const w = r.ul.scrollWidth / r.k;
      // the rows drift on their own; your scroll pushes them along
      r.x += r.dir * (r.sp * dt + Math.abs(sv) * .3);
      if (r.x <= -w) r.x += w; if (r.x > 0) r.x -= w;
      r.ul.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0)`;
    }
    if (now > morphAt && rows.length) {
      morphAt = now + 700;
      const r = rows[(Math.random() * rows.length) | 0], t0 = r.base[(Math.random() * r.base.length) | 0];
      const ts = r.ul.querySelectorAll(`[data-i="${t0.dataset.i}"]`), sh = pick(fits(t0), t0.dataset.s);
      ts.forEach(t => { t.classList.remove(t.dataset.s); t.classList.add(sh); t.dataset.s = sh; });
    }
  };
  run.build = build;
  return run;
};
const rails = [rail('.ch-brands'), rail('.ch-wall')];
const wall = now => rails.forEach(f => f(now));

function layout() { fitAll(); buildBeats(); measureBands(); rails.forEach(f => f.build && f.build(true)); }
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 150); });
addEventListener('load', layout);
document.fonts && document.fonts.ready.then(layout);
layout();

function raf(t) { tick(); pace(performance.now()); wall(performance.now()); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit', hour12: true });
const tc = () => { clock.textContent = `It's ${fmt.format(new Date())} in Dubai.`; };
tc(); setInterval(tc, 30000);
