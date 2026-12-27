/* De mil a una. Un muro de 32×32 sin las esquinas: 1.000 versiones de la portada en un solo dibujo instanciado.
   Las piezas se levantan mientras la IA propone y caen cuando Jurado descarta. La elegida es la portada de verdad. */
const N = 32, EX = 22, EY = 9, G = .035, T = Math.tan(25 * Math.PI / 180);
const hueco = (x, y) => Math.min(x, N - 1 - x) + Math.min(y, N - 1 - y) < 3;
const azar = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fija = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (x, a, b) => fija((x - a) / (b - a)), suave = t => t * t * (3 - 2 * t);

/* Interpolación monótona: pasa por todos los puntos sin rebasarlos */
const curva = P => {
  const n = P.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]);
  m[0] = 0; m[n - 1] = 0; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 2 / (1 / d[i - 1] + 1 / d[i]);
  return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * P[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * P[i + 1][1] + (t3 - t2) * h * m[i + 1]; };
};

const VS = `#version 300 es
in vec2 q; in vec2 a_p; in vec4 a_u; in vec4 a_v; in float a_e;
uniform vec2 uC, uCC; uniform float uD, uH, uAr, uProf, uTxt; uniform vec4 uR, uCrop; uniform vec3 uFoco; uniform float uSola;
out vec2 v_u; out float v_l; flat out float v_t;
void main(){
  float e = a_e * a_e * (3. - 2. * a_e), g = (1. - e) * 1.5708;
  vec3 p = vec3(q.x - .5, q.y * uH * cos(g) - uH * .5, -q.y * uH * sin(g));
  vec2 c = a_p * vec2(1. + ${G}, uH + ${G});
  p.xy += c; p.z += (dot((c - uCC) * vec2(1., .8), (c - uCC) * vec2(1., .8)) - dot(uCC * vec2(1., .8), uCC * vec2(1., .8))) * .0085 + a_v.y * uProf;
  float w = (uD - p.z) * ${T.toFixed(5)}, d = (uD - p.z);
  gl_Position = vec4(p.x - uC.x, (p.y - uC.y) * uAr, (d * 1.0002 - .1) * ${T.toFixed(5)}, w);
  vec2 s = vec2(c.x - uC.x, (c.y - uC.y) * uAr) / ((uD - a_v.y * uProf) * ${T.toFixed(5)});
  float dentro = smoothstep(.42, -.16, max(max(uR.x - s.x, s.x - uR.z), max(uR.y - s.y, s.y - uR.w)));
  float luz = mix(.86, 1.12, uFoco.z * exp(-dot((s - uFoco.xy) * vec2(1., 1. / uAr), (s - uFoco.xy) * vec2(1., 1. / uAr)) * 14.));
  v_l = uSola > .5 ? 1. : e * luz * mix(1., .07, dentro * uTxt);
  v_u = a_u.xy + a_u.zw * mix(uCrop.xy, uCrop.zw, vec2(q.x, 1. - q.y)); v_t = a_v.x;
}`;
const FS = `#version 300 es
precision mediump float; in vec2 v_u; in float v_l; flat in float v_t; out vec4 o;
uniform sampler2D uA, uB, uE; uniform highp float uSola; uniform vec3 uF;
void main(){ vec3 c = uSola > .5 ? texture(uE, v_u).rgb : vec3(v_t > .5 ? texture(uB, v_u).r : texture(uA, v_u).r); o = vec4(mix(uF, c, v_l), 1.); }`;

export function mil({ canvas, vertical, rutas, movil, aspecto }) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const comp = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const P = gl.createProgram(); gl.attachShader(P, comp(gl.VERTEX_SHADER, VS)); gl.attachShader(P, comp(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); gl.useProgram(P);
  const U = Object.fromEntries(['uC', 'uCC', 'uD', 'uH', 'uAr', 'uProf', 'uTxt', 'uR', 'uCrop', 'uFoco', 'uSola', 'uA', 'uB', 'uE', 'uF'].map(n => [n, gl.getUniformLocation(P, n)]));

  /* Piezas: la 0 es la elegida */
  const r = azar(20261227), vec = []; for (let y = -2; y <= 2; y++) for (let x = -3; x <= 3; x++) if (x || y) vec.push([x, y]);
  const cerca = vec.filter(([x, y]) => Math.abs(x) < 2 && Math.abs(y) < 2), lejos = vec.filter(v => !cerca.includes(v));
  const L = [{ x: 0, y: 0, u: [0, 0, 1, 1], t: 0, z: 0, k: 0, b: 0 }];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (hueco(x, y) || (x === EX && y === EY)) continue;
    const dx = x - EX, dy = y - EY, c = cerca.findIndex(v => v[0] === dx && v[1] === dy), l = lejos.findIndex(v => v[0] === dx && v[1] === dy);
    const u = c >= 0 ? [c % 4 / 4, (c / 4 | 0) / 4, 1 / 4, 1 / 4] : l >= 0 ? [l % 8 / 8, .5 + (l / 8 | 0) / 8, 1 / 8, 1 / 8] : [x / N, y / N, 1 / N, 1 / N];
    const d = Math.hypot(dx, dy * (vertical ? 1 : 1)), anillo = c >= 0 ? 0 : l >= 0 ? 1 : 2;
    L.push({ x: dx, y: -dy, u, t: c >= 0 || l >= 0 ? 1 : 0, z: anillo ? (r() - .5) * 2 : (r() - .5) * .5, k: anillo * 10 + r() + (anillo > 1 ? d * .018 : 0), b: Math.max(Math.abs(dx), Math.abs(dy)) + r() * 2.4 });
  }
  const n = L.length, orden = (f) => { const o = L.map((_, i) => i).sort((a, b) => f(L[a]) - f(L[b])), q = new Float32Array(n); o.forEach((i, k) => { q[i] = k; }); return q; };
  const cae = orden(p => p.k), nace = orden(p => p.b), LN = Math.log(n); // puesto en el que cae y en el que nace cada una (0 = la elegida)
  const e = new Float32Array(n), vel = new Float32Array(n).map(() => .8 + r() * .5); e[0] = 1;

  const buf = (nom, dat, tam, div, uso = gl.STATIC_DRAW) => { const b = gl.createBuffer(), a = gl.getAttribLocation(P, nom); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, dat, uso); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, tam, gl.FLOAT, false, 0, 0); gl.vertexAttribDivisor(a, div); return b; };
  buf('q', new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2, 0);
  buf('a_p', new Float32Array(L.flatMap(p => [p.x, p.y])), 2, 1); buf('a_u', new Float32Array(L.flatMap(p => p.u)), 4, 1); buf('a_v', new Float32Array(L.flatMap(p => [p.t, p.z, 0, 0])), 4, 1);
  const be = buf('a_e', e, 1, 1, gl.DYNAMIC_DRAW);

  /* Texturas: el muro es gris y va en un solo canal; la elegida, en color */
  const af = gl.getExtension('EXT_texture_filter_anisotropic'), tex = [0, 1, 2].map(i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([22, 22, 22, 255])); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; });
  gl.uniform1i(U.uA, 0); gl.uniform1i(U.uB, 1); gl.uniform1i(U.uE, 2);
  let sucio = true;
  const sube = async (i, url, maxLod) => {
    const res = await fetch(url); if (!res.ok) throw new Error(url); const b = await createImageBitmap(await res.blob(), { colorSpaceConversion: 'none' });
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    if (i < 2) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, b); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, b);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameterf(gl.TEXTURE_2D, gl.TEXTURE_MAX_LOD, maxLod); if (af) gl.texParameterf(gl.TEXTURE_2D, af.TEXTURE_MAX_ANISOTROPY_EXT, 4); b.close(); sucio = true;
  };
  gl.enable(gl.DEPTH_TEST);

  /* Cámara: s = ancho de la portada en pantallas; x, y = dónde cae su centro */
  let W = 1, H = 1, ar = 1, dpr = 1, cam, CEL, crop = [0, 0, 1, 1], cropE = [0, 0, 1, 1];
  const mide = () => {
    W = canvas.clientWidth; H = canvas.clientHeight; ar = W / H; dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); gl.viewport(0, 0, canvas.width, canvas.height);
    const rec = (a, sesgo) => { if (ar > a) { const v = a / ar; return [0, (1 - v) * sesgo, 1, (1 - v) * sesgo + v]; } const u = ar / a; return [(1 - u) / 2, 0, (1 + u) / 2, 1]; };
    crop = rec(vertical ? 45 / 96 : 1.6, .4); cropE = rec(aspecto, .5);
    const h = 1 / ar, lejosS = Math.min(1 / (N * (1 + G)), 1 / (N * (h + G) * ar)) * .985, cx = (EX - (N - 1) / 2) * (1 + G) * lejosS, cy = (EY - (N - 1) / 2) * (h + G) * lejosS * ar;
    const mg = Math.min(60, Math.max(20, W * .0278)) / W, fin = vertical ? [.56, .72 - mg, .385] : [.5, .75 - mg, .5], med = vertical ? [.25, .6, .29] : [.152, .66, .5], paso = vertical ? .31 : fin[2];
    const S = curva([[0, 0], [.025, 0], [.3, Math.log(lejosS)], [.4, Math.log(lejosS * 1.05)], [.62, Math.log(med[0])], [.78, Math.log(med[0] * 1.7)], [.9, Math.log(fin[0])], [1, Math.log(fin[0])]]);
    const X = curva([[0, .5], [.025, .5], [.3, .5 + cx], [.4, .5 + cx], [.62, med[1]], [.78, (med[1] + fin[1]) / 2], [.9, fin[1]], [1, fin[1]]]), Y = curva([[0, .5], [.025, .5], [.3, .5 + cy], [.4, .5 + cy], [.62, med[2]], [.8, paso], [.9, fin[2]], [1, fin[2]]]);
    CEL = lejosS; cam = p => ({ s: Math.exp(S(p)), x: X(p), y: Y(p) }); sucio = true;
  };
  mide();

  let p = 0, foco = [0, 0, 0], fz = 0;
  const estado = () => { const v = tramo(p, .035, .29), u = tramo(p, .42, .84); return { v, u, n: p < .36 ? Math.min(n, Math.max(1, Math.round(Math.exp(LN * v)))) : Math.max(1, Math.round(Math.exp(LN * (1 - u)))) }; };
  const pinta = dt => {
    const E = estado(), c = cam(p), viva = E.n; let mueve = false;
    for (let i = 1; i < n; i++) { const q = (p < .36 ? nace[i] : cae[i]) < viva ? 1 : 0; if (e[i] !== q) { e[i] = fija(e[i] + (q ? 1.9 : -2.5) * vel[i] * dt); mueve = true; } }
    fz += ((foco[2]) - fz) * Math.min(1, dt * 6); if (Math.abs(foco[2] - fz) > .01) mueve = true;
    if (!mueve && !sucio) return false; sucio = false;
    const h = 1 / ar, D = 1 / (2 * c.s * T), f = tramo(Math.log(c.s), 0, -1.2), g = (10 + 14 * f) / 255;
    gl.clearColor(g, g, g, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindBuffer(gl.ARRAY_BUFFER, be); gl.bufferSubData(gl.ARRAY_BUFFER, 0, e);
    gl.uniform2f(U.uC, -(c.x - .5) / c.s, (c.y - .5) / c.s * h); gl.uniform2f(U.uCC, ((N - 1) / 2 - EX) * (1 + G), (EY - (N - 1) / 2) * (h + G)); gl.uniform1f(U.uD, D); gl.uniform1f(U.uH, h); gl.uniform1f(U.uAr, ar); gl.uniform1f(U.uProf, Math.min(.9, Math.max(0, D - 1.6) * .1)); gl.uniform3f(U.uF, g, g, g);
    gl.uniform1f(U.uTxt, suave(tramo(p, .15, .2)) * (1 - suave(tramo(p, .84, .9)))); gl.uniform4f(U.uR, ...(vertical ? [-1.2, -.92, 1.2, -.02] : [-1.1, -.66, .3, .36])); gl.uniform3f(U.uFoco, foco[0], foco[1], fz);
    gl.uniform4f(U.uCrop, ...crop); gl.uniform1f(U.uSola, 0); if (listas) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n);
    gl.disable(gl.DEPTH_TEST); gl.uniform4f(U.uCrop, ...cropE); gl.uniform1f(U.uSola, 1); if (elegida) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1); gl.enable(gl.DEPTH_TEST);
    return true;
  };
  let listas = false, elegida = false;
  const carga = async () => { await sube(0, rutas.mil, movil ? 2.5 : 3); listas = true; sucio = true; await sube(1, rutas.vecinas, 4); await sube(2, rutas.elegida, 6); elegida = true; sucio = true; };
  return {
    carga, mide, pinta, cam: () => cam(p), estado, get ancho() { return W; }, get alto() { return H; }, get lejos() { return CEL; }, get lista() { return elegida; },
    pon(q) { if (q !== p) { p = q; sucio = true; } }, mira(x, y, k) { foco = [x, y, k]; if (p > .12 && p < .9) sucio = true; },
    salta() { const v = estado().n; for (let i = 1; i < n; i++) e[i] = (p < .36 ? nace[i] : cae[i]) < v ? 1 : 0; sucio = true; },
  };
}
