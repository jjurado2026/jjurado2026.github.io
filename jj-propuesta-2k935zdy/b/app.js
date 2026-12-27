import { mil } from './mil.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const raiz = document.documentElement, menos = matchMedia('(prefers-reduced-motion: reduce)').matches, raton = matchMedia('(hover:hover) and (pointer:fine)').matches;
const fija = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), tramo = (x, a, b) => fija((x - a) / (b - a)), suave = t => t * t * (3 - 2 * t), espera = ms => new Promise(r => setTimeout(r, ms));
const OUT = 'cubic-bezier(.16,1,.3,1)', SELLO = [{ transform: 'scale(3.4)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'none', opacity: 1 }];
const alEntrar = (el, f, m = '0px 0px -22% 0px') => { const o = new IntersectionObserver(l => { if (l.some(e => e.isIntersecting)) { o.disconnect(); f(el); } }, { rootMargin: m }); o.observe(el); };

/* ---------- Medidas y desplazamiento ---------- */
const cab = $('.cab'), ZONAS = [['.fir'], ['#automatizacion', 'automatizacion'], ['#webs', 'webs'], ['#video', 'video'], ['#escalado', 'escalado'], ['.sue'], ['.res'], ['.cas', 'proyectos'], ['.pru'], ['.soc'], ['.tri'], ['.pro', 'proceso'], ['.con']].map(([s, id]) => ({ el: $(s), id }));
let W = raiz.clientWidth, H = innerHeight, Y = scrollY, antes = Y;
const mover = [], medir = [];
const arriba = e => { let y = 0; for (let n = e; n; n = n.offsetParent) y += n.offsetTop; return y; };
const mide = () => {
  W = raiz.clientWidth; H = innerHeight;
  for (const c of $$('.cap')) c.style.setProperty('--h', c.offsetHeight + 'px');
  for (const z of ZONAS) { z.y = arriba(z.el); z.tema = (z.el.matches('.anc') ? z.el.nextElementSibling : z.el).dataset.tema; }
  for (const f of medir) f(); corre();
};
const zonaEn = y => ZONAS.findLast(z => z.y <= y) || ZONAS[0];
/* activa: la sección está a la vista y la siguiente no la ha tapado */
const activa = (sel, f) => { const i = ZONAS.findIndex(z => z.el === $(sel)); let v = false; mover.push(() => { const n = ZONAS[i + 1], q = Y + H * .8 > ZONAS[i].y && Y + H * .25 < (n ? n.y : 1e9); if (q !== v) f(v = q); }); };
let pedido = 0;
const corre = () => { pedido = 0; Y = scrollY; for (const f of mover) f(); antes = Y; };
addEventListener('scroll', () => { pedido ||= requestAnimationFrame(corre); }, { passive: true });

/* Cabecera: se aparta al bajar y vuelve al subir */
const enlaces = $$('.nav a, .men nav a');
let actual;
mover.push(() => {
  if (Math.abs(Y - antes) > 2) { cab.classList.toggle('oculta', Y > antes && Y > 60); }
  cab.classList.toggle('fija', Y > 60); cab.dataset.tema = zonaEn(Y + cab.offsetHeight / 2).tema;
  const id = zonaEn(Y + H * .4).id; if (id !== actual) { actual = id; for (const a of enlaces) a.hash === '#' + id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
});
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href^="#"]'); if (!a) return; const d = document.getElementById(a.hash.slice(1)); if (!d) return; e.preventDefault(); men.open && cierra();
  scrollTo({ top: d.id === 'inicio' ? 0 : arriba(d), behavior: menos ? 'auto' : 'smooth' }); history.replaceState(null, '', a.hash);
  const h = d.matches('.anc') ? $('h2', d.nextElementSibling) : $('h2', d); if (h) { h.tabIndex = -1; h.style.outline = 'none'; h.focus({ preventScroll: true }); }
});
const men = $('.men'), bm = $('.cab__m'), cierra = () => { men.close(); };
bm.addEventListener('click', () => { men.showModal(); bm.setAttribute('aria-expanded', 'true'); raiz.style.overflow = 'hidden'; });
men.addEventListener('close', () => { bm.setAttribute('aria-expanded', 'false'); raiz.style.overflow = ''; });
$('.men__x').addEventListener('click', cierra);

/* ---------- La coreografía: proponer, proponer, decidir ---------- */
const VOCES = [[400, 100], [900, 100], [500, 200], [800, 125], [400, 160], [900, 150], [700, 100]];
const proponer = async (h, U, paso = 72, voces = VOCES) => {
  await document.fonts.ready;
  const c = h.cloneNode(true); c.removeAttribute('id'); c.setAttribute('aria-hidden', 'true'); c.classList.add('visto');
  c.style.cssText += ';position:absolute;visibility:hidden;left:0;top:0;bottom:auto;right:auto;width:max-content;height:auto;font-size:100px;transition:none'; h.after(c);
  const q = voces.map(([w, s]) => { c.style.fontWeight = w; c.style.fontStretch = s + '%'; return U / (c.offsetWidth / 100); }); c.remove();
  if (h.matches('.tt')) h.style.height = h.offsetHeight + 'px';
  for (const [i, [w, s]] of voces.entries()) { h.style.fontWeight = w; h.style.fontStretch = s + '%'; h.style.fontSize = q[i] + 'px'; await espera(paso); }
  h.classList.add('visto'); h.style.fontWeight = h.style.fontStretch = h.style.fontSize = h.style.height = '';
};
for (const h of $$('[data-p]')) menos ? h.classList.add('visto') : alEntrar(h, () => proponer(h, h.clientWidth, 64), '0px 0px -12% 0px');

/* La hoja de contactos y los anuncios pesan: se piden dos pantallas antes de llegar */
alEntrar($('#webs').nextElementSibling, () => raiz.classList.add('cerca'), '200% 0px 200% 0px');

/* La IA habla palabra a palabra; Jurado, de una vez */
for (const v of $$('.voz')) {
  const [i, j] = v.children; if (menos) { v.classList.add('dicho'); continue; }
  i.innerHTML = i.textContent.split(' ').map(p => `<span class="p">${p}</span>`).join(' ');
  alEntrar(v, async () => { for (const p of $$('.p', i)) { p.classList.add('si'); await espera(27); } await espera(120); v.classList.add('dicho'); j.animate([{ opacity: 0, transform: 'translateY(.7em)' }, { opacity: 1, transform: 'none' }], { duration: 620, easing: OUT }); }, '0px 0px -10% 0px');
}

/* ---------- Portada y muro ---------- */
const por = $('.por'), l2 = $('.por__2'), punto = $('.punto'), fir = $('.fir'), pt = $('.fir__pt'), num = $('.fir__n'), fr = $$('.fir__f p');
const entra = async () => {
  if (menos || Y > H) return l2.classList.add('visto');
  await proponer(l2, $('.por__p').clientWidth, 84, VOCES.slice(1)); punto.animate(SELLO, { duration: 460, easing: OUT });
};
const entrada = entra();
let M = null;
const mundo = () => {
  const vertical = matchMedia('(max-aspect-ratio:19/20)').matches, v = vertical ? '-m' : '', e = vertical ? W > 640 ? '-t' : '-m' : '';
  try { M = menos ? null : mil({ canvas: $('.fir__c'), vertical, movil: W < 700, aspecto: { '': 1.6, '-m': 390 / 844, '-t': .75 }[e], rutas: { mil: `media/mil${v}.webp`, vecinas: `media/vecinas${v}.webp`, elegida: `media/elegida${e}.webp` } }); } catch (e) { M = null; }
  raiz.classList.toggle('gl', !!M); raiz.classList.toggle('quieto', !M); return vertical;
};
let esV = mundo();
if (M) {
  let p = 0, dot = [0, 0, 0], rueda = 0, t0 = 0, sellado = false, pide = false;
  const carga = () => { if (!pide) { pide = true; M.carga().catch(() => { raiz.classList.replace('gl', 'quieto'); M = null; mide(); }).finally(() => { if (M) anda(); }); } };
  const meta = () => fija(Y / (fir.offsetHeight - H));
  const situa = () => { let x = punto.offsetWidth / 2, y = punto.offsetHeight / 2; for (let n = punto; n && n !== por; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; } dot = [x, y, punto.offsetWidth]; };
  medir.push(() => {
    const v = matchMedia('(max-aspect-ratio:19/20)').matches; if (v !== esV) { const c = $('.fir__c'), n = c.cloneNode(); c.replaceWith(n); esV = mundo(); pide = false; if (!M) return; if (Y > 0) carga(); }
    if (!M) return; M.mide(); situa(); p = meta(); M.pon(p); M.salta(); viste(); anda();
  });
  const viste = () => {
    const c = M.cam(), E = M.estado(), an = M.ancho, al = M.alto, x = (c.x - .5 * c.s) * an, y = (c.y - .5 * c.s) * al;
    por.style.transform = p < .001 ? 'none' : `translate(${x}px,${y}px) scale(${c.s})`; por.style.opacity = M.lista ? tramo(c.s, .23, .31) : 1; por.style.visibility = M.lista && c.s < .23 ? 'hidden' : ''; por.inert = c.s < .9;
    const d = Math.max(dot[2] * c.s, esV ? 9 : 12), ve = c.s < .6; pt.style.transform = `translate(${x + dot[0] * c.s}px,${y + dot[1] * c.s}px) scale(${ve ? d / 100 : 0})`;
    const k = p < .36 ? 0 : E.u; num.textContent = E.n.toLocaleString('es-ES', { useGrouping: 'always' }); num.style.fontWeight = Math.round(400 + 500 * k); num.style.fontStretch = 100 + 100 * k + '%';
    const q = p < .186 ? -1 : p < .425 ? 0 : p < .842 ? 1 : 2; num.classList.toggle('si', q >= 0); fr.forEach((e, i) => e.classList.toggle('si', i === q));
    if (q === 2 && !sellado) { sellado = true; punto.animate(SELLO, { duration: 520, easing: OUT }); } else if (q !== 2) sellado = false;
  };
  entrada.then(() => { if (M) { situa(); viste(); } });
  const cuadro = t => {
    const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const m = meta(), a = p; p += (m - p) * (1 - Math.exp(-dt * 9)); if (Math.abs(m - p) < .00006) p = m;
    M.pon(p); const vivo = M.pinta(dt); if (a !== p || vivo) viste(); rueda = (a !== p || vivo) && Y < fir.offsetHeight ? requestAnimationFrame(cuadro) : 0;
  };
  const anda = () => { if (M && !rueda && Y < fir.offsetHeight + H) { t0 = performance.now(); rueda = requestAnimationFrame(cuadro); } };
  mover.push(() => { if (!M) return; if (Y > 4) carga(); anda(); });
  if (raton) { $('.fir__s').addEventListener('pointermove', e => { if (M) { M.mira(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2, 1); anda(); } }); $('.fir__s').addEventListener('pointerleave', () => { if (M) { M.mira(0, 0, 0); anda(); } }); }
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(carga, { timeout: 2500 }));
}

/* ---------- Automatización: el tablero ---------- */
const bucle = (sel, f) => { let v = false, m = false, sig; const s = { get va() { return v && !m && !document.hidden; }, async pausa() { while (!s.va) await new Promise(r => { sig = r; }); }, async espera(ms) { let q = ms; while (q > 0) { await s.pausa(); await espera(Math.min(q, 90)); if (s.va) q -= 90; } } }; const sigue = () => { if (s.va) sig?.(); }; document.addEventListener('visibilitychange', sigue); activa(sel, q => { v = q; sigue(); }); f(s); return { quieto(q) { m = q; sigue(); } }; };
const conRaton = (el, b) => { if (raton) { el.addEventListener('pointerenter', () => b.quieto(true)); el.addEventListener('pointerleave', () => b.quieto(false)); } el.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) b.quieto(true); }); el.addEventListener('focusout', () => b.quieto(false)); };
if (!menos) {
  const tab = $('.tab'), L = $$('.fila', tab); tab.classList.add('vivo'); L.forEach((f, i) => { f.classList.add('salto'); f.style.setProperty('--i', i); }); tab.offsetHeight; L.forEach(f => f.classList.remove('salto'));
  conRaton(tab, bucle('#automatizacion', async s => {
    const FR = 4; await s.espera(500); for (let i = 0; i < FR; i++) { L[i].classList.add('ok'); await s.espera(230); } await s.espera(900);
    for (;;) {
      const f = L.shift(); L.push(f); f.style.setProperty('--i', -1); L.slice(0, -1).forEach((e, i) => e.style.setProperty('--i', i)); await s.espera(330); L[FR - 1].classList.add('ok'); await s.espera(480);
      f.classList.add('salto'); f.classList.remove('ok'); f.style.setProperty('--i', L.length - 1); f.offsetHeight; f.classList.remove('salto'); await s.espera(L[FR - 1].matches('.fila--tu') ? 1900 : 700);
    }
  }));
}

/* ---------- Diseño web: tres descartes rápidos y la buena, que es la única que se mueve ---------- */
{
  const vis = $('.vis'), I = $$('img', vis), v = $('video', vis), T = $$('li', vis), n = I.length; alEntrar(v, () => { v.poster = v.dataset.poster; }, '150% 0px');
  if (!menos) {
    let buena = false; I.forEach((e, i) => { e.style.zIndex = 9 - i; }); vis.classList.add('vivo');
    const pon = i => T.forEach((t, k) => { t.classList.toggle('si', k === i); t.classList.remove('fallo'); });
    activa('#webs', q => { if (!q) v.pause(); else if (buena) v.play().catch(() => {}); });
    conRaton(vis, bucle('#webs', async s => {
      v.preload = 'auto'; v.src = W < 700 ? v.dataset.movil : v.dataset.video; await s.espera(350);
      for (;;) {
        for (let i = 0; i < n; i++) { pon(i); await s.espera(i ? 380 : 800); T[i].classList.add('fallo'); await s.espera(850); if (i === n - 1) { buena = true; v.currentTime = 0; v.play().catch(() => {}); } I[i].classList.add('cae'); await s.espera(400); }
        pon(n); await s.espera(750); T[n].classList.add('fallo'); await s.espera(11000);
        for (let k = n - 1; k >= 0; k--) { I[k].classList.remove('cae'); I[k].animate([{ transform: 'rotateX(90deg)', opacity: 0 }, { opacity: 1, offset: .15 }, { transform: 'none', opacity: 1 }], { duration: 620, easing: OUT }); await espera(90); } await s.espera(500); buena = false; v.pause();
      }
    }));
  }
}

/* ---------- Vídeo: la lupa sobre la hoja de contactos ---------- */
{
  const hoj = $('.hoj'), hh = $('.hoj__h'), A = 3930, B = 1480, sitio = (r, c) => [(10 + c * 280 + 135) / A, (10 + r * 490 + 240) / B], ELEG = [[0, 2, 0], [1, 4, 4], [2, 5, 3], [2, 9, 2]];
  const marca = (en, [r, c]) => { const e = document.createElement('i'), [x, y] = sitio(r, c); e.className = 'hoj__x'; e.style.left = (x + 104 / A) * 100 + '%'; e.style.top = (y - 208 / B) * 100 + '%'; en.append(e); return e; };
  const M1 = ELEG.map(q => marca(hh, q));
  if (!menos) {
    M1.forEach(e => { e.hidden = true; }); hoj.classList.add('vivo'); hoj.insertAdjacentHTML('beforeend', '<div class="lup" aria-hidden="true"><div class="lup__h"><div class="lup__v"><video muted loop playsinline preload="none" src="media/reels.mp4"></video></div></div></div>');
    const lup = $('.lup'), lh = $('.lup__h'), lv = $('.lup__v'), vi = $('video', lv), M2 = ELEG.map(q => { const e = marca(lh, q); e.style.width = '2.4vw'; e.hidden = true; return e; });
    let so = 34, K = 2.6, w = 1, h = 1, r = 1, x = .3, y = .5, tx = .3, ty = .5, vx = 0, vy = 0, mano = 0, ver = -1, vivo = false, cuadros = 0, t0 = 0, vw = 1;
    medir.push(() => { so = Math.min(34, W * .024); w = hh.offsetWidth; h = hh.offsetHeight; vw = hoj.clientWidth; r = lup.offsetWidth / 2; K = w > vw + 4 ? 2 : 2.6; lh.style.width = w * K + 'px'; lh.style.height = h * K + 'px'; pone(); });
    const pone = () => { const d = w > vw + 4 ? fija(x * w - vw / 2, 0, w - vw) : 0; hh.style.transform = d ? `translateX(${-d}px)` : ''; lup.style.transform = `translate(${x * w - d - r}px,${fija(y * h, r - so, h - r + so) - r}px)`; lh.style.transform = `translate(${r - x * w * K}px,${r - y * h * K}px)`; };
    const elige = i => { if (i === ver) return; ver = i; if (i < 0) { lv.classList.remove('si'); vi.pause(); return; } const [f, c, v] = ELEG[i]; lv.style.cssText = `left:${(10 + c * 280) / A * 100}%;top:${(10 + f * 490) / B * 100}%;width:${270 / A * 100}%;height:${480 / B * 100}%`; vi.style.left = -v * 100 + '%'; vi.play().then(() => { if (ver === i) lv.classList.add('si'); }).catch(() => {}); for (const m of [M1[i], M2[i]]) if (m.hidden) { m.hidden = false; m.animate([{ transform: 'translate(-50%,-50%) scale(3.4)', opacity: 0 }, { opacity: 1, offset: .4 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 460, easing: OUT }); } };
    const cuadro = t => { const dt = Math.min(.04, (t - t0) / 1000 || .016), k = mano ? 260 : 46, z = 2 * Math.sqrt(k); t0 = t; vx += ((tx - x) * k - vx * z) * dt; vy += ((ty - y) * k - vy * z) * dt; x += vx * dt; y += vy * dt; pone(); const q = Math.abs(tx - x) + Math.abs(ty - y) + Math.abs(vx) + Math.abs(vy); cuadros = vivo && q > .0004 ? requestAnimationFrame(cuadro) : 0; };
    const anda = () => { if (!cuadros && vivo) { t0 = performance.now(); cuadros = requestAnimationFrame(cuadro); } };
    const RUTA = [[0, 5], [0, 2, 0], [1, 1], [1, 4, 1], [2, 1], [2, 5, 2], [1, 8], [2, 9, 3], [1, 12], [0, 9]];
    const b = bucle('#video', async s => { for (;;) for (const [f, c, e] of RUTA) { [tx, ty] = sitio(f, c); if (e === undefined) { elige(-1); } anda(); await s.espera(e === undefined ? 900 : 620); if (e !== undefined) { elige(e); await s.espera(3000); } } });
    activa('#video', q => { vivo = q; if (q) anda(); else { vi.pause(); ver = -1; lv.classList.remove('si'); } });
    if (raton) {
      hoj.addEventListener('pointerenter', () => { mano = 1; b.quieto(true); }); hoj.addEventListener('pointerleave', () => { mano = 0; b.quieto(false); });
      hoj.addEventListener('pointermove', e => { const q = hoj.getBoundingClientRect(); tx = fija((e.clientX - q.left) / w); ty = fija((e.clientY - q.top) / h); anda(); const c = Math.floor((tx * A - 10) / 280), f = Math.floor((ty * B - 10) / 490); elige(ELEG.findIndex(v => v[0] === f && v[1] === c)); });
    }
  } else hoj.classList.add('quieta');
}

/* ---------- Escalado: el mapa del presupuesto ---------- */
{
  const map = $('.map'), esc = $('.esc'), lab = $('.map__l'), nl = $('span', lab), G = 6;
  //            [celda del atlas, rendimiento]; la 10 es la que gana
  const D = [[0, -.1], [5, .12], [10, 1], [3, .3], [6, .42], [1, .05], [4, .02], [7, -.15], [2, .5], [8, -.3], [9, .22], [11, -.2]];
  const E = D.map(([c]) => { const e = document.createElement('div'); e.className = 'map__a' + (c === 10 ? ' map__a--g' : ''); e.style.setProperty('--x', c % 4 / 3 * 100 + '%'); e.style.setProperty('--y', (c / 4 | 0) / 2 * 100 + '%'); e.append(document.createElement('i')); map.prepend(e); return e; });
  let lw = 0, lh1 = 0, lh2 = 0, w = 1, h = 1, filas = [], p = menos ? 1 : 0, q = 0, t0 = 0, B = [], dedo = -1; const extra = D.map(() => 0);
  const pinta = () => {
    const t = 4.9 * suave(tramo(p, .06, .86)), P = D.map(([, a], i) => Math.exp(a * t + extra[i])), tot = P.reduce((a, b) => a + b, 0); let y = 0;
    const S = filas.map(f => f.reduce((a, i) => a + P[i], 0)), H2 = h - G * (filas.length - 1);
    filas.forEach((f, k) => { const ah = H2 * S[k] / tot, g = f.map(i => G * Math.min(1, P[i] / S[k] * w / 26)), A = w - g.slice(0, -1).reduce((a, b) => a + b, 0); let x = 0; f.forEach((i, j) => { const aw = A * P[i] / S[k], sx = Math.max(.0001, aw / B[i][0]), sy = Math.max(.0001, ah / B[i][1]), c = Math.max(sx, sy); E[i].style.transform = `translate(${x}px,${y}px) scale(${sx},${sy})`; E[i].firstChild.style.transform = `scale(${c / sx},${c / sy})`; if (i === 2) { lab.classList.toggle('corta', aw < lw); lab.style.transform = `translate(${x}px,${Math.max(0, y + ah - (aw < lw ? lh2 : lh1))}px)`; } x += aw + g[j]; }); y += ah + G; });
    const v = Math.round(100 * P[2] / tot); if (nl.textContent !== String(v)) nl.textContent = v; lab.classList.toggle('si', v > 60);
  };
  const cuadro = t => { const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const m = menos ? 1 : tramo(Y, esc.y0, esc.y0 + esc.offsetHeight - H); let mv = Math.abs(m - p) > .0003; p += (m - p) * (1 - Math.exp(-dt * 8)); D.forEach((_, i) => { const o = i === dedo ? 1.5 : 0, d = o - extra[i]; if (Math.abs(d) > .002) { extra[i] += d * (1 - Math.exp(-dt * 9)); mv = true; } }); pinta(); q = mv ? requestAnimationFrame(cuadro) : 0; };
  const anda = () => { if (!q) { t0 = performance.now(); q = requestAnimationFrame(cuadro); } };
  medir.push(() => { lab.classList.add('corta'); lh2 = lab.offsetHeight; lab.classList.remove('corta'); lh1 = lab.offsetHeight; lw = lab.offsetWidth + 6; w = map.clientWidth; h = map.clientHeight; esc.y0 = arriba($('#escalado')); const n = w / h > 1.25 ? 6 : 3; filas = []; for (let i = 0; i < 12; i += n) filas.push(D.map((_, k) => k).slice(i, i + n)); if (n === 3) filas = [[0, 1, 3], [2, 4, 5], [6, 7, 8], [9, 10, 11]]; B = D.map((_, i) => i === 2 ? [w * .9, h * .9] : [w * .42, h * .6]); E.forEach((e, i) => { e.style.width = B[i][0] + 'px'; e.style.height = B[i][1] + 'px'; }); pinta(); });
  if (!menos) mover.push(() => { if (Y + H > esc.y0 && Y < esc.y0 + esc.offsetHeight) anda(); });
  if (raton) { map.addEventListener('pointermove', e => { const i = E.indexOf(e.target.closest('.map__a')); if (i !== dedo) { dedo = i; anda(); } }); map.addEventListener('pointerleave', () => { dedo = -1; anda(); }); }
}

/* ---------- ¿Te suena? ---------- */
const sue = $$('.sue__l button'), ctaS = $('#cta-suena .cta__t'); let rellena = '';
const NUM = ['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'];
for (const b of sue) b.addEventListener('click', () => { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); const n = sue.filter(x => x.getAttribute('aria-pressed') === 'true'); ctaS.textContent = !n.length ? 'Hablemos' : n.length === 1 ? 'Quiero arreglar esto' : `Quiero arreglar estas ${NUM[n.length]} cosas`; });
/* Lo marcado arriba llega al contacto escrito y con su servicio puesto; lo que marque la persona a mano no se toca */
const puestos = new Set(), voto = (x, si) => { if (x.checked === si) return; x.checked = si; x.dispatchEvent(new Event('change', { bubbles: true })); };
$('#cta-suena').addEventListener('click', () => {
  const n = sue.filter(x => x.getAttribute('aria-pressed') === 'true'), m = $('#mensaje'), toca = new Set(n.map(x => x.dataset.s));
  for (const x of $$('[name="servicio"]')) { if (toca.has(x.value)) { if (!x.checked) { puestos.add(x); voto(x, true); } } else if (puestos.delete(x)) voto(x, false); }
  if (m.value && m.value !== rellena) return; m.value = rellena = n.length ? `Me pasa esto:\n${n.map(x => '- ' + x.dataset.m).join('\n')}\n` : ''; m.rows = n.length ? n.length + 3 : 3;
});
for (const a of $$('.res__l a')) a.addEventListener('click', () => voto($$('[name="servicio"]').find(x => x.value === a.dataset.s), true));

/* ---------- Lo demás ---------- */
{
  const L = $$('.res__l li'); const uno = e => L.forEach(l => l.classList.toggle('si', l === e));
  for (const l of L) { l.addEventListener('focusin', () => uno(l)); l.addEventListener('focusout', () => uno(null)); }
  if (raton) for (const l of L) { l.addEventListener('pointerenter', () => uno(l)); l.addEventListener('pointerleave', () => uno(null)); }
  else { const o = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('si', e.isIntersecting)), { rootMargin: '-42% 0px -42% 0px' }); L.forEach(l => o.observe(l)); }
  if (raton && !menos) alEntrar($('.res__l'), async () => { for (const l of L) { if ($('.res__l li:hover')) return; uno(l); await espera(230); } uno(null); }, '0px 0px -35% 0px');
}

/* ---------- Proyectos ---------- */
{
  const C = $$('.caso'), I = C.map(c => $('.caso__i', c)), nw = $('.caso--n .caso__m'), ni = $('img', nw), P = [], A = [];
  medir.push(() => { let y = arriba($('.cas')) + $('.cas > h2').offsetHeight; C.forEach((c, i) => { P[i] = y; A[i] = Math.min(H, c.offsetHeight); y += c.offsetHeight + parseFloat(getComputedStyle(c).marginBottom); }); });
  if (!menos) mover.push(() => {
    if (Y < P[0] - H || Y > P.at(-1) + H) return;
    I.forEach((e, i) => { if (i === C.length - 1) return; const t = tramo(Y, P[i + 1] - A[i], P[i + 1]); e.style.transform = t ? `scale(${1 - .07 * t})` : ''; e.style.opacity = 1 - .6 * t; });
    ni.style.transform = `translateY(${-(ni.offsetHeight - nw.offsetHeight) * tramo(Y, P[2] - H, P[2] + H * .9)}px)`;
  });
  for (const v of $$('.caso video')) {
    alEntrar(v, () => { v.poster = v.dataset.poster; }, '150% 0px');
    if (menos) continue;
    new IntersectionObserver(([e]) => { if (e.isIntersecting && !v.src) { v.src = W < 700 ? v.dataset.movil : v.dataset.video; v.preload = 'auto'; } if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); }, { rootMargin: '40% 0px' }).observe(v);
  }
}
if (!menos) $$('.pru__b > span').forEach((l, i) => alEntrar(l, async () => { await espera(i * 40); l.classList.add('visto'); }, '0px 0px -18% 0px')); else $$('.pru__b > span').forEach(l => l.classList.add('visto'));

for (const o of $$('.ojos')) menos ? o.classList.add('visto') : alEntrar(o, () => o.classList.add('visto'), '0px 0px -30% 0px');

/* ---------- El tribunal ---------- */
{
  const F = $$('.tri figure'), J = $$('.juez'); let i = 0; const pon = n => { i = n; F.forEach((f, k) => f.classList.toggle('off', k !== n)); J.forEach((j, k) => j.setAttribute('aria-pressed', k === n)); };
  let toque = 0; J.forEach((j, k) => j.addEventListener('click', () => { pon(k); toque++; }));
  if (!menos) conRaton($('.tri__g'), bucle('.tri', async s => { for (;;) { const t = toque; await s.espera(3000 + $('p', F[i]).textContent.length * 26); if (t === toque) pon((i + 1) % F.length); } }));
}

/* ---------- Tú decides: valida de verdad; en la propuesta no envía y lo dice ---------- */
const f = $('.con__f'), aviso = $('.aviso', f), serv = $$('[name="servicio"]', f);
const fallo = (el, mal, id) => { $('#e-' + id).hidden = !mal; el?.setAttribute('aria-invalid', mal); return mal; };
const revisa = () => [[serv[0], !serv.some(s => s.checked), 'servicio'], ...['nombre', 'email', 'mensaje'].map(n => { const c = f.elements[n]; return [c, !c.value.trim() || !c.checkValidity() || (n === 'email' && !/@[^@\s]+\.[^@\s.]{2,}$/.test(c.value.trim())), n]; })];
let tocado = false;
for (const s of serv) s.addEventListener('change', () => $('.hueco').classList.toggle('si', serv.some(x => x.checked))); // el voto llena el hueco de «Tú decides»
f.addEventListener('submit', e => { e.preventDefault(); tocado = true; const r = revisa(); r.forEach(([el, mal, id]) => fallo(id === 'servicio' ? null : el, mal, id)); const p = r.find(q => q[1]); aviso.textContent = ''; if (p) return p[0].focus(); aviso.textContent = 'Decidido. Esto es una propuesta y el formulario aún no envía: en la web publicada llegará a jjuradogarciadelrio@gmail.com.'; });
f.addEventListener('input', () => { if (tocado) revisa().forEach(([el, mal, id]) => { if (!mal) fallo(id === 'servicio' ? null : el, false, id); }); });

mide(); document.fonts.ready.then(mide); addEventListener('load', mide);
let rt; addEventListener('resize', () => { if (raiz.clientWidth === W && Math.abs(innerHeight - H) < 130 && !raton) return; clearTimeout(rt); rt = setTimeout(mide, 120); });
window.B = { mide, get M() { return M; } };
