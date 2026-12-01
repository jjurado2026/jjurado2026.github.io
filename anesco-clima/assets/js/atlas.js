/* =====================================================================
   Anesco Clima — hero «Atlas de sistemas» (v5)
   La idea del prompt «Perihelio · Atlas» (pieza grande en el centro,
   vecinas asomando por los lados, título que se rehace letra a letra, todo
   se tiñe con el color de cada uno) con las FOTOS de sus servicios en
   cuadros redondeados. Debajo, solo cuatro datos de su «Comparativa de
   Sistemas de Calefacción», literales, en una línea discreta.
   El carrusel sigue al dedo o al ratón al arrastrar.
   ===================================================================== */
const MUNDOS = [
  { nombre: 'Energía Solar Térmica', corto: 'Energía Solar', lineas: ['Energía Solar', 'Térmica'], url: 'https://www.anescoclima.com/calefaccion/energia-solar-termica/', acento: '#9fd25a', coste: 'Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', renovable: 'Sí' },
  { nombre: 'Calderas', corto: 'Calderas', lineas: ['Calderas'], url: 'https://www.anescoclima.com/calefaccion/calderas/', acento: '#ecc59c', coste: 'Moderado-Alto', eficiencia: 'Media-Alta', mantenimiento: 'Medio', renovable: 'Sí / No' },
  { nombre: 'Estufas de Pellets y Chimeneas de Biomasa', corto: 'Estufas de Pellets', lineas: ['Estufas de Pellets', 'y Chimeneas de Biomasa'], url: 'https://www.anescoclima.com/calefaccion/estufas-de-pellets/', acento: '#9fd25a', coste: 'Moderado', eficiencia: 'Alta', mantenimiento: 'Medio', renovable: 'Sí' },
  { nombre: 'Radiadores Eléctricos', corto: 'Radiadores', lineas: ['Radiadores', 'Eléctricos'], url: 'https://www.anescoclima.com/calefaccion/radiadores-electricos/', acento: '#e4e9ea', coste: 'Bajo', eficiencia: 'Media', mantenimiento: 'Bajo', renovable: 'No' },
  { nombre: 'Suelo Radiante', corto: 'Suelo Radiante', lineas: ['Suelo Radiante'], url: 'https://www.anescoclima.com/calefaccion/suelo-radiante/', acento: '#9fd25a', coste: 'Moderado-Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', renovable: 'Sí' },
  { nombre: 'Aerotermia', corto: 'Aerotermia', lineas: ['Aerotermia'], url: 'https://www.anescoclima.com/calefaccion/aerotermia/', acento: '#9fd25a', coste: 'Alto', eficiencia: 'Muy alta', mantenimiento: 'Bajo', renovable: 'Sí' },
  { nombre: 'Bombas de Calor', corto: 'Bombas de Calor', lineas: ['Bombas de Calor'], url: 'https://www.anescoclima.com/calefaccion/bombas-de-calor/', acento: '#6fbdf0', coste: 'Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', renovable: 'Sí' },
];
const N = MUNDOS.length, MEDIO = Math.floor(N / 2), INICIO = 5;
const EASE = 'cubic-bezier(.16,1,.3,1)';

const $ = id => document.getElementById(id);
const hero = $('atlas'), escena = $('atlas-escena'), titulo = $('atlas-titulo'), panel = $('atlas-panel'), estado = $('atlas-estado');
const fotos = [...escena.querySelectorAll('[data-mundo]')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('quieto');
let cur = INICIO, ultimo = Date.now();

const wrapD = i => ((((i - cur) % N) + N + MEDIO) % N) - MEDIO;
function colocar() {
  fotos.forEach((f, i) => {
    const d = wrapD(i);
    f.setAttribute('data-d', d);
    f.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
    // las fotos de los lados se cargan cuando van a hacer falta
    if (Math.abs(d) <= 2) { const img = f.querySelector('img'); if (img.loading === 'lazy') img.loading = 'eager'; }
  });
}
function render(i) {
  const m = MUNDOS[i];
  hero.style.setProperty('--acento', m.acento);
  hero.style.setProperty('--acento-brillo', m.acento + '55');
  titulo.setAttribute('aria-label', m.nombre);
  titulo.style.setProperty('--escala', m.lineas.length > 1 ? Math.min(0.6, 11.5 / Math.max(...m.lineas.map(l => l.length))) : Math.min(1, 12 / m.nombre.length));
  titulo.replaceChildren(...m.lineas.map(l => {
    const ln = document.createElement('span'); ln.className = 'atlas__linea'; ln.setAttribute('aria-hidden', 'true');
    for (const ch of l) { const s = document.createElement('span'); s.setAttribute('data-l', ''); s.textContent = ch === ' ' ? ' ' : ch; ln.appendChild(s); }
    return ln;
  }));
  const pi = (i + N - 1) % N, ni = (i + 1) % N;
  $('atlas-prev').setAttribute('aria-label', 'Sistema anterior: ' + MUNDOS[pi].nombre);
  $('atlas-next').setAttribute('aria-label', 'Sistema siguiente: ' + MUNDOS[ni].nombre);
  const cta = $('atlas-cta');
  cta.href = m.url;
  cta.querySelectorAll('[data-cta]').forEach(s => { s.textContent = 'Info ' + m.corto; });
  $('v-eficiencia').textContent = m.eficiencia;
  $('v-coste').textContent = m.coste;
  $('v-mantenimiento').textContent = m.mantenimiento;
  $('v-renovable').textContent = m.renovable;
  colocar();
  ajustar();
}
// Si un nombre largo no cabe en el ancho, el título se reduce lo justo
function ajustar() {
  titulo.style.setProperty('--ajuste', 1);
  const libre = hero.clientWidth - 32;
  const ancho = Math.max(...[...titulo.querySelectorAll('.atlas__linea')].map(l => l.scrollWidth));
  if (ancho > libre) titulo.style.setProperty('--ajuste', (libre / ancho).toFixed(3));
}
let anchoAntes = innerWidth;
addEventListener('resize', () => { if (innerWidth !== anchoAntes) { anchoAntes = innerWidth; ajustar(); } });
if (document.fonts) document.fonts.ready.then(ajustar);

function animarTexto(dir) {
  const y = dir > 0 ? 40 : -40;
  titulo.querySelectorAll('[data-l]').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: `translateY(${y}%)` }, { opacity: 1, transform: 'none' }],
    { duration: 850, delay: k * 30, easing: EASE, fill: 'backwards' }));
  panel.querySelectorAll('[data-v]').forEach((el, k) => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 650, delay: 260 + k * 70, easing: EASE, fill: 'backwards' });
  });
}
function ir(d, o) { irA((cur + d + N) % N, d, o); }
function irA(k, d, { auto = false } = {}) {
  if (k === cur) return;
  const dir = d ?? ((k - cur + N) % N <= MEDIO ? 1 : -1);
  ultimo = Date.now();
  cur = k;
  render(k);
  if (!RM) animarTexto(dir);
  if (!auto) estado.textContent = `${MUNDOS[k].nombre} · sistema ${k + 1} de ${N}`;
}

render(cur);
if (document.documentElement.classList.contains('anim-atlas')) {
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 500))])
    .then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
    .then(() => animarTexto(1))
    .finally(() => document.documentElement.classList.remove('anim-atlas'));
}
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('listo')));

for (const [id, d] of [['atlas-prev', -1], ['atlas-next', 1]]) $(id).addEventListener('click', () => ir(d));

/* Arrastrar: las fotos siguen al dedo o al ratón; al soltar, pasa de sistema si se ha arrastrado lo bastante */
let x0 = null, y0 = 0, dx = 0, arrastra = false, pid = null, sinClic = false;
escena.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  x0 = e.clientX; y0 = e.clientY; dx = 0; arrastra = false; pid = e.pointerId; ultimo = Date.now();
});
escena.addEventListener('pointermove', e => {
  if (x0 === null || e.pointerId !== pid) return;
  const mx = e.clientX - x0, my = e.clientY - y0;
  if (!arrastra) {
    if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) { arrastra = true; escena.classList.add('arrastra'); try { escena.setPointerCapture(pid); } catch (_) {} }
    else if (Math.abs(my) > 12) { x0 = null; return; }
    else return;
  }
  dx = mx;
  escena.style.setProperty('--arr', Math.round(dx * 0.9) + 'px');
  ultimo = Date.now();
});
function soltar() {
  if (x0 === null) return;
  x0 = null;
  escena.classList.remove('arrastra');
  if (arrastra) {
    const umbral = Math.min(90, escena.clientWidth * 0.12);
    if (Math.abs(dx) > umbral) ir(dx < 0 ? 1 : -1);
    escena.style.setProperty('--arr', '0px');
    sinClic = true; setTimeout(() => { sinClic = false; }, 60);
  }
  arrastra = false;
}
escena.addEventListener('pointerup', soltar);
escena.addEventListener('pointercancel', soltar);
escena.addEventListener('lostpointercapture', e => { if (e.target === escena) soltar(); });
// Tocar una foto de los lados la trae al centro
fotos.forEach((f, i) => f.addEventListener('click', () => { if (sinClic) return; const d = wrapD(i); if (d !== 0) irA(i, Math.sign(d)); }));

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable], [role="tab"]')) return;
  const r = hero.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight * 0.5) return;
  if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1);
});
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) ultimo = Date.now(); hero.classList.toggle('fuera', !visible); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden) ultimo = Date.now(); });
setInterval(() => {
  if (!RM && visible && !document.hidden && x0 === null && !hero.querySelector(':focus-visible') && !escena.matches(':hover') && Date.now() - ultimo > 8000) ir(1, { auto: true });
}, 500);
