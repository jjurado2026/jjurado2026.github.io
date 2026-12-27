/* Lo que comparten las dos propuestas */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const quieto = matchMedia('(prefers-reduced-motion: reduce)');
export const espera = ms => new Promise(r => setTimeout(r, ms));
export function mientras(el, fn, margen = '0px', umbral = 0) { new IntersectionObserver(e => fn(e.at(-1).isIntersecting), { rootMargin: margen, threshold: umbral }).observe(el); }
export function alEntrar(els, fn, margen = '0px 0px -12% 0px') {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margen }); els.forEach(e => io.observe(e));
}

function cabecera() {
  const cab = $('.cab'), menu = $('.menu'), temas = $$('[data-tema]'), enl = $$('.cab nav a');
  const mira = () => {
    const m = cab.offsetHeight / 2; cab.classList.toggle('fuera', scrollY > 24);
    const s = temas.filter(e => { const r = e.getBoundingClientRect(); return r.top <= m && r.bottom > m; }).at(-1); if (s) cab.dataset.en = s.dataset.tema;
    let aqui = null; for (const a of enl) { const d = $(a.hash); if (d && d.getBoundingClientRect().top < innerHeight * .4) aqui = a; } if ($('#contacto').getBoundingClientRect().top < innerHeight * .4) aqui = null;
    for (const a of enl) a === aqui ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
  };
  let p = 0; const pide = () => { p ||= requestAnimationFrame(() => { p = 0; mira(); }); }; addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); mira();
  const abre = si => { cab.classList.toggle('abierta', si); menu.setAttribute('aria-expanded', si); $('.oculto', menu).textContent = si ? 'Cerrar el menú' : 'Menú'; document.documentElement.style.overflow = si ? 'hidden' : ''; for (const e of $$('main, .pie')) e.inert = si; };
  menu.addEventListener('click', () => abre(!cab.classList.contains('abierta')));
  cab.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('abierta')) { abre(false); menu.focus(); } });
  matchMedia('(min-width: 1021px)').addEventListener('change', e => { if (e.matches) abre(false); });
}

/* Un turno que se repite mientras se ve. fn recibe `vale()`: falso si hay que dejarlo */
export function turno(el, fn, umbral = .25) {
  let ve = false, n = 0; const arranca = async () => { const yo = ++n, vale = () => ve && yo === n; while (vale()) await fn(vale); };
  mientras(el, si => { if (si === ve) return; ve = si; si ? arranca() : n++; }, '0px', umbral);
  return { otra: () => { n++; if (ve) arranca(); } };
}

/* La tarjeta de la portada: cada paso se cumple y se pasa al siguiente servicio */
function ejemplos(el) {
  const s = $$('.eje__s', el), t = $$('[role="tab"]', el), L = s.map(p => $$('ol li', p)), V = s.map(p => $('.ver', p)), S = 2800, dura = e => +e.dataset.ms || 640, D = L.map((l, k) => V[k] ? 8200 : l.length ? l.reduce((a, e) => a + dura(e) + 240, 420) + S : 7000); let i = 0, fijo = false, encima = false;
  const pon = k => { i = k; s.forEach((e, j) => { e.classList.toggle('es', j === k); }); t.forEach((e, j) => { e.setAttribute('aria-selected', j === k); e.tabIndex = j === k ? 0 : -1; }); };
  if (quieto.matches) { L.forEach((l, k) => V[k] ? crecida(V[k]) : l.forEach(e => e.classList.add('hecho'))); t.forEach((b, k) => b.addEventListener('click', () => pon(k))); return teclas(t, pon); }
  const r = turno(el, async vale => {
    const l = L[i], d = D[i]; if (!V[i]) l.forEach(e => e.classList.remove('va', 'hecho')); el.classList.remove('corre'); el.style.setProperty('--dura', d / 1000 + 's'); void el.offsetWidth; el.classList.toggle('corre', !fijo);
    if (V[i]) await version(V[i], vale, 3200);
    else { await espera(420); for (const e of l) { if (!vale()) return; e.classList.add('va'); await espera(dura(e)); if (!vale()) return; e.classList.replace('va', 'hecho'); await espera(240); } await espera(l.length ? S : d - 420); }
    while (vale() && (encima || fijo)) await espera(300); if (vale()) pon((i + 1) % s.length);
  });
  const elige = k => { fijo = true; el.classList.remove('corre'); pon(k); r.otra(); };
  t.forEach((b, k) => b.addEventListener('click', () => elige(k))); teclas(t, elige);
  el.addEventListener('pointerenter', e => { encima = e.pointerType === 'mouse'; }); el.addEventListener('pointerleave', () => { encima = false; });
  el.addEventListener('focusin', () => { encima = true; }); el.addEventListener('focusout', () => { encima = false; });
}
export function teclas(t, elige) { t.forEach((b, k) => b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); const j = (k + d + t.length) % t.length; elige(j); t[j].focus(); })); }

/* Entra un mensaje, pasa por el punto y sale hecho. Los tres, uno detrás de otro */
function flujo(el) {
  const ent = $$('.flujo__e li', el), sal = $$('.flujo__s li', el), centro = $('.flujo__c', el); if (quieto.matches) return sal.forEach(e => e.classList.add('hecho'));
  const viaja = (c, ms, vale) => new Promise(fin => {
    const w = c.ownerSVGElement.viewBox.baseVal.width, L = c.getTotalLength(), b = document.createElement('i'); b.className = 'pulso'; el.append(b); const t0 = performance.now();
    const f = t => { const q = Math.min(1, (t - t0) / ms), e = q < .5 ? 2 * q * q : 1 - (2 - 2 * q) ** 2 / 2, pt = c.getPointAtLength(L * e), z = el.clientWidth / w; b.style.transform = `translate(${pt.x * z}px,${pt.y * z}px)`; if (q < 1 && vale()) requestAnimationFrame(f); else { b.remove(); fin(); } }; requestAnimationFrame(f);
  });
  turno(el, async vale => {
    const c = $$('path', $$('svg', el).find(s => getComputedStyle(s).display !== 'none')); sal.forEach(e => e.classList.remove('hecho')); await espera(700);
    for (let k = 0; k < 3; k++) {
      if (!vale()) return; ent[k].classList.add('toca'); await espera(260); await viaja(c[k], 620, vale); if (!vale()) return ent[k].classList.remove('toca');
      centro.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' }); ent[k].classList.remove('toca');
      await espera(140); await viaja(c[3 + k], 620, vale); if (!vale()) return; sal[k].classList.add('hecho'); await espera(420);
    }
    await espera(3400);
  });
}

/* El montaje se mueve con el vídeo de verdad */
function montaje(el) {
  const v = $('video', el), cab = $('.cabezal', el), fr = $$('[data-t]', el), pista = $('.pista__c', el), b = $('.son', el); let ve = false, D = 32;
  const marca = () => { const t = v.currentTime || 0; cab.style.transform = `translateX(${pista.clientWidth * t / D}px)`; let k = 0; fr.forEach((f, i) => { if (t >= +f.dataset.t) k = i; }); fr.forEach((f, i) => f.classList.toggle('es', i === k)); };
  const f = () => { marca(); if (ve) requestAnimationFrame(f); };
  mientras($('.mont__v', el), si => { ve = si; if (si) { if (!v.src) { v.src = v.dataset.src; v.muted = true; } if (!quieto.matches) { v.play().catch(() => {}); requestAnimationFrame(f); } } else { v.pause(); if (!v.muted) suena(false); } }, '80px'); marca();
  const suena = si => { v.muted = !si; b.setAttribute('aria-pressed', si); b.setAttribute('aria-label', si ? 'Quitar el sonido' : 'Activar el sonido'); };
  b.addEventListener('click', () => { const si = v.muted; suena(si); if (si) { v.currentTime = 0; v.play().catch(() => {}); if (quieto.matches) { ve = true; requestAnimationFrame(f); } } });
}

/* Escalado: cuatro versiones de un anuncio; se apagan las que no venden y la que sí, crece */
const dice = (el, k) => $$('.ver__t span', el).forEach((e, i) => e.classList.toggle('es', i === k)), crecida = el => { el.classList.add('crece'); $$('li:not(.gana)', el).forEach(e => e.classList.add('no')); dice(el, 2); };
async function version(el, vale, fin) {
  const l = $$('li:not(.gana)', el); el.classList.remove('crece'); l.forEach(e => e.classList.remove('no')); dice(el, 0); await espera(1700); if (!vale()) return; dice(el, 1);
  for (const e of l) { if (!vale()) return; e.classList.add('no'); await espera(560); }
  await espera(700); if (!vale()) return; dice(el, 2); el.classList.add('crece'); await espera(fin);
}
function versiones(el) { quieto.matches ? crecida(el) : turno(el, vale => version(el, vale, 4600)); }

function formulario() {
  const f = $('.form'), r = $('.form__r'); if (!f) return;
  // quien llega desde «También» trae marcado «Otro servicio» y cuál es, ya escrito
  let nota = ''; $$('[data-serv]').forEach(a => a.addEventListener('click', () => { const m = $('textarea', f); $('[value="Otro servicio"]', f).checked = true; if (!m.value.trim() || m.value === nota) m.value = nota = `Me interesa: ${a.dataset.serv}. `; }));
  const mira = c => { const mal = !c.checkValidity() || !c.value.trim(), e = $('#' + c.getAttribute('aria-describedby')); c.setAttribute('aria-invalid', mal); e.hidden = !mal; return !mal; }, C = $$('[required]', f);
  C.forEach(c => c.addEventListener('blur', () => { if (c.value) mira(c); })); C.forEach(c => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') mira(c); }));
  f.addEventListener('submit', e => { e.preventDefault(); const mal = C.filter(c => !mira(c)); if (mal.length) { r.textContent = ''; return mal[0].focus(); } r.textContent = 'Todo correcto. En esta propuesta el formulario todavía no envía: en la web publicada, el mensaje me llega al correo.'; });
}

/* El cristal se aparta: la palabra se ve partida en lamas y se enfoca */
const parte = el => { if (el.classList.contains('foco')) return; const t = el.textContent.split(/(\s+)/); el.textContent = ''; for (const x of t) { if (!x.trim()) { el.append(x); continue; } const p = document.createElement('span'), r = document.createElement('span'); p.className = 'pal'; r.className = 'pal__r'; r.textContent = x; p.append(r); el.append(p); } el.classList.add('foco'); };
export function enfoca(el, { ms = 1300, paso = 24, lama = 24 } = {}) {
  parte(el); if (quieto.matches || el.dataset.enfocada) { el.classList.add('nitida'); return; } el.dataset.enfocada = 1; const fines = []; let k = 0;
  for (const p of $$('.pal', el)) {
    const r = $('.pal__r', p), em = parseFloat(getComputedStyle(p).fontSize), ex = em * .14, W = r.offsetWidth + 2 * ex, n = Math.max(5, Math.round(W / Math.max(lama, em * .3))), w = W / n, c = document.createElement('span'); c.className = 'lamas'; c.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < n; i++, k++) {
      const a = document.createElement('i'), b = document.createElement('i'), o = (i + .5) * w - ex; a.style.left = i * w + 'px'; a.style.width = w + .6 + 'px'; b.style.left = ex - i * w + 'px'; b.style.transformOrigin = `${o}px 50%`; b.textContent = r.textContent; a.append(b); c.append(a);
      fines.push(b.animate([{ transform: 'scaleX(.3)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none', opacity: 1 }], { duration: ms, delay: k * paso, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' }).finished);
    }
    p.append(c);
  }
  Promise.all(fines).catch(() => {}).then(() => { el.classList.add('nitida'); for (const l of $$('.lamas', el)) l.remove(); });
}

/* En el móvil, las filas se deslizan. Avanzan solas hasta que las tocas */
function desliza(ul) {
  if (quieto.matches) return; const m = matchMedia('(max-width: 700px)'); let suya = false, ve = false; for (const e of ['pointerdown', 'focusin', 'wheel']) ul.addEventListener(e, () => { suya = true; }, { passive: true, once: true });
  mientras(ul, si => { ve = si; }, '0px', .6);
  setInterval(() => { if (suya || !ve || !m.matches || document.hidden) return; const x = parseFloat(getComputedStyle(ul).paddingLeft), h = [...ul.children].map(e => e.offsetLeft - ul.firstElementChild.offsetLeft), s = h.find(v => v > ul.scrollLeft + 12); ul.scrollTo({ left: s === undefined || ul.scrollLeft + ul.clientWidth > ul.scrollWidth - 8 ? 0 : s, behavior: 'smooth' }); }, 4800);
}

export function base() {
  $$('.desliza[data-solo]').forEach(desliza);
  cabecera(); alEntrar($$('.en, .enc'), e => e.classList.add('ve'), '0px 0px -22% 0px'); 
  const focos = $$('h1 em, h2 em, .foc'); focos.forEach(parte); (document.fonts?.ready ?? Promise.resolve()).then(() => alEntrar(focos, e => enfoca(e, e.closest('h1') ? { ms: 1600, paso: 34 } : {}), '0px'));
  $$('[data-eje]').forEach(ejemplos); $$('[data-flujo]').forEach(flujo); $$('[data-mont]').forEach(montaje); $$('[data-ver]').forEach(versiones);
  $$('.webs').forEach(e => mientras(e, si => e.classList.toggle('anda', si))); formulario();
}
