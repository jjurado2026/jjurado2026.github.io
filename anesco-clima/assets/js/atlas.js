/* =====================================================================
   Anesco Clima — «Atlas de sistemas» (hero)
   Carrusel WebGL de 7 mundos procedurales, uno por sistema de calefacción
   de su «Comparativa de Sistemas de Calefacción». Basado en la especificación
   «Perihelio · Atlas» (escena Three.js r170, texturas generadas en código, sin
   imágenes). Los datos del panel son los de su tabla comparativa, literales.
   ===================================================================== */

/* ---------- Sus 7 sistemas, en este orden (el atlas arranca en Aerotermia) ---------- */
const MUNDOS = [
  { nombre: 'Energía Solar Térmica', lineas: ['Energía Solar', 'Térmica'], url: 'https://www.anescoclima.com/calefaccion/energia-solar-termica/', acento: '#9fd25a', halo: '#ffc35a',
    coste: 'Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', usos: 'Calefacción y ACS', renovable: 'Sí', renovableNota: '100% renovable', ideal: 'Hogares en climas soleados que buscan reducir el consumo eléctrico.' },
  { nombre: 'Calderas', lineas: ['Calderas'], url: 'https://www.anescoclima.com/calefaccion/calderas/', acento: '#ecc59c', halo: '#ff7b3b',
    coste: 'Moderado-Alto', eficiencia: 'Media-Alta', mantenimiento: 'Medio', usos: 'Calefacción y ACS', renovable: 'Sí / No', renovableNota: 'Biomasa: Sí; otros: No', ideal: 'Viviendas con suministro de gas o que prefieren un sistema tradicional.' },
  { nombre: 'Estufas de Pellets y Chimeneas de Biomasa', lineas: ['Estufas de Pellets', 'y Chimeneas de Biomasa'], url: 'https://www.anescoclima.com/calefaccion/estufas-de-pellets/', acento: '#9fd25a', halo: '#8fd05a',
    coste: 'Moderado', eficiencia: 'Alta', mantenimiento: 'Medio', usos: 'Solo Calefacción', renovable: 'Sí', renovableNota: 'Renovable', ideal: 'Espacios con fácil acceso a biomasa y almacenamiento de pellets.' },
  { nombre: 'Radiadores Eléctricos', lineas: ['Radiadores', 'Eléctricos'], url: 'https://www.anescoclima.com/calefaccion/radiadores-electricos/', acento: '#e4e9ea', halo: '#d6e2e6',
    coste: 'Bajo', eficiencia: 'Media', mantenimiento: 'Bajo', usos: 'Solo Calefacción', renovable: 'No', renovableNota: 'Electricidad convencional', ideal: 'Estancias pequeñas o de uso ocasional.' },
  { nombre: 'Suelo Radiante', lineas: ['Suelo Radiante'], url: 'https://www.anescoclima.com/calefaccion/suelo-radiante/', acento: '#9fd25a', halo: '#f2955c',
    coste: 'Moderado-Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', usos: 'Solo Calefacción', renovable: 'Sí', renovableNota: 'Con aerotermia/solar', ideal: 'Hogares que buscan una calefacción eficiente y sin radiadores a la vista.' },
  { nombre: 'Aerotermia', lineas: ['Aerotermia'], url: 'https://www.anescoclima.com/calefaccion/aerotermia/', acento: '#9fd25a', halo: '#6fb9f0',
    coste: 'Alto', eficiencia: 'Muy alta', mantenimiento: 'Bajo', usos: 'Calefacción, refrigeración y ACS', renovable: 'Sí', renovableNota: '100% renovable', ideal: 'Hogares que buscan una solución todo en uno para calefacción, agua caliente y refrigeración.' },
  { nombre: 'Bombas de Calor', lineas: ['Bombas de Calor'], url: 'https://www.anescoclima.com/calefaccion/bombas-de-calor/', acento: '#6fbdf0', halo: '#79c6f4',
    coste: 'Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', usos: 'Calefacción y refrigeración', renovable: 'Sí', renovableNota: 'Renovable (aerotermia)', ideal: 'Hogares en climas moderados que buscan una solución para todo el año.' },
];
const N = MUNDOS.length, MEDIO = Math.floor(N / 2), INICIO = 5;
const NIVEL = {
  eficiencia: { 'Media': 1, 'Media-Alta': 2, 'Alta': 3, 'Muy alta': 4 },
  coste: { 'Bajo': 1, 'Moderado': 2, 'Moderado-Alto': 3, 'Alto': 4 },
  mantenimiento: { 'Bajo': 1, 'Medio': 2 },
};
const pad = n => String(n).padStart(2, '0');
const EASE = 'cubic-bezier(.16,1,.3,1)';

/* =====================================================================
   Escena (especificación «Perihelio», apéndice B, con N mundos, emisión
   propia para el sol y las brasas y anillo de color configurable)
   ===================================================================== */
function crearAtlas(THREE, el, opts = {}) {
  const { onSelect, onSwipe, onReady, onInteract } = opts;
  const RM = !!opts.reducedMotion;
  let cur = opts.index ?? 0, parallax = RM ? 0 : (opts.parallax ?? 1), disposed = false;
  const FONDO = 0x071a1b;

  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const P = new Uint8Array(512), VAL = new Float32Array(256);
  {
    const p = [...Array(256).keys()];
    for (let i = 255; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
    for (let i = 0; i < 512; i++) P[i] = p[i & 255];
    for (let i = 0; i < 256; i++) VAL[i] = rnd();
  }
  function noise3(x, y, z) {
    const fx = Math.floor(x), fy = Math.floor(y), fz = Math.floor(z);
    const X = fx & 255, Y = fy & 255, Z = fz & 255;
    x -= fx; y -= fy; z -= fz;
    const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z);
    const A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
    const l0 = VAL[P[AA]] + (VAL[P[BA]] - VAL[P[AA]]) * u, l1 = VAL[P[AB]] + (VAL[P[BB]] - VAL[P[AB]]) * u;
    const l2 = VAL[P[AA + 1]] + (VAL[P[BA + 1]] - VAL[P[AA + 1]]) * u, l3 = VAL[P[AB + 1]] + (VAL[P[BB + 1]] - VAL[P[AB + 1]]) * u;
    const m0 = l0 + (l1 - l0) * v;
    return m0 + (l2 + (l3 - l2) * v - m0) * w;
  }
  function fbm(x, y, z, o) { let s = 0, a = 0.5, f = 1; for (let i = 0; i < o; i++) { s += a * noise3(x * f, y * f, z * f); f *= 2; a *= 0.5; } return s / (1 - 2 * a); }
  const cl = t => (t < 0 ? 0 : t > 1 ? 1 : t);
  const smooth = (a, b, t) => { t = cl((t - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mixc = (c, r, g, b, k) => { c[0] += (r - c[0]) * k; c[1] += (g - c[1]) * k; c[2] += (b - c[2]) * k; };
  function ramp(stops, t, c) {
    t = cl(t);
    let i = 1; while (i < stops.length - 1 && stops[i][0] < t) i++;
    const a = stops[i - 1], b = stops[i], k = (t - a[0]) / (b[0] - a[0]);
    c[0] = a[1] + (b[1] - a[1]) * k; c[1] = a[2] + (b[2] - a[2]) * k; c[2] = a[3] + (b[3] - a[3]) * k;
  }
  function spot(x, y, z, lon0, lat0, a, b) {
    const dl = ((Math.atan2(z, x) - lon0 + Math.PI * 3) % (Math.PI * 2)) - Math.PI, dp = Math.asin(y) - lat0;
    return (dl * Math.cos(lat0) / a) ** 2 + (dp / b) ** 2;
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(FONDO);
  const cv = renderer.domElement;
  cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y';
  el.appendChild(cv);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const toTex = cvs => { const t = new THREE.CanvasTexture(cvs); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
  const nextTick = () => new Promise(r => setTimeout(r, 0));

  async function sphereTex(w, h, fn, post) {
    const cvs = document.createElement('canvas'); cvs.width = w; cvs.height = h;
    const g = cvs.getContext('2d'), img = g.createImageData(w, h), d = img.data, c = [0, 0, 0, 255];
    let t0 = performance.now();
    for (let j = 0; j < h; j++) {
      const th = ((j + 0.5) / h) * Math.PI, y = Math.cos(th), s = Math.sin(th);
      for (let i = 0; i < w; i++) {
        const ph = (i / w) * Math.PI * 2, o = (j * w + i) * 4;
        c[3] = 255;
        fn(Math.cos(ph) * s, y, Math.sin(ph) * s, c);
        d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = c[3];
      }
      if (performance.now() - t0 > 10) { await nextTick(); if (disposed) return null; t0 = performance.now(); }
    }
    g.putImageData(img, 0, 0);
    post?.(g, w, h);
    return toTex(cvs);
  }
  function craters(g, n, max) {
    const w = g.canvas.width, h = g.canvas.height, k = w / 512;
    const e = (x, y, a, b, fill, al) => { g.globalAlpha = al; g.fillStyle = fill; for (const dx of [-w, 0, w]) { g.beginPath(); g.ellipse(x + dx, y, a, b, 0, 0, Math.PI * 2); g.fill(); } };
    for (let i = 0; i < n; i++) {
      const x = rnd() * w, y = h * (0.1 + rnd() * 0.8), r = (2 + rnd() ** 3 * max) * k, sx = 1 / Math.max(0.35, Math.sin(Math.PI * y / h));
      e(x + r * 0.3 * sx, y, r * 1.3 * sx, r * 1.05, '#fff', 0.14);
      e(x, y, r * 1.2 * sx, r, '#000', 0.3);
      e(x + r * 0.25 * sx, y + r * 0.05, r * 0.9 * sx, r * 0.7, '#fff', 0.06);
    }
    g.globalAlpha = 1;
  }
  // Anillo: el ciclo de la bomba de calor, del cálido al frío
  function ringTex(w) {
    const cvs = document.createElement('canvas'); cvs.width = cvs.height = w;
    const g = cvs.getContext('2d'), c = w / 2, r0 = (c * 1.3) / 2.1;
    g.lineWidth = 1;
    for (let r = r0; r < c; r += 0.5) {
      const rr = 1.24 + ((r - r0) / (c - r0)) * 1.03;
      let a = rr < 1.53 ? 0.22 : rr < 1.95 ? 0.85 : rr < 2.03 ? 0.04 : Math.abs(rr - 2.21) < 0.008 ? 0.05 : 0.6;
      a *= 0.7 + 0.6 * noise3(rr * 70, 0.5, 0.5);
      const k = (rr - 1.24) / 1.03;
      const R = 240 - 120 * k, G = 200 + 20 * k, B = 160 + 90 * k;
      g.strokeStyle = `rgba(${R | 0},${G | 0},${B | 0},${Math.min(1, a)})`;
      g.beginPath(); g.arc(c, c, r, 0, Math.PI * 2); g.stroke();
    }
    return toTex(cvs);
  }

  const tex = (fn, post) => w => sphereTex(w, w / 2, fn, post);
  const DEFS = [
    // 0 · Energía solar térmica — una estrella: plasma granulado y manchas
    { speed: 0.05, emissive: 1.05, map: tex((x, y, z, c) => {
      const g = fbm(x * 5 + 2, y * 5, z * 5, 5), gr = noise3(x * 46, y * 46, z * 46);
      ramp([[0, 176, 58, 8], [0.35, 236, 118, 22], [0.62, 252, 182, 52], [0.86, 255, 226, 140], [1, 255, 246, 214]], 0.56 + (g - 0.5) * 1.1 + (gr - 0.5) * 0.28, c);
      mixc(c, 120, 36, 6, smooth(1, 0.35, spot(x, y, z, 0.8, 0.22, 0.13, 0.08)) * 0.85);
      mixc(c, 120, 36, 6, smooth(1, 0.35, spot(x, y, z, 2.7, -0.28, 0.09, 0.06)) * 0.75);
    }) },
    // 1 · Calderas — corteza de basalto con grietas de brasa
    { speed: 0.09, bump: 1.4, emissive: 0.75, map: tex((x, y, z, c) => {
      const n = fbm(x * 2.4 + 5, y * 2.4, z * 2.4, 6), r = 1 - Math.abs(2 * fbm(x * 4.2 + 1, y * 4.2, z * 4.2, 5) - 1);
      ramp([[0, 18, 14, 14], [0.5, 40, 30, 27], [1, 74, 56, 48]], n, c);
      mixc(c, 235, 92, 22, smooth(0.8, 0.95, r));
      mixc(c, 255, 206, 120, smooth(0.93, 1, r) * 0.85);
    }, g => craters(g, 24, 6)) },
    // 2 · Pellets y biomasa — mundo de bosque, claros de madera y lagos
    { speed: 0.1, bump: 1, map: tex((x, y, z, c) => {
      const n = fbm(x * 2 + 3, y * 2, z * 2, 6), d = noise3(x * 18, y * 18, z * 18);
      ramp([[0, 22, 50, 26], [0.45, 44, 92, 36], [0.7, 96, 130, 52], [1, 152, 164, 84]], 0.5 + (n - 0.5) * 1.4 + (d - 0.5) * 0.2, c);
      mixc(c, 118, 82, 50, smooth(0.6, 0.72, noise3(x * 3 + 7, y * 3, z * 3)) * 0.7);
      mixc(c, 34, 82, 104, smooth(0.34, 0.26, n) * 0.85);
      mixc(c, 230, 236, 230, smooth(0.88, 0.94, Math.abs(y) + (noise3(x * 6, y * 6, z * 6) - 0.5) * 0.1));
    }) },
    // 3 · Radiadores eléctricos — metal con aletas
    { speed: 0.08, bump: 2.4, map: tex((x, y, z, c) => {
      const fin = 0.5 + 0.5 * Math.sin(y * 92), n = fbm(x * 3, y * 3, z * 3, 4);
      ramp([[0, 96, 104, 110], [0.5, 178, 184, 190], [1, 240, 242, 244]], 0.42 + fin * 0.34 + (n - 0.5) * 0.32, c);
      mixc(c, 214, 160, 116, smooth(0.72, 0.95, noise3(x * 4 + 2, y * 4, z * 4)) * 0.14);
    }) },
    // 4 · Suelo radiante — mapa de calor y la serpentina de tubos
    { speed: 0.1, map: tex((x, y, z, c) => {
      const lon = Math.atan2(z, x), w = fbm(x * 2, y * 2, z * 2, 4);
      ramp([[0, 116, 38, 40], [0.4, 196, 86, 48], [0.7, 234, 146, 66], [1, 250, 208, 140]], 0.5 + 0.34 * Math.sin(y * 6 + w * 3), c);
      const tubo = Math.abs(Math.sin(y * 24 + Math.sin(lon * 6) * 1.3));
      mixc(c, 255, 238, 214, smooth(0.14, 0.0, tubo) * 0.6);
    }) },
    // 5 · Aerotermia — la Tierra de su logo: su azul, sus verdes y el aire en movimiento
    { speed: 0.12, map: tex((x, y, z, c) => {
      const n = fbm(x * 1.7 + 3, y * 1.7, z * 1.7, 7), lat = Math.abs(y);
      if (n < 0.55) ramp([[0, 10, 40, 82], [0.75, 34, 102, 170], [1, 75, 167, 229]], n / 0.55, c);
      else {
        const k = (n - 0.55) / 0.45;
        c[0] = 70; c[1] = 119; c[2] = 32;
        mixc(c, 124, 176, 52, noise3(x * 10, y * 10, z * 10) * 0.7);
        mixc(c, 40, 82, 30, smooth(0.25, 0.6, k) * 0.6);
        mixc(c, 190, 176, 120, smooth(0.45, 0.62, noise3(x * 2.4 + 9, y * 2.4, z * 2.4) + (0.25 - Math.abs(lat - 0.4)) * 0.8) * 0.6);
      }
      mixc(c, 238, 244, 248, smooth(0.84, 0.9, lat + (noise3(x * 6, y * 6, z * 6) - 0.5) * 0.12));
    }),
      clouds: tex((x, y, z, c) => {
        c[0] = c[1] = c[2] = 255;
        c[3] = smooth(0.5, 0.75, fbm(x * 2.2 + 1, y * 4.5, z * 2.2, 6)) * 235;
      }) },
    // 6 · Bombas de calor — un hemisferio cálido y otro frío, y el anillo del ciclo
    { speed: 0.13, ring: true, map: tex((x, y, z, c) => {
      const yy = y + (fbm(x * 3, y * 3, z * 3, 3) - 0.5) * 0.08;
      const b = 0.5 + 0.2 * Math.sin(yy * 18) + (fbm(x * 5, y * 20, z * 5, 4) - 0.5) * 0.3;
      const cal = [0, 0, 0], fri = [0, 0, 0];
      ramp([[0, 150, 66, 38], [0.5, 222, 138, 76], [1, 250, 212, 162]], b, cal);
      ramp([[0, 24, 66, 128], [0.5, 75, 167, 229], [1, 206, 236, 250]], b, fri);
      const k = smooth(-0.3, 0.3, x + (fbm(x * 2 + 4, y * 2, z * 2, 3) - 0.5) * 0.7);
      c[0] = cal[0] + (fri[0] - cal[0]) * k; c[1] = cal[1] + (fri[1] - cal[1]) * k; c[2] = cal[2] + (fri[2] - cal[2]) * k;
    }) },
  ];

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 16 / 9, 0.1, 500);
  camera.position.z = 20;
  const key = new THREE.DirectionalLight(0xfff3e6, 3.1); key.position.set(-6, 8, 7);
  const back = new THREE.DirectionalLight(0xffffff, 1.4); back.position.set(2, 6, -6);
  scene.add(new THREE.AmbientLight(0xffffff, 0.22), key, back);

  let stars;
  {
    const NS = 2600, pos = new Float32Array(NS * 3), col = new Float32Array(NS * 3);
    for (let i = 0; i < NS; i++) {
      pos.set([(rnd() - 0.5) * 160, (rnd() - 0.5) * 95, -40 - rnd() * 50], i * 3);
      const b = 0.25 + rnd() ** 2 * 0.75; col.set([b * 0.92, b, b * (0.92 + rnd() * 0.16)], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    stars = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.3, sizeAttenuation: false, vertexColors: true }));
    scene.add(stars);
  }

  const VS = 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
  const HALO_FS = 'uniform vec3 color; uniform float strength; varying vec3 vN; varying vec3 vV; void main(){ float t = clamp(-dot(vN, vV) / 0.55, 0.0, 1.0); gl_FragColor = vec4(color, pow(t, 3.0) * strength * 0.9);\n#include <colorspace_fragment>\n}';
  const RIM_FS = 'uniform vec3 color; uniform float strength; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0); gl_FragColor = vec4(color, f * strength * 0.65);\n#include <colorspace_fragment>\n}';
  const glowMat = (fs, side, color) => new THREE.ShaderMaterial({
    vertexShader: VS, fragmentShader: fs, side, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { color: { value: new THREE.Color(color) }, strength: { value: 0 } },
  });

  const sphere = new THREE.SphereGeometry(1, 96, 48);
  const items = DEFS.map((def, i) => {
    const g = new THREE.Group(), tilt = new THREE.Group(), body = new THREE.Group();
    g.add(tilt); tilt.add(body);
    g.scale.setScalar(0.0001); g.visible = false;
    const spin = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ roughness: 1 }));
    body.add(spin);
    const it = { i, def, g, tilt, spin, d: 0, vel: 0, painted: false, hw: def.ring ? 1.6 : 1, haloK: def.emissive ? 1.5 : 1 };
    if (def.clouds) {
      it.clouds = new THREE.Mesh(sphere, new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, roughness: 1 }));
      it.clouds.scale.setScalar(1.012); it.clouds.visible = false; body.add(it.clouds);
    }
    if (def.ring) {
      it.ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 2.1, 160), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      it.ring.rotation.x = Math.PI / 2 - 0.3; it.ring.visible = false; body.add(it.ring);
      body.rotation.z = 0.45;
    }
    const col = MUNDOS[i].halo;
    it.halo = new THREE.Mesh(sphere, glowMat(HALO_FS, THREE.BackSide, col)); it.halo.scale.setScalar(def.emissive ? 1.3 : 1.22);
    it.rim = new THREE.Mesh(sphere, glowMat(RIM_FS, THREE.FrontSide, col)); it.rim.scale.setScalar(1.005);
    tilt.add(it.halo, it.rim);
    scene.add(g);
    return it;
  });

  const visH = 2 * 20 * Math.tan(THREE.MathUtils.degToRad(15));
  let visW = visH * ((el.clientWidth / el.clientHeight) || 16 / 9);
  function slot(d) {
    const H = visH, W = visW, a = Math.abs(d), s = Math.sign(d);
    if (W / H <= 0.8) {
      const Rc = Math.min(0.42 * H, 0.42 * W), Rs = Math.min(0.22 * H, 0.17 * W);
      if (a === 0) return [0, 0.2 * H - Rc, 0, Rc];
      if (a === 1) return [s * (0.5 * W - 0.35 * Rs), 0.154 * H, -2, Rs];
      return [s * (0.5 * W + 1.8 * Rs + (a - 2) * Rs), 0.154 * H, -3, Rs * 0.8];
    }
    const Rc = Math.min(0.42 * H, 0.28 * W), Rs = Math.min(0.22 * H, 0.15 * W);
    if (a === 0) return [0, -0.5 * H + 0.35 * Rc, 0, Rc];
    if (a === 1) return [s * (0.5 * W - 0.35 * Rs), 0.02 * H, -2, Rs];
    return [s * (0.5 * W + 1.8 * Rs + (a - 2) * Rs), 0.02 * H, -3, Rs * 0.8];
  }
  const wrapD = i => ((((i - cur) % N) + N + MEDIO) % N) - MEDIO;
  for (const it of items) {
    it.d = wrapD(it.i);
    const [x, y, z] = slot(it.d);
    it.g.position.set(x, y - (it.d === 0 ? 3 : 0), z);
  }
  function goTo(k) {
    cur = k;
    for (const it of items) {
      const nd = wrapD(it.i);
      if (Math.abs(nd) >= 2 && Math.abs(it.d) >= 1 && Math.sign(nd) !== Math.sign(it.d)) { const [x, y, z] = slot(nd); it.g.position.set(x, y, z); }
      if (nd === 0 && it.d !== 0 && !RM) it.vel = 2.2;
      it.d = nd;
    }
  }

  async function paint(it, w = 1024) {
    const m = await it.def.map(w); if (!m) return;
    const mat = it.spin.material;
    if (mat.map) mat.map.dispose();
    mat.map = m; it.res = w;
    if (it.def.bump) { mat.bumpMap = m; mat.bumpScale = it.def.bump; }
    if (it.def.emissive) { mat.emissive = new THREE.Color(0xffffff); mat.emissiveMap = m; mat.emissiveIntensity = it.def.emissive; }
    mat.needsUpdate = true;
    it.painted = true;
    if (it.clouds) { const t = await it.def.clouds(w); if (!t) return; if (it.clouds.material.map) it.clouds.material.map.dispose(); it.clouds.material.map = t; it.clouds.material.needsUpdate = true; it.clouds.visible = true; }
    if (it.ring && !it.ring.material.map) { it.ring.material.map = ringTex(1024); it.ring.material.needsUpdate = true; it.ring.visible = true; }
  }
  // Orden: el del centro en alta; después todos en baja (aparecen en un instante);
  // después el resto en alta, siempre el más cercano al sistema que se está viendo
  const prioridad = () => [0, 1, -1, 2, -2, 3, -3].map(o => (cur + o + N * 2) % N);
  (async () => {
    const c = items[cur];
    await paint(c, 1024); if (disposed) return;
    onReady?.();
    for (;;) {
      const k = prioridad().find(i => !items[i].res);
      if (k === undefined) break;
      await paint(items[k], 256); if (disposed) return;
    }
    for (;;) {
      const k = prioridad().find(i => items[i].res < 1024);
      if (k === undefined) break;
      await paint(items[k], 1024); if (disposed) return;
    }
  })();

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function hit(e) {
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObjects(items.filter(it => it.g.visible).map(it => it.spin), false)[0];
    return h ? items.find(it => it.spin === h.object) : null;
  }
  let px = 0, py = 0, cx = 0, cy = 0, drag = null;
  const onDown = e => {
    onInteract?.();
    drag = { x: e.clientX, x0: e.clientX, y0: e.clientY, moved: false, touch: e.pointerType === 'touch' };
    cv.setPointerCapture?.(e.pointerId);
    if (!drag.touch && hit(e)?.d === 0) cv.style.cursor = 'grabbing';
  };
  const onMove = e => {
    if (drag) {
      const dx = e.clientX - drag.x; drag.x = e.clientX;
      if (Math.abs(e.clientX - drag.x0) > 5) drag.moved = true;
      if (!drag.touch) {
        const c = items[cur];
        c.spin.rotation.y += dx * 0.006;
        if (c.clouds) c.clouds.rotation.y += dx * 0.006;
        c.vel = RM ? 0 : dx * 0.25;
      }
      return;
    }
    const h = hit(e);
    cv.style.cursor = !h ? 'default' : h.d === 0 ? 'grab' : 'pointer';
  };
  const onUp = e => {
    if (!drag) return;
    const dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
    if (drag.touch && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) onSwipe?.(dx < 0 ? 1 : -1);
    else if (!drag.moved) { const h = hit(e); if (h && h.d !== 0) onSelect?.(h.i); }
    drag = null;
    cv.style.cursor = 'default';
  };
  const onWin = e => { px = (e.clientX / innerWidth) * 2 - 1; py = -((e.clientY / innerHeight) * 2 - 1); };
  cv.addEventListener('pointerdown', onDown);
  cv.addEventListener('pointermove', onMove);
  cv.addEventListener('pointerup', onUp);
  cv.addEventListener('pointercancel', onUp);
  addEventListener('pointermove', onWin);

  const ro = new ResizeObserver(() => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    visW = visH * camera.aspect;
  });
  ro.observe(el);

  const clock = new THREE.Clock();
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05), k = RM ? 1 : 1 - Math.exp(-dt * 3), kp = 1 - Math.exp(-dt * 2.5);
    cx += (px - cx) * kp; cy += (py - cy) * kp;
    camera.position.set(cx * parallax, cy * 0.6 * parallax, 20);
    camera.lookAt(0, 0, 0);
    if (!RM) stars.rotation.z += dt * 0.003;
    for (const it of items) {
      const [x, y, z, R] = slot(it.d), target = it.painted ? R / it.hw : 0.0001, p = it.g.position;
      p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k;
      const sc = it.g.scale.x + (target - it.g.scale.x) * k;
      it.g.scale.setScalar(sc);
      const center = it.d === 0;
      it.tilt.rotation.x += ((center ? -cy * 0.15 * parallax : 0) - it.tilt.rotation.x) * k;
      it.tilt.rotation.y += ((center ? cx * 0.25 * parallax : 0) - it.tilt.rotation.y) * k;
      const w = RM ? 0 : (it.def.speed + it.vel) * dt;
      it.spin.rotation.y += w;
      if (it.clouds) it.clouds.rotation.y += w * 1.25;
      it.vel *= Math.exp(-dt * 1.4);
      const st = (center ? 1 : Math.abs(it.d) === 1 ? 0.55 : 0) * it.haloK;
      for (const m of [it.halo, it.rim]) { const u = m.material.uniforms.strength; u.value += (st - u.value) * k; }
      it.g.visible = sc > 0.01 && Math.abs(p.x) < visW * 0.5 + 2.2 * sc * it.hw + 2;
    }
    renderer.render(scene, camera);
  }
  renderer.setAnimationLoop(frame);
  const io = new IntersectionObserver(([e]) => { renderer.setAnimationLoop(e.isIntersecting && !disposed ? frame : null); clock.getDelta(); });
  io.observe(el);

  return {
    goTo,
    setParallax: v => { parallax = RM ? 0 : v; },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      ro.disconnect(); io.disconnect();
      removeEventListener('pointermove', onWin);
      renderer.dispose();
    },
  };
}

/* =====================================================================
   Controlador de la interfaz del atlas
   ===================================================================== */
const $ = id => document.getElementById(id);
const hero = $('atlas'), stage = $('atlas-escena'), titulo = $('atlas-titulo'), panel = $('atlas-panel'), estado = $('atlas-estado');
const prevNum = $('atlas-prev-num'), nextNum = $('atlas-next-num');
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('quieto');
let cur = INICIO, dir = 1, ultimo = Date.now(), listo = false, escena = null;
const tonos = { prev: 0, next: 0 };
let sc, sctx;

function nivel(el, n, de) {
  el.querySelectorAll('i').forEach((s, k) => s.classList.toggle('lleno', k < n));
  el.setAttribute('data-de', de);
}
function render(i) {
  const m = MUNDOS[i];
  hero.style.setProperty('--acento', m.acento);
  hero.style.setProperty('--acento-brillo', m.acento + '55');
  // Título: una línea por bloque, una letra por span
  titulo.setAttribute('aria-label', m.nombre);
  titulo.style.setProperty('--escala', m.lineas.length > 1 ? Math.min(0.62, 11 / Math.max(...m.lineas.map(l => l.length))) : Math.min(1, 11 / m.nombre.length));
  titulo.replaceChildren(...m.lineas.map(l => {
    const ln = document.createElement('span'); ln.className = 'atlas__linea'; ln.setAttribute('aria-hidden', 'true');
    for (const ch of l.toUpperCase()) { const s = document.createElement('span'); s.setAttribute('data-l', ''); s.textContent = ch === ' ' ? ' ' : ch; ln.appendChild(s); }
    return ln;
  }));
  const pi = (i + N - 1) % N, ni = (i + 1) % N;
  prevNum.textContent = '← ' + pad(pi + 1);
  nextNum.textContent = pad(ni + 1) + ' →';
  $('atlas-prev-nombre').textContent = MUNDOS[pi].nombre;
  $('atlas-next-nombre').textContent = MUNDOS[ni].nombre;
  $('atlas-prev').setAttribute('aria-label', 'Sistema anterior: ' + MUNDOS[pi].nombre);
  $('atlas-next').setAttribute('aria-label', 'Sistema siguiente: ' + MUNDOS[ni].nombre);
  const cta = $('atlas-cta');
  cta.href = m.url;
  cta.querySelectorAll('[data-cta]').forEach(s => { s.textContent = 'Info ' + m.nombre; });
  // Panel: los datos de su comparativa
  $('v-eficiencia').textContent = m.eficiencia; nivel($('n-eficiencia'), NIVEL.eficiencia[m.eficiencia], 4);
  $('v-coste').textContent = m.coste; nivel($('n-coste'), NIVEL.coste[m.coste], 4);
  $('v-mantenimiento').textContent = m.mantenimiento; nivel($('n-mantenimiento'), NIVEL.mantenimiento[m.mantenimiento], 2);
  const usos = m.usos.toLowerCase();
  const u = [/calefacci/.test(usos), /refrigeraci/.test(usos), /acs/.test(usos)];
  $('v-usos').textContent = u.filter(Boolean).length;
  $('u-usos').textContent = u.filter(Boolean).length === 1 ? 'uso' : 'usos';
  document.querySelectorAll('#n-usos [data-uso]').forEach((s, k) => s.classList.toggle('lleno', u[k]));
  $('t-usos').textContent = m.usos;
  $('v-renovable').textContent = m.renovable;
  $('t-renovable').textContent = m.renovableNota;
  $('n-renovable').style.setProperty('--r', m.renovable === 'Sí' ? 1 : m.renovable === 'No' ? 0 : 0.5);
  $('v-ideal').textContent = m.ideal;
}
function animarTexto(d) {
  const y = d > 0 ? 45 : -45;
  titulo.querySelectorAll('[data-l]').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: `translateY(${y}%)`, filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
    { duration: 900, delay: k * 40, easing: EASE, fill: 'backwards' }));
  panel.querySelectorAll('[data-v]').forEach((el, k) => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: 300 + k * 60, easing: EASE, fill: 'backwards' });
  });
}
function ir(d, o) { irA((cur + d + N) % N, d, o); }
function irA(k, d, { auto = false } = {}) {
  if (k === cur) return;
  dir = d ?? ((k - cur + N) % N <= MEDIO ? 1 : -1);
  ultimo = Date.now();
  cur = k;
  render(k);
  escena?.goTo(k);
  if (!RM) animarTexto(dir);
  if (!auto) estado.textContent = `${MUNDOS[k].nombre} · sistema ${k + 1} de ${N}`;
}
function muestrearTonos() {
  const c = stage.querySelector('canvas');
  if (!c || !c.width || !listo) return;
  const W = 120, H = Math.max(1, Math.round((W * c.height) / c.width));
  if (!sc) { sc = document.createElement('canvas'); sctx = sc.getContext('2d', { willReadFrequently: true }); }
  if (sc.width !== W || sc.height !== H) { sc.width = W; sc.height = H; }
  sctx.drawImage(c, 0, 0, W, H);
  const data = sctx.getImageData(0, 0, W, H).data, b = stage.getBoundingClientRect();
  const luma = el => {
    const r = el.getBoundingClientRect(); if (!r.width) return null;
    const x0 = Math.max(0, Math.floor(((r.left - b.left) / b.width) * W)), x1 = Math.min(W - 1, Math.ceil(((r.right - b.left) / b.width) * W));
    const y0 = Math.max(0, Math.floor(((r.top - b.top) / b.height) * H)), y1 = Math.min(H - 1, Math.ceil(((r.bottom - b.top) / b.height) * H));
    let s = 0, n = 0;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const o = (y * W + x) * 4; s += 0.2126 * data[o] + 0.7152 * data[o + 1] + 0.0722 * data[o + 2]; n++; }
    return n ? s / n / 255 : null;
  };
  for (const [k, el] of [['prev', prevNum], ['next', nextNum]]) {
    const l = luma(el);
    const osc = l == null ? tonos[k] : tonos[k] ? (l < 0.42 ? 0 : 1) : (l > 0.52 ? 1 : 0);
    if (osc !== tonos[k]) { tonos[k] = osc; el.classList.toggle('oscuro', !!osc); }
  }
}

async function entrada() {
  const html = document.documentElement;
  if (!html.classList.contains('anim-atlas')) return;
  try {
    await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 500))]);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    animarTexto(+1);
  } finally { html.classList.remove('anim-atlas'); }
}

render(cur);
entrada();
for (const [id, d] of [['atlas-prev', -1], ['atlas-orb-prev', -1], ['atlas-next', 1], ['atlas-orb-next', 1]]) $(id).addEventListener('click', () => ir(d));
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable]')) return;
  const r = hero.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight * 0.5) return; // solo con el atlas a la vista
  if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1);
});
let atlasVisible = true;
new IntersectionObserver(([e]) => { atlasVisible = e.isIntersecting; if (atlasVisible) ultimo = Date.now(); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden) ultimo = Date.now(); });
setInterval(() => {
  if (!RM && atlasVisible && !document.hidden && !hero.querySelector(':focus-visible') && !panel.matches(':hover') && Date.now() - ultimo > 9000) ir(1, { auto: true });
}, 500);
setInterval(muestrearTonos, 200);
['pointerenter'].forEach(ev => panel.addEventListener(ev, () => { ultimo = Date.now(); }));

try {
  const THREE = await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');
  escena = crearAtlas(THREE, stage, {
    index: cur, parallax: 1, reducedMotion: RM,
    onSelect: k => irA(k), onSwipe: d => ir(d),
    onReady: () => { listo = true; stage.classList.add('listo'); },
    onInteract: () => { ultimo = Date.now(); },
  });
} catch (err) {
  console.warn('Anesco: no se pudo cargar la escena 3D —', err?.message ?? String(err));
  hero.classList.add('sin-webgl');
}
