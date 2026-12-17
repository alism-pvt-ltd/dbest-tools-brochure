// The protagonist: a LOTO safety padlock wearing the DBEST label and the real LOTO tag,
// plus the DBEST diamond (built from the logo's own geometry) and an 18-floor hotel tower.
// app.js hands us a target state every frame; we ease toward it so motion settles, never snaps.
import * as THREE from 'three';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const RED = 0xd8141b, INK = 0x15171b;

function svgTexture(url, w, renderer) {
  return new Promise(res => {
    const img = new Image();
    img.onload = () => {
      const h = Math.round(w * img.naturalHeight / img.naturalWidth) || w / 2;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      c.getContext('2d').drawImage(img, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      res({ t, aspect: w / h });
    };
    img.onerror = () => res(null);
    img.src = url;
  });
}

export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 0.92;
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.75;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0, 12);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.25));

  // ---------- materials ----------
  const redPlastic = new THREE.MeshPhysicalMaterial({ color: RED, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 1, roughness: 0.18 });
  const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xf7f6f2, roughness: 0.42, clearcoat: 0.4 });
  const inkMat = new THREE.MeshStandardMaterial({ color: INK, roughness: 0.5, metalness: 0.2 });

  // ---------- the padlock ----------
  const lock = new THREE.Group(); scene.add(lock);
  const inner = new THREE.Group(); lock.add(inner); inner.position.y = -0.35;
  const body = new THREE.Mesh(new RoundedBoxGeometry(1.5, 1.3, 0.66, 5, 0.17), redPlastic); inner.add(body);
  const label = new THREE.Mesh(new RoundedBoxGeometry(1.16, 0.44, 0.03, 3, 0.012), whiteMat);
  label.position.set(0, 0.17, 0.33); inner.add(label);
  const keyhole = new THREE.Group(); keyhole.position.set(0, -0.36, 0.333);
  const kh1 = new THREE.Mesh(new THREE.CircleGeometry(0.07, 24), inkMat); keyhole.add(kh1);
  const kh2 = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.14), inkMat); kh2.position.y = -0.08; keyhole.add(kh2);
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.13, 32), steel); keyhole.add(ring);
  inner.add(keyhole);
  // shackle pivots about its left leg
  const R = 0.44, r = 0.095, legLen = 0.85;
  const shackle = new THREE.Group(); shackle.position.set(-R, 0, 0); inner.add(shackle);
  const sh = new THREE.Group(); sh.position.x = R; shackle.add(sh);
  const legGeo = new THREE.CylinderGeometry(r, r, legLen, 24);
  const legL = new THREE.Mesh(legGeo, steel); legL.position.set(-R, 0.35 + legLen / 2, 0); sh.add(legL);
  const legR = new THREE.Mesh(legGeo, steel); legR.position.set(R, 0.35 + legLen / 2, 0); sh.add(legR);
  const arc = new THREE.Mesh(new THREE.TorusGeometry(R, r, 20, 48, Math.PI), steel); arc.position.y = 0.35 + legLen; sh.add(arc);
  // tag hangs from the arc on a small ring
  const tagPivot = new THREE.Group(); tagPivot.position.set(R * Math.cos(Math.PI / 5), 0.35 + legLen + R * Math.sin(Math.PI / 5), 0.16); sh.add(tagPivot);
  const tagRing = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.02, 10, 28), steel); tagRing.rotation.y = Math.PI / 2; tagPivot.add(tagRing);
  const tag = new THREE.Group(); tagPivot.add(tag);

  // ---------- the DBEST diamond, from the logo's own construction ----------
  const dia = new THREE.Group(); scene.add(dia);
  const P = (u, v) => new THREE.Vector2(u, -v);
  const pieces = [
    [[-1, 0], [-.5, -.5], [-.5, .5], 'r'], [[0, -1], [0, 0], [-.5, -.5], 'r'], [[-.5, .5], [0, 0], [0, 1], 'r'],
    [[0, 0], [.5, -.5], [1, 0], [.5, .5], 'r'], [[-.5, -.5], [0, 0], [-.5, .5], 'w'],
    [[0, -1], [.5, -.5], [0, 0], 'w'], [[0, 0], [.5, .5], [0, 1], 'w']];
  const diaPieces = [];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const pc of pieces) {
    const kind = pc.pop();
    const shape = new THREE.Shape(pc.map(([u, v]) => P(u, v)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.012, bevelSegments: 2 });
    g.translate(0, 0, -0.11);
    const m = new THREE.Mesh(g, kind === 'r' ? redPlastic : whiteMat);
    const c = pc.reduce((a, [u, v]) => [a[0] + u / pc.length, a[1] - v / pc.length], [0, 0]);
    m.userData.from = new THREE.Vector3(c[0] * 4 + (rnd() - .5) * 3, c[1] * 4 + (rnd() - .5) * 3, (rnd() - .3) * 5);
    m.userData.rot = new THREE.Euler((rnd() - .5) * 4, (rnd() - .5) * 4, (rnd() - .5) * 3);
    dia.add(m); diaPieces.push(m);
  }
  const back = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape([P(0, -1.06), P(1.06, 0), P(0, 1.06), P(-1.06, 0)]), { depth: 0.12, bevelEnabled: false }), inkMat);
  back.position.z = -0.16; dia.add(back);
  // the dark seams of the mark
  const seamMat = inkMat;
  const seam1 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 2, 0.25), seamMat); dia.add(seam1);
  const seam2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.25), seamMat); seam2.position.x = -0.5; dia.add(seam2);

  // ---------- the hotel tower: 18 floors ----------
  const tower = new THREE.Group(); scene.add(tower);
  const towerInner = new THREE.Group(); tower.add(towerInner);
  const FH = 0.42, slabs = [], glass = [];
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x9fb3c2, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.38, clearcoat: 1 });
  const glassGeo = new THREE.BoxGeometry(2.2, FH - 0.16, 1.4);
  const core = new THREE.Mesh(new RoundedBoxGeometry(0.7, 18 * FH + 0.4, 0.7, 2, 0.06), inkMat);
  core.position.y = 8.5 * FH; core.scale.set(1, 1, 1); towerInner.add(core);
  const slabGeo = new RoundedBoxGeometry(2.4, 0.14, 1.6, 3, 0.04);
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(slabGeo, new THREE.MeshPhysicalMaterial({ color: 0xf4f2ee, roughness: 0.5, clearcoat: 0.3 }));
    m.position.y = i * FH; towerInner.add(m); slabs.push(m);
    const gm = new THREE.Mesh(glassGeo, glassMat); gm.position.y = i * FH + FH / 2; towerInner.add(gm); glass.push(gm);
  }
  const white = new THREE.Color(0xf4f2ee), red = new THREE.Color(RED);

  // textures (real logos)
  const [loto, dbest] = await Promise.all([svgTexture('brand/loto.svg', 1024, renderer), svgTexture('brand/dbest.svg', 1024, renderer)]);
  if (loto) {
    const w = 1.25, h = w / loto.aspect;
    const mat = new THREE.MeshStandardMaterial({ map: loto.t, transparent: true, roughness: 0.55, side: THREE.FrontSide });
    const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const backS = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); backS.rotation.y = Math.PI; backS.position.z = -0.004;
    // the logo's hole sits ~6% in from its left edge: hang it from there, long side down
    const holder = new THREE.Group(); holder.add(front, backS);
    front.position.x = backS.position.x = w / 2 - w * 0.055;
    holder.rotation.z = -Math.PI / 2;
    tag.add(holder);
  }
  if (dbest) {
    const w = 1.02, h = w / dbest.aspect;
    const d = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: dbest.t, transparent: true, roughness: 0.5 }));
    d.position.set(0, 0.17, 0.347); inner.add(d);
  }

  // ---------- state, easing, interaction ----------
  const cur = {
    lock: { x: .35, y: 0, s: 1, ry: -0.5, rx: 0.08, unlock: 0, vis: 1 },
    dia: { x: .4, y: 0, s: 0, a: 0, ry: 0 },
    tower: { x: .4, y: 0, s: 0, f: 0 },
  };
  let target = JSON.parse(JSON.stringify(cur));
  let spin = 0, spinV = 0, tilt = { x: 0, y: 0 }, tiltT = { x: 0, y: 0 };
  let swing = 0, swingV = 0, lastRy = 0, click = 0;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // drag (mouse) or sideways swipe (touch) turns the lock; vertical touch still scrolls
  let dragging = false, lx = 0;
  canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; });
  addEventListener('pointerup', () => { dragging = false; });
  addEventListener('pointermove', e => {
    tiltT.x = (e.clientY / innerHeight - .5) * 0.3; tiltT.y = (e.clientX / innerWidth - .5) * 0.5;
    if (dragging) { const dx = e.clientX - lx; lx = e.clientX; spinV += dx * 0.0035; }
  }, { passive: true });

  let W = 1, H = 1, vw = 1, vh = 1;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    vh = 2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)); vw = vh * camera.aspect;
  }
  addEventListener('resize', resize); resize();

  const ease = (a, b, k) => a + (b - a) * k;
  function step(o, t, k) { for (const key in t) o[key] = ease(o[key], t[key], k); }
  const clock = new THREE.Clock();
  let unlockPrev = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), k = 1 - Math.exp(-dt * 5.5), t = clock.elapsedTime;
    step(cur.lock, target.lock, k); step(cur.dia, target.dia, k); step(cur.tower, target.tower, 1 - Math.exp(-dt * 7));
    tilt.x = ease(tilt.x, tiltT.x, k * 0.6); tilt.y = ease(tilt.y, tiltT.y, k * 0.6);
    spinV *= Math.pow(0.04, dt); spin += spinV;
    if (!dragging && !calm) spin = ease(spin, Math.round(spin / (Math.PI * 2)) * Math.PI * 2, dt * 0.6);
    // phone: objects sit higher and a little smaller so text can live below
    const phone = W < 700, sc = phone ? 0.78 : 1;

    // lock
    const L = cur.lock;
    lock.visible = L.s > 0.01;
    lock.position.set(L.x * vw / 2, L.y * vh / 2 + (calm ? 0 : Math.sin(t * 1.1) * 0.05), 0);
    const ls = L.s * sc * (1 + click * 0.06); lock.scale.setScalar(Math.max(ls, 0.0001));
    const ry = L.ry + spin + tilt.y + (calm ? 0 : Math.sin(t * 0.5) * 0.12);
    lock.rotation.set(L.rx + tilt.x, ry, 0);
    shackle.position.y = L.unlock * 0.42; shackle.rotation.y = -L.unlock * 2.2;
    if (unlockPrev > 0.15 && L.unlock < 0.02) click = 1; unlockPrev = L.unlock; click *= Math.pow(0.02, dt);
    // tag swings like a pendulum, driven by how fast the lock turns
    const drive = (ry - lastRy) / Math.max(dt, 1e-3); lastRy = ry;
    swingV += (-swing * 18 - swingV * 2.2 + drive * 0.9) * dt; swing += swingV * dt;
    tag.rotation.set(0, swing * 0.8, Math.max(-0.5, Math.min(0.5, swing * 0.35)) + 0.62);

    // diamond assembles as a goes 0 -> 1
    const D = cur.dia;
    dia.visible = D.s > 0.01;
    dia.position.set(D.x * vw / 2, D.y * vh / 2, 0); dia.scale.setScalar(Math.max(D.s * sc * 1.35, 0.0001));
    dia.rotation.set(tilt.x * 0.6, D.ry + tilt.y + spin * 0.5, 0);
    const a = 1 - Math.pow(1 - Math.min(1, Math.max(0, D.a)), 3);
    for (const m of diaPieces) {
      m.position.copy(m.userData.from).multiplyScalar(1 - a);
      m.rotation.set(m.userData.rot.x * (1 - a), m.userData.rot.y * (1 - a), m.userData.rot.z * (1 - a));
    }
    back.visible = seam1.visible = seam2.visible = a > 0.98;

    // tower: the active floor slides out and turns red; the building rides so it stays in frame
    const T = cur.tower;
    tower.visible = T.s > 0.01;
    tower.position.set(T.x * vw / 2, T.y * vh / 2, 0); tower.scale.setScalar(Math.max(T.s * sc, 0.0001));
    tower.rotation.set(0.32 + tilt.x * 0.5, -0.62 + tilt.y + spin * 0.3, 0);
    towerInner.position.y = -T.f * FH;
    slabs.forEach((m, i) => {
      const d = Math.max(0, 1 - Math.abs(i - T.f));
      m.position.x = d * 0.9; m.position.z = d * 0.25;
      glass[i].position.x = m.position.x; glass[i].position.z = m.position.z;
      m.material.color.copy(white).lerp(red, d);
    });

    renderer.render(scene, camera);
  }

  return {
    set(s) { for (const k in s) Object.assign(target[k], s[k]); },
    frame, resize,
  };
}
