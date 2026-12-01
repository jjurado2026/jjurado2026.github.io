/* =====================================================================
   Anesco Clima — hero «Atlas de sistemas» (v6)
   Las FOTOS de sus servicios en cuadros redondeados, en movimiento
   constante y lento: cada foto crece al llegar al centro y se hace pequeña
   al alejarse, sin pararse nunca (ni acelerones). El título se rehace letra
   a letra y todo se tiñe con el color de la que está en el centro.
   Debajo, cuatro datos de su «Comparativa de Sistemas de Calefacción».
   Flechas, tocar una foto de los lados y arrastrar siguen funcionando.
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
const N = MUNDOS.length, INICIO = 5;
const SEG_POR_FOTO = 6;               // velocidad constante: una foto cada 6 s
const VEL = 1 / SEG_POR_FOTO;
const EASE = 'cubic-bezier(.16,1,.3,1)';

const $ = id => document.getElementById(id);
const hero = $('atlas'), escena = $('atlas-escena'), titulo = $('atlas-titulo'), panel = $('atlas-panel'), estado = $('atlas-estado'), ctas = hero.querySelector('.atlas__ctas');
const fotos = [...escena.querySelectorAll('[data-mundo]')];
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('quieto');
const mod = (a, n) => ((a % n) + n) % n;

let pos = INICIO;      // posición continua del carrusel (5 = Aerotermia en el centro)
let cur = INICIO;      // la que está más cerca del centro (la que dan el título y los datos)

/* ---------- Geometría: dónde va y qué tamaño tiene cada foto según su distancia al centro ---------- */
let G = null;
function medir() {
  const W = escena.clientWidth, L = fotos[0].offsetHeight || 1;
  const retrato = matchMedia('(max-aspect-ratio: 4/5)').matches;
  G = {
    X: [0, W / 2 - L * (retrato ? 0.06 : 0.16), W / 2 + L * 0.5, W / 2 + L],
    S: [1, retrato ? 0.6 : 0.62, 0.5, 0.45],
    paso: Math.max(140, W / 2 - L * 0.16),   // píxeles de arrastre que equivalen a una foto
  };
}
const tramo = (v, a) => { const k = Math.min(2, Math.floor(a)), t = a - k; return v[k] + (v[k + 1] - v[k]) * t; };
function pintar() {
  if (!G) medir();
  fotos.forEach((f, i) => {
    let d = mod(i - pos, N); if (d > N / 2) d -= N;
    const a = Math.min(Math.abs(d), 3);
    const x = Math.sign(d) * tramo(G.X, a), s = tramo(G.S, a);
    const o = a <= 1 ? 1 : Math.max(0, 1 - (a - 1) / 0.75);
    f.style.transform = `translate3d(${x.toFixed(1)}px,0,0) scale(${s.toFixed(4)})`;
    f.style.opacity = o.toFixed(3);
    f.style.zIndex = String(10 - Math.round(a * 2));
    f.style.setProperty('--sombra', Math.min(1, a).toFixed(3));
  });
  const k = mod(Math.round(pos), N);
  if (k !== cur) {
    const dir = mod(k - cur, N) <= N / 2 ? 1 : -1;
    cur = k; render(k);
    if (!RM) animarTexto(dir);
  }
}

/* ---------- Título, botón y datos de la que está en el centro ---------- */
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
  const pi = mod(i - 1, N), ni = mod(i + 1, N);
  $('atlas-prev').setAttribute('aria-label', 'Sistema anterior: ' + MUNDOS[pi].nombre);
  $('atlas-next').setAttribute('aria-label', 'Sistema siguiente: ' + MUNDOS[ni].nombre);
  const cta = $('atlas-cta');
  cta.href = m.url;
  cta.querySelectorAll('[data-cta]').forEach(s => { s.textContent = 'Info ' + m.corto; });
  $('v-eficiencia').textContent = m.eficiencia;
  $('v-coste').textContent = m.coste;
  $('v-mantenimiento').textContent = m.mantenimiento;
  $('v-renovable').textContent = m.renovable;
  fotos.forEach((f, j) => {
    let d = mod(j - i, N); if (d > N / 2) d -= N;
    f.setAttribute('data-d', d);
    f.classList.toggle('es-centro', d === 0);
    f.setAttribute('aria-hidden', d === 0 ? 'false' : 'true');
  });
  ajustar();
}
// Si un nombre largo no cabe en el ancho, el título se reduce lo justo
function ajustar() {
  titulo.style.setProperty('--ajuste', 1);
  const libre = hero.clientWidth - 32;
  const ancho = Math.max(...[...titulo.querySelectorAll('.atlas__linea')].map(l => l.scrollWidth));
  if (ancho > libre) titulo.style.setProperty('--ajuste', (libre / ancho).toFixed(3));
}
function animarTexto(dir) {
  const y = dir > 0 ? 40 : -40;
  titulo.querySelectorAll('[data-l]').forEach((el, k) => el.animate(
    [{ opacity: 0, transform: `translateY(${y}%)` }, { opacity: 1, transform: 'none' }],
    { duration: 850, delay: k * 30, easing: EASE, fill: 'backwards' }));
  panel.querySelectorAll('[data-v]').forEach((el, k) => {
    el.getAnimations().forEach(a => a.cancel());
    el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
      { duration: 650, delay: 200 + k * 70, easing: EASE, fill: 'backwards' });
  });
}

/* ---------- Movimiento: deriva constante; las flechas y los toques llevan a una foto con un deslizamiento suave ---------- */
let tween = null, arrastre = null, visible = true, sobreBotones = false, enMarcha = false, tAntes = 0;
function irA(destino) {
  if (RM) { pos = destino; pintar(); return; }
  tween = { de: pos, a: destino, t0: performance.now(), dur: 900 };
  arrancar();
}
function ir(paso) {
  const k = mod(Math.round(pos) + paso, N);
  irA(Math.round(pos) + paso);
  estado.textContent = `${MUNDOS[k].nombre} · sistema ${k + 1} de ${N}`;
}
const quieta = () => RM || document.hidden || sobreBotones || !!hero.querySelector(':focus-visible');
function fotograma(t) {
  const dt = Math.min(0.1, (t - tAntes) / 1000); tAntes = t;
  if (tween) {
    const p = Math.min(1, (t - tween.t0) / tween.dur), e = 1 - Math.pow(1 - p, 3);
    pos = tween.de + (tween.a - tween.de) * e;
    if (p >= 1) tween = null;
  } else if (!arrastre && !quieta()) pos += VEL * dt;
  pintar();
  if (visible && !document.hidden && (!RM || tween || arrastre)) requestAnimationFrame(fotograma); else enMarcha = false;
}
function arrancar() { if (enMarcha) return; enMarcha = true; tAntes = performance.now(); requestAnimationFrame(fotograma); }

render(cur);
medir(); pintar();
hero.classList.add('continuo');
if (document.documentElement.classList.contains('anim-atlas')) {
  Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 500))])
    .then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))))
    .then(() => animarTexto(1))
    .finally(() => document.documentElement.classList.remove('anim-atlas'));
}
requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('listo')));
if (!RM) arrancar();

let anchoAntes = innerWidth;
addEventListener('resize', () => { medir(); pintar(); if (innerWidth !== anchoAntes) { anchoAntes = innerWidth; ajustar(); } });
if (document.fonts) document.fonts.ready.then(() => { ajustar(); medir(); pintar(); });

$('atlas-prev').addEventListener('click', () => ir(-1));
$('atlas-next').addEventListener('click', () => ir(1));
// Sobre los botones «Info…» y «Pedir información» se para, para que no cambie el sistema mientras se va a pulsar
ctas.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') sobreBotones = true; });
ctas.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') sobreBotones = false; });

/* Arrastrar: las fotos siguen al dedo o al ratón; al soltar, siguen su camino */
let sinClic = false;
escena.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  arrastre = { x0: e.clientX, y0: e.clientY, pos0: pos, pid: e.pointerId, activo: false };
});
escena.addEventListener('pointermove', e => {
  if (!arrastre || e.pointerId !== arrastre.pid) return;
  const mx = e.clientX - arrastre.x0, my = e.clientY - arrastre.y0;
  if (!arrastre.activo) {
    if (Math.abs(mx) > 8 && Math.abs(mx) > Math.abs(my)) { arrastre.activo = true; arrastre.pos0 = pos; arrastre.x0 = e.clientX; tween = null; escena.classList.add('arrastra'); try { escena.setPointerCapture(arrastre.pid); } catch (_) {} arrancar(); }
    else if (Math.abs(my) > 12) { arrastre = null; return; }
    return;
  }
  pos = arrastre.pos0 - mx / G.paso;
});
function soltar() {
  if (!arrastre) return;
  const fue = arrastre.activo; arrastre = null;
  escena.classList.remove('arrastra');
  if (fue) { sinClic = true; setTimeout(() => { sinClic = false; }, 60); if (RM) irA(Math.round(pos)); }
}
escena.addEventListener('pointerup', soltar);
escena.addEventListener('pointercancel', soltar);
escena.addEventListener('lostpointercapture', e => { if (e.target === escena) soltar(); });
// Tocar una foto de los lados la trae al centro
fotos.forEach((f, i) => f.addEventListener('click', () => {
  if (sinClic) return;
  let d = mod(i - pos, N); if (d > N / 2) d -= N;
  if (Math.abs(d) < 0.5) return;
  irA(Math.round(pos + d));
}));

addEventListener('keydown', e => {
  if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.target.closest('input, textarea, select, [contenteditable], [role="tab"]')) return;
  const r = hero.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight * 0.5) return;
  if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1);
});
new IntersectionObserver(([e]) => { visible = e.isIntersecting; hero.classList.toggle('fuera', !visible); if (visible && !RM) arrancar(); }).observe(hero);
document.addEventListener('visibilitychange', () => { if (!document.hidden && visible && !RM) arrancar(); });
