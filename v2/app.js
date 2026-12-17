// DBEST profile, version 2: a stage, not a scrolling page.
// Every chapter is a full-screen scene. A scroll, swipe, key or the story timer moves exactly one stop,
// and each move is a designed, timed transition: gentle start, steady middle, gentle landing.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
window.DBEST_PITCH = 0.36;   // a raised three-quarter view: every object reads by its shape
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const map = (v, a, b) => clamp((v - a) / (b - a));
const sm = v => v * v * (3 - 2 * v);

const secs = $$('.ch');
const depts = JSON.parse($('#depts').textContent);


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
    const { createScene } = await import('../scene.js');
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

/* ---------- per frame: each visible scene is drawn from its own progress p ---------- */
const foN = $('#fo-n'), foT = $('#fo-t'), foBar = $('#fo-bar');
const steps = $$('#steps li');
const counter = $('.ct');
const glEl = $('#gl');
const P = new Map(secs.map(s => [s, 0]));
let lastSec = null, leaving = null, last3D = { kind: 'cover', p: 0 };
const viewRect = () => ({ top: 0, bottom: innerHeight });
function tick() {
  const phone = innerWidth < 700 || (innerWidth < 1200 && innerWidth / innerHeight <= .8);
  const active = stops[cur] ? stops[cur].sec : secs[0];
  let activeZ = 0;
  for (const sec of secs) {
    if (sec !== active && sec !== leaving) continue;
    const p = P.get(sec);
    sec.style.setProperty('--p', p.toFixed(4));
    for (const el of sec.querySelectorAll('[data-in]')) {
      const a = +el.dataset.in, b = el.dataset.out ? +el.dataset.out : 2;
      el.classList.toggle('on', p >= a && p < b);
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
      const z = calm ? (p > .05 ? 1 : 0) : sm(map(p, .02, .42));
      sec.style.setProperty('--z', z.toFixed(4));
      cl.toggle('meta-on', p > .3); cl.toggle('side-on', p > .45);
      if (sec === active) activeZ = z;
    }
    if (cl.contains('ch-work') && counter) {
      if (p >= .28) counter.dataset.done = '1';
      counter.textContent = counter.dataset.done ? counter.dataset.to : Math.round(+counter.dataset.to * sm(map(p, 0, .28)));
    }
    if (cl.contains('ch-wall')) cl.toggle('lit', p > .02);
    if (cl.contains('ch-brands')) cl.toggle('lit', p > .04);
    if (cl.contains('ch-del')) deliver(dvCur + Math.min(1, dvT / PLAY) * .9999);
    if (cl.contains('ch-sign')) frag.draw(p, viewRect(), sec);
  }
  if (active !== lastSec) { lastSec = active; foN.textContent = active.dataset.n; foT.textContent = active.dataset.t; }
  document.body.classList.toggle('dark', activeZ > .6);
  foBar.style.transform = `scaleX(${(stops.length > 1 ? cur / (stops.length - 1) : 0).toFixed(4)})`;
  // 3D: only chapters that own a scene show the canvas; elsewhere it fades out holding its last pose
  const kind = active.dataset.scene || 'none';
  if (kind !== 'none') last3D = { kind, p: P.get(active) };
  document.documentElement.classList.toggle('gl-hide', kind === 'none');
  if (scene) { scene.set(stage(last3D.kind, last3D.p, phone)); scene.frame(); }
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

/* ---------- the stage engine ----------
   stops: every place the story rests. Moving between two stops is a timed tween of the scene's progress,
   eased with a trapezoid velocity profile (soft start, constant middle, soft landing), so nothing rushes. */
const nudge = $('#nudge');
let stops = [], cur = 0, anim = null, queued = 0, restAt = performance.now();
const HOLD = 320;
function buildStops() {
  const keep = stops[cur];
  stops = [];
  for (const sec of secs) {
    const b = sec.dataset.beats; if (b == null) continue;
    for (const p of b.split(',').map(Number)) stops.push({ sec, p });
  }
  if (keep) cur = Math.max(0, stops.findIndex(s => s.sec === keep.sec && s.p === keep.p));
}
const isHero = s => s && s.sec.classList.contains('ch-sign');
const isPz = s => s && s.sec.classList.contains('pz');
const PZSTEP = 2000;
const isFab = s => s && s.sec.classList.contains('ch-fab');
const isDept = s => s && s.sec.classList.contains('ch-dept');
const isDel = s => s && s.sec.classList.contains('ch-del');
const lenOf = sec => Math.max(0, (parseFloat(sec.style.getPropertyValue('--len')) || 100) - 100) / 100;
const trap = t => { const r = .3, v = 1 / (1 - r); return t < r ? v * t * t / (2 * r) : t > 1 - r ? 1 - v * (1 - t) * (1 - t) / (2 * r) : v * (t - r / 2); };
const durFor = (dp, sec) => Math.min(2400, Math.max(1050, 950 + Math.abs(dp) * lenOf(sec) * 900));
function show(sec) {
  for (const s of secs) if (s !== sec && s !== leaving) s.classList.remove('cur');
  sec.classList.add('cur');
}
function goTo(k) {
  k = Math.max(0, Math.min(stops.length - 1, k));
  if (k === cur || !stops.length) return;
  const a = stops[cur], b = stops[k], up = k < cur, now = performance.now();
  cur = k; story = 0; nudge && nudge.classList.remove('on');
  if (a.sec !== b.sec) {
    // scene change: the old scene fades back, the new one plays its own entrance
    leaving = a.sec; a.sec.classList.remove('cur'); a.sec.classList.add('out');
    clearTimeout(goTo.t); goTo.t = setTimeout(() => { secs.forEach(s => s.classList.remove('out')); leaving = null; }, 700);
    show(b.sec);
    if (isDept(b)) setDept(up ? 17 : 0);
    if (isDel(b)) { dvCur = up ? 5 : 0; dvT = up ? PLAY : 0; }
    const first = stops.findIndex(s => s.sec === b.sec) === k;
    const from = up || calm ? b.p : first ? 0 : b.p;
    P.set(b.sec, from);
    anim = from === b.p ? null : { sec: b.sec, from, to: b.p, t0: now, dur: durFor(b.p - from, b.sec) };
  } else {
    const from = P.get(b.sec);
    anim = calm ? null : { sec: b.sec, from, to: b.p, t0: now, dur: up ? 520 : durFor(b.p - from, b.sec) };
    if (calm) P.set(b.sec, b.p);
  }
  if (!anim) restAt = now;
}
function step(now) {
  if (!anim) return;
  const t = Math.min(1, (now - anim.t0) / anim.dur);
  P.set(anim.sec, anim.from + (anim.to - anim.from) * trap(t));
  if (t >= 1) { anim = null; restAt = now; }
}
const busy = () => !!anim || performance.now() - restAt < HOLD;
function go(d) {
  if (!stops.length) return;
  // the departments and the delivery steps turn inside their own stop; only past their last page does the story move on
  if (atDept() && (d > 0 ? dCur < 17 : dCur > 0)) { setDept(dCur + d); restAt = performance.now(); return; }
  if (atDel() && (d > 0 ? dvCur < 5 : dvCur > 0)) { dvCur += d; dvT = 0; story = 0; restAt = performance.now(); return; }
  goTo(cur + d);
}
function ask(d) { if (busy()) queued = d; else go(d); }

// the back cover is the one scene you can read freely: it scrolls inside itself
const backEl = $('.ch-back');
const inBack = () => stops[cur] && stops[cur].sec === backEl;
const backCanScroll = d => inBack() && (d > 0 ? backEl.scrollTop + backEl.clientHeight < backEl.scrollHeight - 2 : backEl.scrollTop > 2);

let lastWheel = 0, lastAbs = 0, gestStart = 0;
addEventListener('wheel', ev => {
  if (ev.ctrlKey) return;
  const d = Math.sign(ev.deltaY), a = Math.abs(ev.deltaY), now = performance.now();
  if (!d) return;
  if (backCanScroll(d)) { lastWheel = now; return; }
  ev.preventDefault();
  const fresh = now - lastWheel > 180 || (a > lastAbs * 2.2 && a > 24 && now - gestStart > 350);
  lastWheel = now; lastAbs = a;
  if (!fresh || a < 2) return;
  gestStart = now; ask(d);
}, { passive: false });
let ty = 0, tx = 0, tMoved = false, tBack = false;
addEventListener('touchstart', ev => { ty = ev.touches[0].clientY; tx = ev.touches[0].clientX; tMoved = false; tBack = inBack() && backEl.scrollTop > 2; }, { passive: true });
addEventListener('touchmove', ev => {
  const dy = ty - ev.touches[0].clientY;
  if (backCanScroll(Math.sign(dy) || 1) || tBack) return;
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
  if (k === 'Home' || k === 'End') { ev.preventDefault(); goTo(k === 'Home' ? 0 : stops.length - 1); return; }
  if (!d || backCanScroll(d)) return;
  ev.preventDefault(); if (!ev.repeat) ask(d);
});

// story timer: after STORY ms at a stop the profile moves on by itself; press and hold anywhere to pause it
const STORY = 2000, DSTEP = 2000, SIGNHOLD = 7800, edge = $('#edge');
function setDept(i) { dCur = Math.max(0, Math.min(17, i)); story = 0; if (lastD >= 0) showDept(dCur); }
const atDept = () => isDept(stops[cur]) && !anim;
// how we deliver: each of the six steps draws itself in full (PLAY ms), rests (REST ms), then the next begins
const PLAY = 2600, REST = 1700;
let dvCur = 0, dvT = 0;
const atDel = () => isDel(stops[cur]) && !anim;
dBar.forEach((el, k) => el.addEventListener('click', () => setDept(k)));
dIdx.forEach((el, k) => el.addEventListener('click', () => setDept(k)));
let story = 0, held = false, lastPace = performance.now();
addEventListener('pointerdown', () => { held = true; }, true);
addEventListener('pointerup', () => { held = false; }, true);
addEventListener('pointercancel', () => { held = false; }, true);
addEventListener('blur', () => { held = false; });
function pace(now) {
  const dt = Math.min(250, now - lastPace); lastPace = now;
  step(now);
  if (queued && !busy()) { const q = queued; queued = 0; go(q); }
  const s = stops[cur];
  const rest = s && !anim && !queued && !document.hidden && now - restAt > HOLD;
  // how we deliver plays each step in full on arrival, then waits for you
  if (rest && isDel(s)) { dvT = Math.min(PLAY, dvT + dt); }
  // the story timer runs only on the two repeating reels: the 18 departments and the featured projects
  const nx = stops[cur + 1];
  const pzAuto = isPz(s) && nx && isPz(nx);
  const live = rest && (isDept(s) && dCur < 17 || pzAuto);
  if (live && !held) story += dt;
  if (edge) {
    const t = !live ? 0 : isDept(s) ? (dCur + Math.min(1, story / DSTEP)) / 18 : Math.min(1, story / PZSTEP);
    edge.style.setProperty('--t', t.toFixed(4));
    edge.classList.toggle('held', held && live); edge.classList.toggle('gone', !live);
  }
  if (isDept(s) && dBar[dCur]) dBar[dCur].style.setProperty('--f', live ? Math.min(1, story / DSTEP).toFixed(3) : dCur < 17 ? 0 : 1);
  if (!live) return;
  if (isDept(s) && story >= DSTEP) { story = 0; setDept(dCur + 1); }
  else if (pzAuto && story >= PZSTEP) { story = 0; goTo(cur + 1); }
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
    if (calm || !sec.classList.contains('cur')) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    const sv = 0;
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

function layout() { fitAll(); buildStops(); measureBands(); rails.forEach(f => f.build && f.build(true)); }
addEventListener('resize', () => { clearTimeout(layout.t); layout.t = setTimeout(layout, 150); });
addEventListener('load', layout);
document.fonts && document.fonts.ready.then(layout);
layout();
show(stops[0] ? stops[0].sec : secs[0]);

function raf(t) { tick(); pace(performance.now()); wall(performance.now()); requestAnimationFrame(raf); }
requestAnimationFrame(raf);

const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: 'numeric', minute: '2-digit', hour12: true });
const tc = () => { clock.textContent = `It's ${fmt.format(new Date())} in Dubai.`; };
tc(); setInterval(tc, 30000);
