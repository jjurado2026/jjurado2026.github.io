// La luz en vivo. Debajo hay siempre una imagen fija igual: si no hay WebGL, va justa o se pide menos movimiento, se queda la imagen.
import { FRAG, VERT } from './luz.glsl.js';
const quieto = matchMedia('(prefers-reduced-motion: reduce)');
const espera = ms => new Promise(r => setTimeout(r, ms)), hueco = () => new Promise(r => 'requestIdleCallback' in window ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 160));
export async function luz(lienzo, o) {
  if (quieto.matches) return; await hueco();
  const g = lienzo.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!g) return;
  const s = (t, src) => { const x = g.createShader(t); g.shaderSource(x, src); g.compileShader(x); return x; };
  const p = g.createProgram(), par = g.getExtension('KHR_parallel_shader_compile'); g.attachShader(p, s(g.VERTEX_SHADER, VERT)); g.attachShader(p, s(g.FRAGMENT_SHADER, FRAG)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
  while (par && !g.isContextLost() && !g.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await espera(40); // compila aparte: la página no se para
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return;
  g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = {}; for (const k of ['R', 'T', 'C', 'rad', 'ribs', 'refr', 'ang', 'claro', 'grano', 'halo', 'foco', 'tope']) U[k] = g.getUniformLocation(p, k);
  let esc = o.esc ?? Math.min(devicePixelRatio || 1, 1.5), v = null, x = 0, y = 0, tx = 0, ty = 0, corre = false, antes = 0, cuadro = 0, viva = true, marcas = [];
  const mide = () => { const a = lienzo.clientWidth, b = lienzo.clientHeight; if (!a) return; v = o.vista(a, b); lienzo.width = Math.round(a * esc); lienzo.height = Math.round(b * esc); g.viewport(0, 0, lienzo.width, lienzo.height); };
  const pinta = t => {
    if (!v) return; o.cada?.(v);
    g.uniform2f(U.R, lienzo.width, lienzo.height); g.uniform1f(U.T, t % 7);
    g.uniform2f(U.C, v.c[0] + x * .05 + Math.sin(t * .23) * .018, v.c[1] - y * .06 + Math.cos(t * .19) * .022);
    g.uniform1f(U.rad, v.rad * (1 + Math.sin(t * .31) * .025)); g.uniform1f(U.ribs, v.ribs); g.uniform1f(U.refr, v.refr ?? 2.6); g.uniform1f(U.ang, v.ang ?? 0); g.uniform1f(U.claro, v.claro ?? 0); g.uniform1f(U.grano, v.grano ?? .03); g.uniform1f(U.halo, v.halo ?? 1); g.uniform1f(U.foco, v.foco ?? .5); g.uniform1f(U.tope, v.tope ?? 0);
    g.drawArrays(g.TRIANGLES, 0, 3);
  };
  // Los primeros cuadros, aún sin enseñarla, miden el equipo: si va justo, menos resolución; si va lento, se queda la imagen
  const ritmo = ms => {
    if (marcas.push(ms) < 20) return; const d = marcas.slice(4).map((m, i) => m - marcas[i + 3]).sort((a, b) => a - b)[8]; marcas = null;
    if (d > 90) { viva = false; g.getExtension('WEBGL_lose_context')?.loseContext(); return; }
    if (d > 40) { esc = Math.min(esc, .8); mide(); } lienzo.classList.add('lista');
  };
  const bucle = ms => { cuadro = 0; if (!corre || !viva) return; if (ms - antes > 30) { antes = ms; x += (tx - x) * .06; y += (ty - y) * .06; pinta(ms / 1000); } if (marcas) ritmo(ms); cuadro = requestAnimationFrame(bucle); };
  const va = si => { corre = si && !quieto.matches; if (marcas) marcas = []; if (corre && !cuadro) cuadro = requestAnimationFrame(bucle); };
  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); viva = false; lienzo.classList.remove('lista'); });
  mide();
  new ResizeObserver(() => { mide(); if (!corre && viva) pinta(0); }).observe(lienzo);
  new IntersectionObserver(e => va(e.at(-1).isIntersecting)).observe(lienzo);
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; }, { passive: true });
}
