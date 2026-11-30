/* =====================================================================
   Anesco Clima — hero «Atlas de sistemas» (v4)
   La composición del prompt «Perihelio · Atlas» (pieza grande abajo en el
   centro, vecinas asomando por los lados, título que se rehace letra a letra,
   todo se tiñe con el color de cada uno y panel de instrumentos), pero con
   las FOTOS de sus servicios en arcos en vez de planetas. Datos: su
   «Comparativa de Sistemas de Calefacción», literales.
   ===================================================================== */
const MUNDOS = [
  { nombre: 'Energía Solar Térmica', corto: 'Energía Solar', lineas: ['Energía Solar', 'Térmica'], url: 'https://www.anescoclima.com/calefaccion/energia-solar-termica/', acento: '#9fd25a',
    coste: 'Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', usos: 'Calefacción y ACS', renovable: 'Sí', renovableNota: '100% renovable', ideal: 'Hogares en climas soleados que buscan reducir el consumo eléctrico.' },
  { nombre: 'Calderas', corto: 'Calderas', lineas: ['Calderas'], url: 'https://www.anescoclima.com/calefaccion/calderas/', acento: '#ecc59c',
    coste: 'Moderado-Alto', eficiencia: 'Media-Alta', mantenimiento: 'Medio', usos: 'Calefacción y ACS', renovable: 'Sí / No', renovableNota: 'Biomasa: Sí; otros: No', ideal: 'Viviendas con suministro de gas o que prefieren un sistema tradicional.' },
  { nombre: 'Estufas de Pellets y Chimeneas de Biomasa', corto: 'Estufas de Pellets', lineas: ['Estufas de Pellets', 'y Chimeneas de Biomasa'], url: 'https://www.anescoclima.com/calefaccion/estufas-de-pellets/', acento: '#9fd25a',
    coste: 'Moderado', eficiencia: 'Alta', mantenimiento: 'Medio', usos: 'Solo Calefacción', renovable: 'Sí', renovableNota: 'Renovable', ideal: 'Espacios con fácil acceso a biomasa y almacenamiento de pellets.' },
  { nombre: 'Radiadores Eléctricos', corto: 'Radiadores', lineas: ['Radiadores', 'Eléctricos'], url: 'https://www.anescoclima.com/calefaccion/radiadores-electricos/', acento: '#e4e9ea',
    coste: 'Bajo', eficiencia: 'Media', mantenimiento: 'Bajo', usos: 'Solo Calefacción', renovable: 'No', renovableNota: 'Electricidad convencional', ideal: 'Estancias pequeñas o de uso ocasional.' },
  { nombre: 'Suelo Radiante', corto: 'Suelo Radiante', lineas: ['Suelo Radiante'], url: 'https://www.anescoclima.com/calefaccion/suelo-radiante/', acento: '#9fd25a',
    coste: 'Moderado-Alto', eficiencia: 'Alta', mantenimiento: 'Bajo', usos: 'Solo Calefacción', renovable: 'Sí', renovableNota: 'Con aerotermia/solar', ideal: 'Hogares que buscan una calefacción eficiente y sin radiadores a la vista.' },
  { nombre: 'Aerotermia', corto: 'Aerotermia', lineas: ['Aerotermia'], url: 'https://www.anescoclima.com/calefaccion/aerotermia/', acento: '#9fd25a',
    coste: 'Alto', eficiencia: 'Muy alta', mantenimiento: 'Bajo', usos: 'Calefacción, refrigeración y ACS', renovable: 'Sí', renovableNota: '100% renovable', ideal: 'Hogares que buscan una solución todo en uno para calefacción, agua caliente y refrigeración.' },
  { nombre: 'Bombas de Calor', corto: 'Bombas de Calor', lineas: ['Bombas de Calor'], url: 'https://www.anescoclima.com/calefaccion/bombas-de-calor/', acento: '#6fbdf0',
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
function nivel(el, n, de) { el.querySelectorAll('i').forEach((s, k) => s.classList.toggle('lleno', k < n)); el.setAttribute('data-de', de); }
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
  $('atlas-prev-num').textContent = pad(pi + 1);
  $('atlas-next-num').textContent = pad(ni + 1);
  $('atlas-prev-nombre').textContent = MUNDOS[pi].nombre;
  $('atlas-next-nombre').textContent = MUNDOS[ni].nombre;
  $('atlas-prev').setAttribute('aria-label', 'Sistema anterior: ' + MUNDOS[pi].nombre);
  $('atlas-next').setAttribute('aria-label', 'Sistema siguiente: ' + MUNDOS[ni].nombre);
  const cta = $('atlas-cta');
  cta.href = m.url;
  cta.querySelectorAll('[data-cta]').forEach(s => { s.textContent = 'Info ' + m.corto; });
  cta.setAttribute('aria-label', 'Información sobre ' + m.nombre);
  $('v-eficiencia').textContent = m.eficiencia; nivel($('n-eficiencia'), NIVEL.eficiencia[m.eficiencia], 4);
  $('v-coste').textContent = m.coste; nivel($('n-coste'), NIVEL.coste[m.coste], 4);
  $('v-mantenimiento').textContent = m.mantenimiento; nivel($('n-mantenimiento'), NIVEL.mantenimiento[m.mantenimiento], 2);
  const usos = m.usos.toLowerCase(), u = [/calefacci/.test(usos), /refrigeraci/.test(usos), /acs/.test(usos)];
  $('v-usos').textContent = u.filter(Boolean).length;
  $('u-usos').textContent = u.filter(Boolean).length === 1 ? 'uso' : 'usos';
  document.querySelectorAll('#n-usos [data-uso]').forEach((s, k) => s.classList.toggle('lleno', u[k]));
  $('t-usos').textContent = m.usos;
  $('v-renovable').textContent = m.renovable;
  $('t-renovable').textContent = m.renovableNota;
  $('n-renovable').style.setProperty('--r', m.renovable === 'Sí' ? 1 : m.renovable === 'No' ? 0 : 0.5);
  $('v-ideal').textContent = m.ideal;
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
document.fonts && document.fonts.ready.then(ajustar);
function animarTexto(dir) {
  const y = dir > 0 ? 40 : -40;
  titulo.querySelectorAll('[data-l]').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: `translateY(${y}%)` }, { opacity: 1, transform: 'none' }],
    { duration: 850, delay: k * 32, easing: EASE, fill: 'backwards' }));
  panel.querySelectorAll('[data-v]').forEach((el, k) => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }],
      { duration: 700, delay: 280 + k * 60, easing: EASE, fill: 'backwards' });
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
fotos.forEach((f, i) => f.addEventListener('click', () => { const d = wrapD(i); if (d !== 0) irA(i, Math.sign(d)); }));
// Arrastrar o deslizar sobre las fotos cambia de sistema
let x0 = null, y0 = 0;
escena.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; ultimo = Date.now(); });
escena.addEventListener('pointerup', e => {
  if (x0 === null) return;
  const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) ir(dx < 0 ? 1 : -1);
});
escena.addEventListener('pointercancel', () => { x0 = null; });
addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable], [role="tab"]')) return;
  const r = hero.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight * 0.5) return;
  if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1);
});
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) ultimo = Date.now(); hero.classList.toggle('fuera', !visible); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden) ultimo = Date.now(); });
panel.addEventListener('pointerenter', () => { ultimo = Date.now(); });
setInterval(() => {
  if (!RM && visible && !document.hidden && !hero.querySelector(':focus-visible') && !panel.matches(':hover') && Date.now() - ultimo > 8000) ir(1, { auto: true });
}, 500);
