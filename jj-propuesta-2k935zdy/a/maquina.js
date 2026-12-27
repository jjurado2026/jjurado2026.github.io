// La máquina: una bola azul (el punto del logo) recorre con el scroll un circuito en un plató blanco.
// Todo lo que pasa en el mundo depende de dónde está la bola, así causa y efecto van siempre juntos.
import * as THREE from './vendor/three.module.min.js';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const outBack = t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const io = t => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export const TAREAS = ['Leer el correo', 'Clasificar el lead', 'Apuntarlo en el CRM', 'Contestar', 'Dar cita', 'Mandar el presupuesto', 'Facturar', 'Avisar al equipo', 'Hacer el informe'];
const R = 0.56, W = 0.36, RT = 0.075, HB = Math.sqrt((R + RT) ** 2 - W * W);
const DOM = { n: 9, x: 36, d: 3.75, h: 7.6, w: 5.4, t: 0.95 };
const WEB = { x: 88, z: -5, y: 0.7, c: 8, r: 5, s: 3 };
const VID = { x: 127, d: 9.4, w: 6.5, h: 11.55, n: 5 };
const PIL = { x: 182, z: -6.2, s: 3.4, g: 0.36, c: 6, r: 5 };
const SALTOS = [[0, 3, 2.4], [1, 2, 4.9], [2, 3, 7.6], [3, 2, 10.6], [4, 2, 13.9], [5, 1, 17.6]];

// Interpolación monótona: la bola acelera y frena sin pasarse ni volver atrás
function monotona(K) {
  const n = K.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (K[i + 1][1] - K[i][1]) / (K[i + 1][0] - K[i][0]);
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]);
  return x => {
    if (x <= K[0][0]) return K[0][1]; if (x >= K[n - 1][0]) return K[n - 1][1];
    let i = 0; while (x > K[i + 1][0]) i++;
    const h = K[i + 1][0] - K[i][0], t = (x - K[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}

// Se monta por pasos, cediendo el hilo entre uno y otro, para que la página responda desde el principio
const cede = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise(r => setTimeout(r)));

export async function maquina({ canvas, track, ancla, hero, onProgress, onSale, onCae, stops }) {
  const root = document.documentElement;
  let sucio = true; // hay que redibujar. Va arriba: las imágenes en caché avisan antes de que acabe el montaje
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const context = canvas.getContext('webgl2', { alpha: true, depth: true, stencil: false, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' });
  if (!context) { root.classList.add('no-webgl'); return null; }
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true }); }
  catch { root.classList.add('no-webgl'); return null; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, fine ? 1.75 : 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;

  const FONDO = new THREE.Color('#eceef2');
  const scene = new THREE.Scene();
  scene.background = FONDO;
  scene.fog = new THREE.Fog(FONDO, 70, 170);
  await cede(); scene.environment = entorno(renderer); await cede();
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.3, 400);

  // Luz: un sol que cambia de sitio a lo largo del recorrido y un cielo suave
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9ced8, 0.95));
  const sol = new THREE.DirectionalLight(0xffffff, 2.35);
  sol.castShadow = true;
  sol.shadow.mapSize.setScalar(fine ? 4096 : 2048);
  Object.assign(sol.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 170 });
  sol.shadow.bias = -0.0004; sol.shadow.normalBias = 0.05; sol.shadow.radius = 5;
  scene.add(sol, sol.target);

  const std = (color, roughness = 0.9, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness: 0, ...extra });
  const M = {
    set: std('#eef0f3', 1, { emissive: new THREE.Color('#dfe3ea'), emissiveIntensity: 0.16 }), yeso: std('#f7f8fa', 0.82), negro: std('#0a0a0a', 0.38, { envMapIntensity: 1.5 }),
    bola: new THREE.MeshPhysicalMaterial({ color: '#0a7bff', roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 1.15 }),
  };
  const add = (mesh, parent = scene, cast = true) => { mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh; };

  // Plató sin fin: suelo, curva y pared en una sola superficie
  {
    const pr = [[70, 0], [-8, 0]];
    for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; pr.push([-8 - 6 * Math.sin(a), 6 - 6 * Math.cos(a)]); }
    pr.push([-14, 90]);
    const pos = [], idx = [];
    for (const [z, y] of pr) pos.push(-90, y, z, 330, y, z);
    for (let i = 0; i < pr.length - 1; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const s = new THREE.Mesh(g, M.set); s.receiveShadow = true; M.set.side = THREE.DoubleSide; scene.add(s);
  }

  await cede();
  // La bola, con una veta para que se la vea rodar
  M.bola.map = veta();
  const bola = add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 48), M.bola));
  const plana = new THREE.Mesh(new THREE.SphereGeometry(R * 1.004, 64, 48), new THREE.MeshBasicMaterial({ color: '#1a7efb', toneMapped: false, transparent: true, opacity: 0, fog: false }));
  plana.visible = false; bola.add(plana);

  // Parada 1: dominó de tareas
  const dominos = [];
  {
    const g = new RoundedBoxGeometry(DOM.t, DOM.h, DOM.w, 4, 0.12);
    for (let i = 0; i < DOM.n; i++) {
      const piv = new THREE.Group(), z = i => -1.2 + 1.7 * Math.sin(i * 0.52);
      piv.position.set(DOM.x + i * DOM.d + DOM.t / 2, 0, z(i));
      piv.rotation.y = -Math.atan2(z(i + 0.5) - z(i - 0.5), DOM.d);
      piv.rotation.order = 'YXZ';
      const caja = add(new THREE.Mesh(g, M.yeso), piv); caja.position.set(-DOM.t / 2, DOM.h / 2, 0);
      const et = new THREE.Mesh(new THREE.PlaneGeometry(DOM.w, DOM.h), new THREE.MeshStandardMaterial({ map: rotulo(TAREAS[i]), transparent: true, roughness: 0.9, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
      et.rotation.y = -Math.PI / 2; et.position.set(-DOM.t - 0.012, DOM.h / 2, 0); et.receiveShadow = true; piv.add(et);
      scene.add(piv); dominos.push(piv); if (i % 3 === 2) await cede();
    }
  }

  // Parada 2: la web, en 40 piezas que se dan la vuelta
  const video = (src, poster) => {
    const t = new THREE.TextureLoader().load(poster, () => { sucio = true; }); t.colorSpace = THREE.SRGBColorSpace;
    const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none' }); v.setAttribute('playsinline', ''); v.src = src;
    const o = { t, v, on: false, vivo: false, mats: [] };
    v.addEventListener('timeupdate', function ya() { v.removeEventListener('timeupdate', ya); const vt = new THREE.VideoTexture(v); vt.colorSpace = THREE.SRGBColorSpace; o.vivo = true; for (const m of o.mats) { m.map = vt; m.needsUpdate = true; } sucio = true; });
    return o;
  };
  const vWeb = video(fine ? 'media/lit-web.mp4' : 'media/lit-web-m.mp4', 'media/lit-web.webp'), vReels = video('media/reels.mp4', 'media/reels.jpg');
  const piezas = []; await cede();
  {
    const mat = new THREE.MeshBasicMaterial({ map: vWeb.t, toneMapped: false }); vWeb.mats.push(mat);
    const g = new RoundedBoxGeometry(WEB.s - 0.05, WEB.s - 0.05, 0.46, 3, 0.07);
    for (let c = 0; c < WEB.c; c++) for (let r = 0; r < WEB.r; r++) {
      const G = new THREE.Group();
      G.position.set(WEB.x + (c - (WEB.c - 1) / 2) * WEB.s, WEB.y + (r + 0.5) * WEB.s, WEB.z);
      add(new THREE.Mesh(g, M.yeso), G);
      const pg = new THREE.PlaneGeometry(WEB.s - 0.05, WEB.s - 0.05), uv = pg.attributes.uv, k = 0.05 / WEB.s / 2;
      for (let i = 0; i < 4; i++) uv.setXY(i, (c + lerp(k, 1 - k, uv.getX(i))) / WEB.c, (r + lerp(k, 1 - k, uv.getY(i))) / WEB.r);
      const cara = new THREE.Mesh(pg, mat); cara.rotation.y = Math.PI; cara.position.z = -0.236; G.add(cara);
      G.userData = { c, r, z: WEB.z }; scene.add(G); piezas.push(G);
    }
    const pie = add(new THREE.Mesh(new RoundedBoxGeometry(WEB.c * WEB.s + 1.6, 0.6, 2.6, 3, 0.12), M.yeso)); pie.position.set(WEB.x, 0.3, WEB.z);
  }

  // Parada 3: cinco pantallas verticales
  const pantallas = []; await cede();
  {
    const sh = redondo(VID.w - 0.36, VID.h - 0.36, 0.42), g = new THREE.ShapeGeometry(sh, 10);
    const caja = new RoundedBoxGeometry(VID.w, VID.h, 0.62, 5, 0.3);
    for (let i = 0; i < VID.n; i++) {
      const G = new THREE.Group(); G.position.set(VID.x + i * VID.d, VID.h / 2 + 0.02, -1); G.rotation.y = -0.16;
      add(new THREE.Mesh(caja, M.yeso), G);
      const gi = g.clone(), p = gi.attributes.position, uv = gi.attributes.uv;
      for (let k = 0; k < p.count; k++) uv.setXY(k, (i + (p.getX(k) / (VID.w - 0.36) + 0.5)) / VID.n, p.getY(k) / (VID.h - 0.36) + 0.5);
      const cara = new THREE.Mesh(gi, new THREE.MeshBasicMaterial({ map: vReels.t, toneMapped: false, transparent: true, opacity: 0 }));
      vReels.mats.push(cara.material); cara.position.z = 0.318; cara.visible = false; G.add(cara); G.userData.cara = cara;
      scene.add(G); pantallas.push(G);
    }
  }

  // Parada 4: anuncios que suben o bajan según funcionan
  await cede(); const pilares = [], celda = PIL.s + PIL.g, pX = c => PIL.x + c * celda, pZ = r => PIL.z + r * celda;
  {
    const g = new RoundedBoxGeometry(PIL.s, 22, PIL.s, 4, 0.16), gc = new THREE.ShapeGeometry(redondo(PIL.s - 0.3, PIL.s - 0.3, 0.12), 6);
    const at = new THREE.TextureLoader().load('media/anuncios.jpg', () => { sucio = true; }); at.colorSpace = THREE.SRGBColorSpace; at.anisotropy = 8;
    const mat = new THREE.MeshStandardMaterial({ map: at, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2 });
    let semilla = 5; const rnd = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
    for (let c = 0; c < PIL.c; c++) for (let r = 0; r < PIL.r; r++) {
      const G = new THREE.Group(); G.position.set(pX(c), 0, pZ(r));
      const b = add(new THREE.Mesh(g, M.yeso), G); b.position.y = -11;
      const n = Math.floor(rnd() * 12), gi = gc.clone(), p = gi.attributes.position, uv = gi.attributes.uv;
      for (let k = 0; k < p.count; k++) uv.setXY(k, ((n % 4) + 0.02 + 0.96 * (p.getX(k) / (PIL.s - 0.3) + 0.5)) / 4, 1 - (Math.floor(n / 4) + 0.98 - 0.96 * (p.getY(k) / (PIL.s - 0.3) + 0.5)) / 3);
      const t = new THREE.Mesh(gi, mat); t.rotation.x = -Math.PI / 2; t.position.y = 0.006; t.receiveShadow = true; G.add(t);
      const s = SALTOS.findIndex(s => s[0] === c && s[1] === r), d = rnd();
      G.userData = { s, base: 0.9 + rnd() * 2.6, fin: s >= 0 ? SALTOS[s][2] : d < 0.55 ? 0.35 : 1 + c * (1.2 + rnd() * 1.1), f: rnd() };
      scene.add(G); pilares.push(G);
    }
  }

  // Raíles: se recalculan con el tamaño de la ventana porque nacen en el punto final del titular
  await cede(); let P = null, railes = null;
  const matInst = new THREE.Object3D();
  function trazado() {
    if (railes) { scene.remove(railes); railes.traverse(o => o.geometry?.dispose()); }
    railes = new THREE.Group(); scene.add(railes);
    const p0 = L.p0, y0 = p0.y - HB, hx = L.hx, r = 4.4, vueltas = L.vueltas, paso = L.paso, yh = y0 - 1.1;
    const c = [];
    const ini = [V(p0.x - 1.9, y0 + 0.55, 0), V(p0.x - 1.15, y0 + 0.12, 0), V(p0.x, y0, 0)];
    c.push(...ini);
    const tr = Math.max(1, Math.round((hx - p0.x) / 3.2));
    for (let i = 1; i < tr; i++) { const k = i / tr; c.push(V(lerp(p0.x, hx, k), lerp(y0, yh + 0.12, ss(0, 1, k)), 0)); }
    const nh = vueltas * 14;
    for (let i = 0; i <= nh; i++) { const a = (i / nh) * vueltas * TAU; c.push(V(hx + r * Math.sin(a), yh - (paso * a) / TAU, -r + r * Math.cos(a))); }
    const yb = yh - paso * vueltas, xs = hx + 2;
    for (let i = 1; i <= 4; i++) { const k = i / 5; c.push(V(lerp(xs, 31, k), lerp(yb - 0.6, 3.1, k), lerp(0, -0.7, ss(0.2, 1, k)))); }
    c.push(V(32.4, 2.75, -0.5), V(34.5, 2.35, 1.3), V(36.2, 1.9, 3.9), V(39, 1.2, 5.6), V(44, 0.7, 6.2), V(52, 0.55, 6.1), V(60, 0.55, 5.9), V(68, 0.55, 4.6), V(75, 0.55, 2.4), V(82, 0.55, 1.4), V(90, 0.55, 1.2), V(98, 0.55, 1.2), V(104, 0.55, 1.2));
    const lx = 110, lr = 4.7;
    for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU; c.push(V(lx + lr * Math.sin(a), 0.55 + lr * (1 - Math.cos(a)), 1.2 - 1.7 * (a / TAU))); }
    c.push(V(114.5, 0.55, -0.2));
    for (let x = VID.x - 7; x <= VID.x + VID.d * 4 + 6; x += VID.d / 4) c.push(V(x, 0.55, -1 + 4.6 * Math.cos((Math.PI * (x - VID.x)) / VID.d) * ss(VID.x - 8, VID.x - 1, x)));
    c.push(V(174, 0.7, 4), V(177.4, 1.5, pZ(3)), V(178.7, 2.2, pZ(3)));
    const curva = new THREE.CatmullRomCurve3(c, false, 'centripetal'); curva.arcLengthDivisions = 1800;
    const N = 2400, pts = curva.getSpacedPoints(N), T = [], Lt = [], Nn = [];
    let prev = V(0, 0, 1);
    for (let i = 0; i <= N; i++) {
      const t = pts[Math.min(N, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
      const l = prev.clone().addScaledVector(t, -prev.dot(t)).normalize(), hz = V(-t.z, 0, t.x), pl = 1 - ss(0.5, 0.8, Math.abs(t.y));
      if (pl > 0) { hz.normalize(); if (hz.dot(l) < 0) hz.negate(); l.lerp(hz, 0.4 * pl).addScaledVector(t, -l.dot(t)).normalize(); } prev = l;
      T.push(t); Lt.push(l.clone()); Nn.push(l.clone().cross(t).normalize());
    }
    const largo = curva.getLength(); P = { pts, T, L: Lt, n: Nn, N, largo };
    // Dos tubos barridos a lo largo del trazado
    const lados = 8, paso2 = 2, m = Math.floor(N / paso2);
    for (const q of [-1, 1]) {
      const pos = new Float32Array((m + 1) * lados * 3), nor = new Float32Array(pos.length), idx = [];
      for (let i = 0; i <= m; i++) { const k = i * paso2; for (let j = 0; j < lados; j++) {
        const a = (j / lados) * TAU, cl = Math.cos(a), cn = Math.sin(a), o = (i * lados + j) * 3;
        for (let e = 0; e < 3; e++) { const nv = Lt[k].getComponent(e) * cl + Nn[k].getComponent(e) * cn; nor[o + e] = nv; pos[o + e] = pts[k].getComponent(e) + Lt[k].getComponent(e) * q * W + nv * RT; }
        if (i < m) { const a0 = i * lados + j, a1 = i * lados + (j + 1) % lados; idx.push(a0, a1, a0 + lados, a1, a1 + lados, a0 + lados); }
      } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setIndex(idx);
      M.negro.side = THREE.DoubleSide; const tubo = add(new THREE.Mesh(g, M.negro), railes); tubo.frustumCulled = false;
    }
    // Traviesas y postes
    const cada = Math.round(1.35 / (largo / N)), tra = [], pos = [];
    for (let i = 4; i < N; i += cada) { tra.push(i); const y = pts[i].y; if (tra.length % 3 === 0 && y > 1.1 && Nn[i].y > 0.6 && pts[i].x > L.postes) pos.push(i); }
    const it = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, W * 2, 6), M.negro, tra.length), railes);
    tra.forEach((i, k) => { matInst.position.copy(pts[i]).addScaledVector(Nn[i], -0.09); matInst.quaternion.setFromUnitVectors(V(0, 1, 0), Lt[i]); matInst.scale.set(1, 1, 1); matInst.updateMatrix(); it.setMatrixAt(k, matInst.matrix); });
    if (pos.length) {
      const ip = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.055, 0.055, 1, 8), M.negro, pos.length), railes);
      pos.forEach((i, k) => { const y = pts[i].y - 0.12; matInst.position.set(pts[i].x, y / 2, pts[i].z); matInst.quaternion.identity(); matInst.scale.set(1, y, 1); matInst.updateMatrix(); ip.setMatrixAt(k, matInst.matrix); }); ip.frustumCulled = false;
    }
    // Eje de la hélice
    const pie = vertical ? yb - 1.1 : 0, alza = vertical ? 0.4 : 2.2, eje = add(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, yh + alza - pie, 20), M.negro), railes); eje.position.set(hx, (yh + alza + pie) / 2, -r);
    const brazos = vueltas * 6, ib = add(new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, r - W, 6), M.negro, brazos), railes);
    for (let i = 0; i < brazos; i++) { const a = ((i + 0.5) / brazos) * vueltas * TAU, d = V(Math.sin(a), 0, Math.cos(a)); matInst.position.set(hx, yh - (paso * a) / TAU - 0.12, -r).addScaledVector(d, (r - W) / 2); matInst.quaternion.setFromUnitVectors(V(0, 1, 0), d); matInst.scale.set(1, 1, 1); matInst.updateMatrix(); ib.setMatrixAt(i, matInst.matrix); }
    // Hitos: distancia recorrida al llegar a cada sitio
    const en = (x, desde = 0) => { for (let i = desde; i <= N; i++) if (pts[i].x >= x) return i / N; return 1; };
    const iH = pts.findIndex((q, i) => i > 20 && Math.abs(q.y - yb) < 0.08 && q.x > hx), fH = iH / N;
    const i0 = pts.reduce((b, q, i) => (i < N / 4 && Math.abs(q.x - p0.x) + Math.abs(q.y - y0) < Math.abs(pts[b].x - p0.x) + Math.abs(pts[b].y - y0) ? i : b), 0) / N;
    P.h = { ini: i0, helice: fH, golpe: en(34.6, iH), dom: en(DOM.x + DOM.d * (DOM.n - 1), iH), web0: en(WEB.x - 12.5, iH), web1: en(WEB.x + 12.5, iH), vid0: en(VID.x - 3, iH), vid1: en(VID.x + VID.d * 4 + 3, iH) };
    const h = P.h;
    sDe = monotona([[0, h.ini], [0.02, h.ini + 0.001], [0.165, h.helice], [0.205, h.golpe], [0.325, h.dom + 0.004], [0.375, h.web0], [0.475, h.web1], [0.575, h.vid0], [0.695, h.vid1], [0.755, 1]]);
  }
  let sDe = () => 0;

  // Cámara: [p, posición, mira] y dirección del sol en cada tramo
  const HERO_H = 20;
  const L = { p0: V(0, 25, 0), hx: 11, vueltas: 3, paso: 4.3, postes: 17, alto: HERO_H, z: 1, c: 0 };
  const KH = () => [
    [0, [L.cx, 26, L.dist], [L.cx, 26, 0]],
    [0.03, [L.cx + 0.4, 25.4, L.dist], [L.cx + 0.4, 25.2, 0]],
    [0.1, [L.hx - 7, 21, 30], [L.hx - 0.5, 16.5, -4]],
    [0.165, [13, 17, 31], [23, 7.4, -2]],
    [0.215, [20.5, 15.5, 25], [38.5, 3.2, -0.5]],
    [0.3, [27, 17.5, 27], [49.5, 1.6, -0.5]],
    [0.345, [52, 13, 31], [68, 5, -1]],
    [0.39, [78, 9.5, 41], [80.5, 7.2, -5]],
    [0.485, [84, 9, 39], [83, 7.6, -5]],
    [0.535, [100, 8, 30], [110, 5.4, 0]],
    [0.585, [115, 11, 39], [130, 8, -1]],
    [0.7, [141, 12, 43], [150, 9.1, -1]],
    [0.76, [165, 18, 33], [184.5, 3.4, 0]],
    [0.845, [168, 24, 31], [187, 6.6, 0]],
    [0.915, [173, 30, 30], [192, 12.5, -1]],
    [0.94, [177, 31, 30], [195, 15.5, -1]],
    [1, [178, 31, 30], [196, 16, -1]],
  ];
  // En vertical, el cuarto valor baja la imagen esa fracción de pantalla para centrarla entre la cabecera y el texto
  const KV = () => [
    [0, [L.cx, 24, L.dist], [L.cx, 24, 0]],
    [0.03, [L.cx, 23.4, L.dist], [L.cx, 23.2, 0]],
    [0.1, [L.hx - 5, 21, 42], [L.hx, 14, -4]],
    [0.165, [12, 21, 48], [24, 1.5, -2], 0.09],
    [0.215, [14, 26, 38], [41.5, -4.6, 1], 0.11],
    [0.3, [22, 29, 41], [51, -5.6, 1], 0.12],
    [0.345, [58, 17, 66], [74, -2, 0], 0.15],
    [0.39, [88, 10, 90], [88, -5.4, -5], 0.165],
    [0.485, [88, 10, 87], [88, -5, -5], 0.165],
    [0.535, [101, 11, 52], [110, -2.2, 0], 0.15],
    [0.585, [118, 13, 47], [129.5, -1.6, -1], 0.13],
    [0.7, [150, 13, 47], [161, -1.6, -1], 0.13],
    [0.76, [165, 27, 48], [189, -6.4, 1], 0.05],
    [0.845, [167, 32, 48], [191.5, -2.4, 1]],
    [0.915, [170, 39, 45], [195.5, 4.6, 0], 0.09],
    [0.94, [174, 39, 42], [197.5, 7.4, 0], 0.06],
    [1, [175, 39, 42], [198.5, 8, 0]],
  ];
  const SOL = [[0, [-9, 15, 40]], [0.12, [-14, 22, 30]], [0.2, [-25, 28, 19]], [0.33, [-24, 28, 20]], [0.4, [-20, 28, 30]], [0.5, [-16, 28, 30]], [0.58, [-26, 26, 20]], [0.72, [-24, 28, 20]], [0.8, [-26, 32, 17]], [1, [-26, 32, 17]]];
  let K, posC, tgtC, vertical = false;
  function camino() {
    K = vertical ? KV() : KH();
    posC = new THREE.CatmullRomCurve3(K.map(k => V(...k[1])), false, 'centripetal'); tgtC = new THREE.CatmullRomCurve3(K.map(k => V(...k[2])), false, 'centripetal');
  }
  const uDe = p => { let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++; return (i + clamp((p - K[i][0]) / (K[i + 1][0] - K[i][0]))) / (K.length - 1); };

  // Posición de la bola para un progreso dado
  const B = V(0, 0, 0), tmp = V(0, 0, 0), eje = V(0, 0, 0), qr = new THREE.Quaternion();
  const T0 = 0.76, T1 = 0.905, LEAP = 0.93;
  const altura = (g, p) => { const u = g.userData, e = ss(0.7, 0.75, p) * 0.5 + 0.5; return u.s >= 0 ? lerp(u.base * e, u.fin, outBack(clamp((p - (T0 + (u.s - 0.55) * (T1 - T0) / 6)) / 0.024))) : lerp(u.base * e, u.fin, ss(T0 + u.f * 0.06, T0 + 0.05 + u.f * 0.07, p)); };
  const enSalto = SALTOS.map((s, i) => pilares.find(g => g.userData.s === i));
  function donde(p, out) {
    if (p <= T0) {
      const s = sDe(p) * P.N, i = Math.min(P.N - 1, Math.floor(s)), k = s - i;
      out.lerpVectors(P.pts[i], P.pts[i + 1], k).addScaledVector(tmp.lerpVectors(P.n[i], P.n[i + 1], k), HB); return out;
    }
    const q = ((p - T0) / (T1 - T0)) * 6, i = Math.min(5, Math.floor(q)), k = clamp((q - i) / 0.72);
    const a = i === 0 ? P.fin : V(enSalto[i - 1].position.x, altura(enSalto[i - 1], p) + R, enSalto[i - 1].position.z);
    const b = V(enSalto[i].position.x, altura(enSalto[i], p) + R, enSalto[i].position.z);
    if (p < T1) { out.lerpVectors(a, b, k); out.y += 4 * k * (1 - k) * 2.3; return out; }
    // Último salto, hacia la cámara: la distancia cae en progresión geométrica para que crezca a ritmo constante
    const f = clamp((p - LEAP) / (0.99 - LEAP)); out.copy(b); if (f <= 0) return out;
    const d0 = b.distanceTo(camera.position), g = f * f * (3 - 2 * f), dist = Math.exp(lerp(Math.log(d0), Math.log(0.98), g));
    out.sub(camera.position).normalize().lerp(eje.subVectors(tgtNow, camera.position).normalize(), g).normalize().multiplyScalar(dist).add(camera.position); out.y += 3.4 * Math.sin(Math.PI * Math.min(1, f * 1.9)) * (1 - g);
    return out;
  }

  const posNow = V(0, 0, 0), tgtNow = V(0, 0, 0), lado = V(0, 0, 0), sd = V(0, 0, 0), ant = V(1e9, 0, 0);
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
  // En vertical manda el hueco entre la cabecera y el texto. Los planos están compuestos para HUECO y CENTRO; si hay menos sitio, la escena se aleja y se recentra
  const HUECO = 0.672, CENTRO = 0.405, textos = [...track.querySelectorAll('.par')], bloque = hero.querySelector('.hero__b');
  let baja = 0, zum = 1;
  function encuadre(p) {
    let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
    let b = lerp(K[i][3] || 0, K[i + 1][3] || 0, io(clamp((p - K[i][0]) / (K[i + 1][0] - K[i][0])))), z = 1;
    if (L.z < 1) { const w = ss(0.1, 0.165, p) * (1 - ss(0.93, 0.965, p)); z = lerp(1, L.z, w); b = lerp(b, vertical ? L.c - 0.5 - (CENTRO - b - 0.5) * L.z : (1 - L.z) / 2, w); }
    b *= lh; if (b === baja && z === zum) return;
    baja = b; zum = camera.zoom = z; if (b) camera.setViewOffset(lw, lh, 0, -b, lw, lh); else camera.clearViewOffset();
  }
  function colocar(p, reduce) {
    if (vertical || baja || L.z < 1) encuadre(p);
    const u = uDe(p); posC.getPoint(u, posNow); tgtC.getPoint(u, tgtNow);
    if (ptr.x || ptr.y) { const d = posNow.distanceTo(tgtNow) * 0.012 * ss(0.02, 0.06, p); lado.subVectors(tgtNow, posNow).cross(camera.up).normalize(); posNow.addScaledVector(lado, ptr.x * d).addScaledVector(camera.up, -ptr.y * d * 0.6); }
    camera.position.copy(posNow); camera.lookAt(tgtNow); camera.updateMatrixWorld();
    for (const g of pilares) g.position.y = altura(g, p);
    donde(p, B);
    // Rueda de verdad: gira sobre el eje perpendicular a su avance
    if (ant.x < 1e8) { tmp.subVectors(B, ant); const d = tmp.length(); if (d > 1e-5 && d < 6) { eje.set(tmp.z, 0, -tmp.x); if (eje.lengthSq() > 1e-9) bola.quaternion.premultiply(qr.setFromAxisAngle(eje.normalize(), d / R)); } }
    ant.copy(B); bola.position.copy(B);
    const fl = ss(0.966, 0.982, p); plana.visible = fl > 0; plana.material.opacity = fl;
    // Sol: acompaña a la bola, ajustado a la rejilla de la sombra para que no tiemble
    let i = 0; while (i < SOL.length - 2 && p > SOL[i + 1][0]) i++;
    const k = clamp((p - SOL[i][0]) / (SOL[i + 1][0] - SOL[i][0])); sd.set(...SOL[i][1]).lerp(tmp.set(...SOL[i + 1][1]), io(k));
    const f = 68 / sol.shadow.mapSize.x * 8, cx = Math.round(tgtNow.x / f) * f, cy = Math.round(Math.max(3, tgtNow.y) / f) * f;
    sol.target.position.set(cx, cy, -2); sol.position.set(cx, cy, -2).addScaledVector(sd.normalize(), 74);
    // Dominó
    const s = p <= T0 ? sDe(p) * P.largo : P.largo, sg = P.h.golpe * P.largo, D = 7.4;
    dominos.forEach((g, i) => { const t = clamp((s - sg - i * 3.35) / D), fin = i === DOM.n - 1 ? Math.PI / 2 : 1.318; const c = t < 0.86 ? (t / 0.86) ** 2.1 : 1 - 0.018 * Math.sin(((t - 0.86) / 0.14) * Math.PI); g.rotation.z = -fin * c; });
    // Web
    for (const g of piezas) { const { c, r } = g.userData, t = clamp((B.x - (WEB.x - 13.5 + c * WEB.s) - r * 0.75) / 5.2), e = io(p > 0.5 ? 1 : t); g.rotation.y = Math.PI * e; g.position.z = WEB.z + Math.sin(Math.PI * e) * 1.5; }
    // Pantallas
    pantallas.forEach((g, i) => { const o = p > 0.72 ? 1 : ss(-3.4, -0.4, B.x - (VID.x + i * VID.d)), c = g.userData.cara; c.visible = o > 0.001; c.material.opacity = o; g.scale.setScalar(1 + 0.035 * Math.sin(Math.PI * o)); });
    activar(vWeb, p > 0.3 && p < 0.58, reduce); activar(vReels, p > 0.5 && p < 0.78, reduce);
    onProgress?.(p, enPantalla());
  }
  // El titular pertenece al mundo: se mueve y encoge como el raíl del que sale la bola
  const q0 = V(0, 0, 0), q1 = V(0, 0, 0), T = {};
  function enPantalla() {
    if (camera.position.z < 1) return null;
    q0.copy(L.p0).project(camera); q1.copy(L.p0); q1.y += 1; q1.project(camera);
    T.ox = L.ox; T.oy = L.oy; T.x = (q0.x * 0.5 + 0.5) * lw - L.ox; T.y = (0.5 - q0.y * 0.5) * lh - L.oy; T.s = (Math.hypot((q1.x - q0.x) * lw, (q1.y - q0.y) * lh) / 2) / (lh / L.alto);
    return T;
  }
  function activar(o, on, reduce) { on = on && !reduce; if (on === o.on) return; o.on = on; if (on) o.v.play().catch(() => {}); else o.v.pause(); }

  // La primera parada es la importante: ahí el scroll avanza a la mitad de velocidad. [scroll, progreso]
  const MARCHA = [[0, 0], [0.213, 0.235], [0.388, 0.325], [1, 1]];
  const marcha = x => { let i = 0; while (i < 2 && x > MARCHA[i + 1][0]) i++; const [a, b] = MARCHA[i], [c, d] = MARCHA[i + 1]; return lerp(b, d, clamp((x - a) / (c - a))); };
  let reduce = reduceMQ.matches, destino = 0, listo = false, ultimo = performance.now(), lw = 0, lh = 0, activa = true, fijo = null;
  const m = { x: 0, v: 0 }; let ratio = renderer.getPixelRatio(), refresco = 100, suma = 0, cuenta = 0;
  function medir() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (w === lw && (fine ? h === lh : Math.abs(h - lh) < 160)) return;
    lw = w; lh = h; renderer.setSize(w, h, false);
    if (camera.view) camera.clearViewOffset(); baja = 0; zum = camera.zoom = 1; camera.aspect = w / h; vertical = camera.aspect < 0.9;
    camera.fov = 30; L.alto = vertical ? 30 : HERO_H; L.dist = L.alto / 2 / Math.tan(THREE.MathUtils.degToRad(15)); L.cx = 0;
    camera.updateProjectionMatrix();
    const ancho = L.alto * camera.aspect, cy = vertical ? 24 : 26;
    // Medida sin transformaciones: el titular puede estar entrando o ya alejándose
    L.ox = ancla.offsetWidth / 2; L.oy = ancla.offsetHeight / 2; for (let e = ancla; e && e !== hero; e = e.offsetParent) { L.ox += e.offsetLeft; L.oy += e.offsetTop; }
    L.p0 = V((L.ox / w - 0.5) * ancho, cy - (L.oy / h - 0.5) * L.alto, 0);
    L.hx = vertical ? ancho / 2 - 5.3 : ancho / 2 - 4.4 - 0.9; L.postes = L.hx + 5; scene.fog.near = vertical ? 105 : 70; scene.fog.far = vertical ? 210 : 170;
    L.vueltas = 3; L.paso = 4.3; L.z = !vertical && h <= 520 ? 0.86 : 1; // en un móvil tumbado, la escena se aleja y se apoya abajo para dejar sitio al texto
    if (vertical) {
      const libre = (bloque.offsetTop - L.oy) / h * L.alto - HB - 4.4, tope = Math.min(...textos.map(e => e.offsetTop));
      L.vueltas = libre > 4.8 ? 2 : 1; L.paso = clamp(libre / L.vueltas, 1.3, 4.3); L.z = clamp((tope - 62) / h / HUECO, 0.6, 1); L.c = (tope + 62) / 2 / h;
    }
    trazado(); P.fin = V(0, 0, 0); const n = P.N; P.fin.copy(P.pts[n]).addScaledVector(P.n[n], HB);
    camino(); ant.x = 1e9; leer(); sucio = true;
  }
  function leer() { const r = track.getBoundingClientRect(); destino = marcha(clamp(-r.top / Math.max(1, r.height - lh))); activa = r.bottom > -40; sucio = true; }
  const parada = () => { let b = stops[0]; for (const s of stops) if (destino >= s.desde) b = s; return b.p; };
  function cuadro(ahora) {
    requestAnimationFrame(cuadro);
    const bruto = ahora - ultimo, dt = Math.min(bruto / 1000, 0.05); ultimo = ahora;
    if (!activa && fijo === null) { if (vWeb.on) activar(vWeb, false); if (vReels.on) activar(vReels, false); return; }
    let mueve = false;
    if (fijo !== null) { if (m.x !== fijo) { m.x = fijo; m.v = 0; mueve = true; } }
    else if (reduce) { const t = parada(); if (t !== m.x) { m.x = t; m.v = 0; mueve = true; } }
    else {
      const w = 7, f = 1 + 2 * dt * w, hoo = dt * w * w, hh = dt * hoo, inv = 1 / (f + hh), x = (f * m.x + dt * m.v + hh * destino) * inv;
      m.v = (m.v + hoo * (destino - m.x)) * inv; m.x = x;
      if (Math.abs(m.x - destino) > 1e-5 || Math.abs(m.v) > 1e-5) mueve = true; else { m.x = destino; m.v = 0; }
    }
    if (fine && !reduce) { const k = 1 - Math.exp(-dt * 2.5); ptr.x += (ptr.tx - ptr.x) * k; ptr.y += (ptr.ty - ptr.y) * k; if (Math.abs(ptr.tx - ptr.x) + Math.abs(ptr.ty - ptr.y) > 1e-4) mueve = true; }
    for (const o of [vWeb, vReels]) if (o.on && o.vivo) mueve = true;
    if (caida) mueve = caida(ahora) || mueve;
    if (mueve || sucio) { colocar(clamp(m.x), reduce); if (salto) { bola.position.y += salto; } renderer.render(scene, camera); sucio = false;
      if (bruto > 4 && bruto < 200) { refresco = Math.min(refresco, bruto); suma += bruto; if (++cuenta === 50) { if (ratio > 1 && suma / 50 > refresco * 1.5) { ratio = Math.max(1, ratio - 0.25); renderer.setPixelRatio(ratio); renderer.setSize(lw, lh, false); sucio = true; } suma = cuenta = 0; } }
      if (!listo) { listo = true; root.classList.add('is-ready'); } }
  }

  // Entrada: el punto cae desde el logo y bota hasta quedarse al final del titular
  let caida = null, salto = 0;
  if (!reduce && scrollY < 40) {
    const g = 62, h0 = L.alto * 0.62; let t0 = 0, dado = false; salto = h0;
    const t1 = Math.sqrt((2 * h0) / g), e = [0.42, 0.4, 0.36], tr = [t1]; let v = g * t1; const vs = [];
    for (const k of e) { v *= k; vs.push(v); tr.push((2 * v) / g); }
    caida = ahora => {
      if (!listo) return true; if (!t0) { t0 = ahora + 520; setTimeout(() => onSale?.(), 120); }
      let t = Math.max(0, (ahora - t0) / 1000);
      if (t < t1) { salto = h0 - (g * t * t) / 2; return true; }
      if (!dado) { dado = true; onCae?.(); }
      t -= t1; for (const vi of vs) { const d = (2 * vi) / g; if (t < d) { salto = vi * t - (g * t * t) / 2; return true; } t -= d; }
      salto = 0; caida = null; return true;
    };
  }

  addEventListener('scroll', leer, { passive: true }); addEventListener('resize', medir);
  reduceMQ.addEventListener('change', e => { reduce = e.matches; ptr.tx = ptr.ty = 0; sucio = true; });
  if (fine) addEventListener('pointermove', e => { ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });
  await cede(); medir(); m.x = reduce ? parada() : destino; await cede();
  colocar(clamp(m.x), reduce);
  try { await renderer.compileAsync(scene, camera); } catch { /* compilará al dibujar */ }
  await cede(); ultimo = performance.now(); requestAnimationFrame(cuadro);
  return { set: p => { fijo = p; sucio = true; }, renderer, scene, camera, get p() { return m.x; }, medir: () => { lw = 0; medir(); } };

  // Utilidades de dibujo
  function rotulo(texto) {
    const c = document.createElement('canvas'); c.width = 540; c.height = 760; const x = c.getContext('2d');
    x.fillStyle = '#0a0a0a'; x.font = '800 104px Pliant'; x.textBaseline = 'alphabetic';
    const pal = texto.split(' '), ls = []; let l = ''; for (const w of pal) { const t = l ? l + ' ' + w : w; if (x.measureText(t).width > 470 && l) { ls.push(l); l = w; } else l = t; } ls.push(l);
    let tam = 104; while (Math.max(...ls.map(q => x.measureText(q).width)) > 474) { tam -= 4; x.font = `800 ${tam}px Pliant`; }
    ls.forEach((q, i) => x.fillText(q, 34, 118 + i * tam * 0.98));
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function veta() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 512, 256);
    x.fillStyle = '#d3e2ff'; x.fillRect(0, 112, 512, 32); x.beginPath(); x.arc(128, 128, 40, 0, TAU); x.fill(); x.beginPath(); x.arc(384, 128, 40, 0, TAU); x.fill();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  function redondo(w, h, r) { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s; }
  function entorno(rd) {
    const s = new THREE.Scene(), luz = (w, h, i, x, y, z) => { const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); q.position.set(x, y, z); q.lookAt(0, 0, 0); s.add(q); };
    s.background = new THREE.Color(0.62, 0.64, 0.68); luz(14, 9, 7, -8, 13, 7); luz(5, 14, 3.4, 14, 5, 5); luz(30, 30, 0.9, 0, -12, 0); luz(20, 3, 2.4, 0, 6, -15);
    const pm = new THREE.PMREMGenerator(rd), t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t;
  }
}
