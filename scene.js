// DBEST profile v3: real, photoscanned tools (Poly Haven, CC0) under studio light.
// Two actors: the "kit" (eight hand tools that float, then land in a knolled flat-lay: one roof)
// and the "piece" (one real model per hotel department, swapped as the reader scrolls).
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { MeshoptDecoder } from './vendor/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from './vendor/RoomEnvironment.js';

const KIT = ['Drill_01', 'adjustable_wrench', 'cross_pein_hammer', 'measuring_tape_01', 'screwdriver', 'pliers', 'ratchet_wrench', 'retro_multimeter'];

export async function createScene(canvas) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environmentIntensity = 0.85;

  // studio: one warm key with a soft contact shadow, a cool rim. Not a stock HDRI look.
  const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
  key.position.set(-4, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0xe8f0ff, 1.1); rim.position.set(5, 3, -6);
  scene.add(key, key.target, rim);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.14 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
  const D = 11;
  let hw = 1, hh = 1;

  /* ---------- loading: every scan normalised to a 1-unit box, centred ---------- */
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  function template(id) {
    if (!cache.has(id)) cache.set(id, loader.loadAsync(`models/${id}.glb`).then(g => {
      const root = g.scene;
      root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
      const s = 1 / Math.max(size.x, size.y, size.z);
      root.position.set(-c.x, -c.y, -c.z);
      const inner = new THREE.Group(); inner.add(root); inner.scale.setScalar(s);
      const dims = size.clone().multiplyScalar(s);
      // flat-lay pose: thinnest axis up, longest axis along x (how a tool lies on a bench)
      const e = new THREE.Euler();
      let h = dims.y, lx = dims.x, lz = dims.z;
      if (dims.x <= dims.y && dims.x <= dims.z) { e.set(0, 0, Math.PI / 2); h = dims.x; lx = dims.y; lz = dims.z; }
      else if (dims.z <= dims.y && dims.z <= dims.x) { e.set(-Math.PI / 2, 0, 0); h = dims.z; lx = dims.x; lz = dims.y; }
      const q = new THREE.Quaternion().setFromEuler(e);
      if (lz > lx) { q.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0))); [lx, lz] = [lz, lx]; }
      return { inner, dims, flatQ: q, flatH: h, flatL: lx };
    }));
    return cache.get(id);
  }
  async function instance(id) {
    const t = await template(id);
    const pose = new THREE.Group(); pose.add(t.inner.clone(true));
    const holder = new THREE.Group(); holder.add(pose);
    holder.userData = { ...t, pose };
    return holder;
  }

  /* ---------- the kit ---------- */
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
  const FLOAT = [[-0.95, 0.75, 0.3], [0.7, 0.95, -0.4], [1.3, -0.05, 0.25], [-1.35, -0.25, -0.3], [0.15, -0.75, 0.6], [-0.15, 0.2, -0.9], [1.0, -1.05, -0.5], [-0.8, -1.15, 0.7]];
  const kit = new THREE.Group(); scene.add(kit);
  const tools = KIT.map((id, i) => ({ id, i, obj: null,
    spin: new THREE.Vector3(rnd() - .5, rnd() - .5, rnd() - .5).multiplyScalar(0.5),
    rot0: new THREE.Euler(rnd() * 6.28, rnd() * 6.28, rnd() * 6.28), phase: rnd() * 6.28 }));
  tools.forEach(async t => { try { t.obj = await instance(t.id); kit.add(t.obj); } catch {} });

  /* ---------- the piece: one department at a time ---------- */
  const pieces = []; let pieceId = null;
  async function swapPiece(id) {
    if (id === pieceId) return; pieceId = id;
    for (const p of pieces) p.leaving = true;
    if (!id) return;
    let obj; try { obj = await instance(id); } catch { return; }
    if (pieceId !== id) return;
    obj.scale.setScalar(0.0001); scene.add(obj);
    pieces.push({ id, obj, k: 0, leaving: false });
  }

  /* ---------- state ---------- */
  let drawn = false;
  const T = { kit: { x: .3, y: 0, s: 1, knoll: 0, vis: 1, cols: 4 }, piece: { id: null, x: .3, y: 0, s: 2, ry: 0, vis: 0 } };
  const C = { kit: { ...T.kit }, piece: { ...T.piece }, drag: 0, dragV: 0, tiltX: 0, tiltY: 0 };
  function set(t) {
    if (t.kit) Object.assign(T.kit, t.kit);
    if (t.piece) { Object.assign(T.piece, t.piece); swapPiece(T.piece.vis > 0.01 ? T.piece.id : null); }
  }

  /* ---------- interaction: drag to turn, pointer tilts ---------- */
  let down = false, lastX = 0, mx = 0, my = 0;
  canvas.style.touchAction = 'none';
  canvas.addEventListener('pointerdown', e => { down = true; lastX = e.clientX; C.dragV = 0; });
  addEventListener('pointerup', () => { down = false; });
  addEventListener('pointercancel', () => { down = false; });
  addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    if (down) { const dx = (e.clientX - lastX) / innerWidth * 6; C.drag += dx; C.dragV = dx; lastX = e.clientX; }
  });

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    hh = D * Math.tan(THREE.MathUtils.degToRad(15)); hw = hh * camera.aspect;
  }
  addEventListener('resize', resize); resize();

  const ease = (a, b, k) => a + (b - a) * k;
  const clock = new THREE.Clock();
  const q = new THREE.Quaternion(), qe = new THREE.Quaternion(), eu = new THREE.Euler();
  const FLOOR = -1.55;

  function frame() {
    if (document.hidden) return;
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    const k = 1 - Math.exp(-dt * 5.5), kf = 1 - Math.exp(-dt * 9);
    for (const n of ['x', 'y', 's', 'vis']) C.kit[n] = ease(C.kit[n], T.kit[n], k);
    C.kit.knoll = ease(C.kit.knoll, T.kit.knoll, k * 0.8); C.kit.cols = T.kit.cols;
    for (const n of ['x', 'y', 's', 'ry', 'vis']) C.piece[n] = ease(C.piece[n], T.piece[n], k); C.piece.center = !!T.piece.center;
    if (!down) { C.drag += C.dragV; C.dragV *= 0.92; }
    C.tiltX = ease(C.tiltX, calm ? 0 : my * 0.08, kf); C.tiltY = ease(C.tiltY, calm ? 0 : mx * 0.12, kf);

    const kn = C.kit.knoll, sm = kn * kn * (3 - 2 * kn);
    // camera: front view while the kit floats, rising to a bench-top view for the flat-lay
    // a single object on stage gets a low three-quarter view, so its shape reads clearly
    C.pv = ease(C.pv || 0, T.kit.vis === 0 && T.piece.vis > 0.5 ? 1 : 0, k);
    const pitch = ease(0.06 + sm * 1.0, window.DBEST_PITCH || 0.2, C.pv), ty = ease(ease(0, FLOOR, sm), 0, C.pv);
    camera.position.set(0, ty + Math.sin(pitch) * D, Math.cos(pitch) * D);
    camera.lookAt(0, ty, 0);

    // kit
    const kx = C.kit.x * hw, ky = C.kit.y * hh, ks = C.kit.s;
    const cols = C.kit.cols, rows = Math.ceil(KIT.length / cols);
    for (const tl of tools) {
      const o = tl.obj; if (!o) continue;
      const ud = o.userData, i = tl.i;
      const off = (1 - C.kit.vis) * (2.2 + i * 0.22) * hw;              // slides out of frame, staggered
      const f = FLOAT[i];
      const bob = calm ? 0 : Math.sin(t * 0.8 + tl.phase) * 0.06;
      const fx = kx + f[0] * ks * 1.05, fy = ky + (f[1] + bob) * ks * 1.05, fz = f[2] * ks;
      const c = i % cols, r = Math.floor(i / cols);
      const gx = kx + (c - (cols - 1) / 2) * 1.4 * ks, gz = -ky * 0.9 + (r - (rows - 1) / 2) * 0.95 * ks;
      const fit = Math.min(1.25, 1.15 / Math.max(ud.flatL, .6));
      const s = ks * ease(0.95, fit, sm);
      o.scale.setScalar(Math.max(0.0001, s));
      o.position.set(ease(fx, gx, sm) - off, ease(fy, FLOOR + ud.flatH * s / 2, sm), ease(fz, gz, sm));
      const spin = calm ? 0 : t;
      eu.set(tl.rot0.x + tl.spin.x * spin + C.tiltX, tl.rot0.y + tl.spin.y * spin + C.drag + C.tiltY, tl.rot0.z + tl.spin.z * spin);
      qe.setFromEuler(eu);
      q.copy(qe).slerp(ud.flatQ, sm);
      ud.pose.quaternion.copy(q);
    }
    kit.visible = C.kit.vis > 0.01 && !(T.kit.vis === 0 && C.kit.vis < 0.3);

    // pieces
    const px = C.piece.x * hw, py = C.piece.y * hh;
    for (let j = pieces.length - 1; j >= 0; j--) {
      const p = pieces[j], ud = p.obj.userData;
      p.k = ease(p.k, p.leaving ? 0 : 1, p.leaving ? kf : k * 0.9);
      if (p.leaving && p.k < 0.01) { scene.remove(p.obj); pieces.splice(j, 1); continue; }
      const kk = p.k * Math.min(1, C.piece.vis * 1.2), s = C.piece.s;
      p.obj.scale.setScalar(Math.max(0.0001, s * (0.82 + 0.18 * kk)));
      p.obj.visible = kk > 0.01;
      const lift = (1 - p.k) * (p.leaving ? -0.5 : 0.6);
      // centred mode (phone): the object's middle sits on the stage line, whatever its shape
      const baseY = C.piece.center ? py : py - s * 0.5 + ud.dims.y * s * 0.5;
      p.obj.position.set(px + (p.leaving ? -(1 - p.k) * 1.4 : (1 - p.k) * 1.0), baseY + lift, 0);
      ud.pose.rotation.set(C.tiltX * 0.6, C.piece.ry + C.drag + C.tiltY + (calm ? 0 : Math.sin(t * 0.5) * 0.08), 0);
      ud.pose.children[0].scale.setScalar(ud.inner.scale.x * kk);
    }

    // the bench sits under whoever is on stage
    const onPiece = pieces.some(p => !p.leaving) && C.piece.vis > 0.3;
    const cur = pieces.find(p => !p.leaving), cy = C.piece.center && cur ? py - cur.obj.userData.dims.y * C.piece.s * 0.5 : py - C.piece.s * 0.5;
    const groundY = sm > 0.02 && kit.visible ? FLOOR : onPiece ? cy : ky - 1.9 * ks;
    ground.position.y = ease(ground.position.y, groundY, kf);
    key.target.position.set(0, ground.position.y, 0);

    // draw while something is on stage; when the stage empties, clear once so no stale frame lingers
    if (kit.visible || pieces.length) { renderer.render(scene, camera); drawn = true; }
    else if (drawn) { renderer.clear(); drawn = false; }
  }

  return { set, frame, resize, preload: ids => ids.forEach(id => template(id).catch(() => {})) };
}
