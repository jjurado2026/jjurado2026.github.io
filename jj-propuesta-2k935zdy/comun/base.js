/* Lo que comparten las dos propuestas: cabecera, entradas, vídeos y formulario */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export const espera = ms => new Promise(r => setTimeout(r, ms));

/* Entra una vez: añade .ve al llegar a pantalla */
export function alEntrar(els, fn, margen = '0px 0px -18% 0px') {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margen });
  [].concat(els).forEach(e => e && io.observe(e));
}

/* Mientras se ve: útil para lo que se repite */
export function mientras(el, fn, margen = '0px') {
  new IntersectionObserver(es => fn(es.at(-1).isIntersecting), { rootMargin: margen }).observe(el);
}

export function cabecera() {
  const cab = $('.cab'), menu = $('.menu'), temas = $$('main > [data-tema]');
  let antes = scrollY;
  const mira = () => {
    const y = scrollY, h = cab.offsetHeight;
    const s = temas.filter(e => { const r = e.getBoundingClientRect(); return r.top <= h / 2 && r.bottom > h / 2; }).at(-1);
    if (s) { cab.dataset.en = s.dataset.cab || s.dataset.tema; cab.classList.toggle('en-hero', s.classList.contains('hero')); }
    cab.classList.toggle('fuera', y > 40);
    if (Math.abs(y - antes) > 6) { cab.classList.toggle('baja', y > antes && y > 160 && !cab.classList.contains('abierta')); antes = y; }
  };
  let pide = 0; addEventListener('scroll', () => { pide ||= requestAnimationFrame(() => { pide = 0; mira(); }); }, { passive: true });
  addEventListener('resize', mira); mira();
  const abre = si => {
    cab.classList.toggle('abierta', si); menu.setAttribute('aria-expanded', si); menu.textContent = si ? 'Cerrar' : 'Menú';
    document.documentElement.style.overflow = si ? 'hidden' : ''; for (const e of $$('main, .pie')) e.inert = si;
  };
  menu.addEventListener('click', () => abre(!cab.classList.contains('abierta')));
  cab.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { abre(false); menu.focus(); } });
  matchMedia('(min-width: 1021px)').addEventListener('change', e => { if (e.matches) abre(false); });
}

/* Vídeos: se cargan al acercarse y solo corren a la vista. data-src, y data-src-m en móvil. En una pestaña cerrada, ni cargan */
export function videos() {
  const peq = matchMedia('(max-width: 700px)').matches;
  for (const v of $$('video[data-src]')) {
    let cerca = false; const panel = v.closest('[role="tabpanel"]'); v.muted = true;
    const va = () => {
      const si = cerca && (!panel || panel.classList.contains('es'));
      if (si && !v.src) { v.src = peq && v.dataset.srcM || v.dataset.src; v.load(); }
      if (quieto.matches) return;
      si ? v.play().catch(() => {}) : v.pause();
    };
    mientras(v, si => { cerca = si; va(); }, '120px'); panel?.parentNode.addEventListener('cambia', va);
  }
  for (const b of $$('[data-sonido]')) {
    const v = $(b.dataset.sonido);
    b.addEventListener('click', () => { v.muted = !v.muted; if (!v.muted) { v.currentTime = 0; v.play().catch(() => {}); } pinta(); });
    const pinta = () => { $('span', b).textContent = v.muted ? 'Activar el sonido' : 'Quitar el sonido'; };
    mientras(v, si => { if (!si && !v.muted) { v.muted = true; pinta(); } });
  }
}

/* El mensaje crece con lo que se escribe, también donde no hay field-sizing */
const crece = c => { if (CSS.supports('field-sizing', 'content')) return; c.style.height = 'auto'; c.style.height = c.scrollHeight + 2 + 'px'; };

/* «¿Te suena?»: lo marcado llega al formulario */
export function suena() {
  const marcas = $$('[data-suena]'), boton = $('[data-quiero]'), msg = $('#mensaje'), serv = $$('[name="servicio"]');
  if (!marcas.length) return;
  let mio = '';
  const pinta = () => {
    const m = marcas.filter(c => c.checked), n = m.length, toca = new Set(m.map(c => c.dataset.suena));
    if (boton) $('span', boton).textContent = n === 0 ? 'Cuéntame qué necesitas' : n === 1 ? 'Quiero arreglar esto' : `Quiero arreglar estas ${n} cosas`;
    for (const s of serv) if (s.dataset.auto || toca.has(s.value)) { s.checked = toca.has(s.value); s.dataset.auto = s.checked ? '1' : ''; }
    const t = n ? 'Me pasa esto: ' + m.map(c => c.dataset.yo).join('; ') + '. ' : '';
    if (!msg.value.trim() || msg.value === mio) { msg.value = t; mio = t; crece(msg); }
  };
  marcas.forEach(c => c.addEventListener('change', pinta)); pinta();
}

/* Formulario: valida de verdad. En la propuesta no envía, y lo dice */
export function formulario(alAcabar) {
  const f = $('.form'); if (!f) return;
  const aviso = $('.aviso', f), serv = $$('[name="servicio"]', f);
  const revisa = () => [[serv[0], !serv.some(s => s.checked), 'servicio'], ...['nombre', 'email', 'mensaje'].map(n => {
    const c = f.elements[n]; return [c, !c.value.trim() || !c.checkValidity() || (n === 'email' && !/@[^@\s]+\.[^@\s.]{2,}$/.test(c.value.trim())), n];
  })];
  const pon = ([el, mal, id]) => { $('#e-' + id).hidden = !mal; if (id !== 'servicio') el.setAttribute('aria-invalid', mal); };
  let tocado = false; f.elements.mensaje.addEventListener('input', e => crece(e.target));
  f.addEventListener('submit', e => {
    e.preventDefault(); tocado = true; const r = revisa(); r.forEach(pon); aviso.textContent = '';
    const p = r.find(q => q[1]); if (p) return p[0].focus();
    aviso.textContent = 'Dalo por hecho. (Esto es una propuesta y aún no envía: en la web publicada llegará a jjuradogarciadelrio@gmail.com.)';
    alAcabar?.(f);
  });
  f.addEventListener('input', () => { if (tocado) revisa().forEach(r => { if (!r[1]) pon(r); }); });
}

/* Algo que pasa solo: se para con el ratón encima, con el foco y fuera de pantalla. Si alguien elige a mano, ya no se mueve más */
export function pasaSolo(zona, dura, sigue, { para = [zona], margen = '-25% 0px' } = {}) {
  let raton = false, foco = false, visto = false, fijo = false, reloj = 0;
  const pon = () => { clearTimeout(reloj); if (raton || foco || fijo || !visto || quieto.matches) return; reloj = setTimeout(sigue, typeof dura === 'function' ? dura() : dura); };
  for (const z of para) {
    z.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { raton = true; pon(); } });
    z.addEventListener('pointerleave', () => { raton = false; pon(); });
    z.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) { foco = true; pon(); } });
    z.addEventListener('focusout', () => { foco = false; pon(); });
  }
  mientras(zona, si => { visto = si; pon(); }, margen);
  pon.fija = () => { fijo = true; pon(); };
  return pon;
}

/* Pestañas: clic, flechas y, si se pide, solas */
export function pestanas(zona, { dura, alPoner, raton }) {
  const t = $$('[role="tab"]', zona), p = $$('[role="tabpanel"]', zona); let n = 0;
  const pon = (i, foco) => {
    const antes = n; n = (i + t.length) % t.length;
    t.forEach((e, j) => { e.setAttribute('aria-selected', j === n); e.tabIndex = j === n ? 0 : -1; });
    alPoner?.(p[n], p[antes]); p.forEach((e, j) => e.classList.toggle('es', j === n));
    p[n].parentNode.dispatchEvent(new Event('cambia')); if (foco) t[n].focus(); sigue();
  };
  const sigue = pasaSolo(zona, dura, () => pon(n + 1));
  t.forEach((e, i) => { e.addEventListener('click', () => { sigue.fija(); pon(i); }); if (raton) e.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse' && i !== n) pon(i); }); });
  $('[role="tablist"]', zona).addEventListener('keydown', e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); sigue.fija(); pon(n + d, true); } });
  return pon;
}
