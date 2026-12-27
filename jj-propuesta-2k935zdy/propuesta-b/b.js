import { $, $$, base, turno, teclas, mientras, espera, quieto } from '../comun/base.js';

/* El punto se abre: crece con el scroll hasta llenar la pantalla de azul y, ya lleno, entra la automatización por orden. Después, cada lámina pasa por encima de la anterior */
const pila = $('.pila'), ini = $('.ini'), pto = $('.pto', ini), gota = $('.gota'), H = $$('.hoj', pila), I = H.map(h => $('.hoj__i', h)), cab = $('.cab');
if (!quieto.matches) {
  pila.classList.add('viva'); let x = 0, y = 0, a = 5, R = 1000, vh = innerHeight, p = 0; const entre = v => Math.max(0, Math.min(1, v));
  $$('header h3, header p, .inc li, .rec__t button, .rec__e, .rec ol > li', H[0]).forEach(e => { e.classList.add('toq'); e.style.setProperty('--t', [...e.parentElement.children].indexOf(e) + (e.matches('ol > li') ? 4 : e.matches('.rec *') ? 3 : e.matches('.inc *') ? 1 : 0)); });
  const mira = () => {
    p = 0; const t = pila.getBoundingClientRect().top; if (t > vh || t < -pila.offsetHeight) return;
    const e = entre(-t / (vh * .5)), r = a * (R / a) ** e; gota.style.transform = `translate(${x}px, ${y}px) scale(${r / 50})`; gota.style.setProperty('--o', entre(e * 1.25));
    ini.dataset.tema = H[0].dataset.tema = r > Math.hypot(x, y - cab.offsetHeight / 2) ? 'azul' : 'abre'; H[0].classList.toggle('llena', e > .97);
    H.forEach((h, i) => { if (!H[i + 1]) return; const q = entre(1 - H[i + 1].getBoundingClientRect().top / vh); I[i].style.transform = q ? `translateY(${-q * vh * .09}px)` : ''; });
  };
  const pide = () => { p ||= requestAnimationFrame(mira); };
  const mide = () => { vh = innerHeight; const s = ini.getBoundingClientRect(), o = pto.getBoundingClientRect(); x = o.left + o.width / 2 - s.left; y = o.top + o.height / 2 - s.top; a = o.width / 2; R = Math.hypot(Math.max(x, s.width - x), Math.max(y, s.height - y)) + 6; H.forEach(h => h.style.setProperty('--top', Math.min(0, vh - h.offsetHeight) + 'px')); mira(); };
  // con el teclado: si el foco cae en algo tapado (otra lámina encima, o el azul sin abrir del todo), se va a donde se ve
  const arriba = e => e.getBoundingClientRect().top + scrollY, ve = top => scrollTo({ top, behavior: 'instant' });
  H.forEach((h, i) => h.addEventListener('focusin', ev => requestAnimationFrame(() => { const s = H[i + 1], c = ev.target.getBoundingClientRect(), y = arriba(h.previousElementSibling); if ((i || scrollY > y - 2) && (!s || s.getBoundingClientRect().top > c.bottom)) return; ve(y + Math.max(0, Math.min(h.offsetHeight - vh, c.top - h.getBoundingClientRect().top - vh / 2))); })));
  ini.addEventListener('focusin', ev => { if (ev.target.matches(':focus-visible')) requestAnimationFrame(() => { if (scrollY > arriba(pila) + 40) ve(arriba(pila)); }); });
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', mide); const ro = new ResizeObserver(mide); H.forEach(h => ro.observe(h)); document.fonts?.ready.then(mide); mide();
}
base();

/* Portada: las cuatro ventanas se abren una detrás de otra y cada una hace su trabajo mientras se ve */
{
  const z = $('.vens'); mientras(z, si => z.classList.toggle('anda', si));
  Promise.race([Promise.all($$('img', z).map(m => m.decode().catch(() => {}))), espera(1600)]).then(() => z.classList.add('abre'));
}

/* ¿Te suena?: primero el problema; cuando el punto se abre, resuelto */
{
  const sec = $('.dol'), vit = $('.vit'), N = $$('.nota', vit), L = $$('.dol__l li'), n = N.length; let i = -1, mano = null;
  const pon = k => { i = k; L.forEach((e, j) => e.classList.toggle('es', j === k)); N.forEach((e, j) => { e.classList.toggle('es', j === k); e.classList.remove('luce'); }); vit.classList.remove('luz'); }, luz = () => { N[i].classList.add('luce'); vit.classList.add('luz'); };
  if (quieto.matches) { pon(0); luz(); L.forEach((e, k) => e.addEventListener('pointerenter', () => { pon(k); luz(); })); }
  else {
    const r = turno(sec, async vale => { pon(mano ?? (i + 1) % n); await espera(1250); if (!vale()) return; luz(); await espera(2350); while (vale() && mano === i) await espera(200); }, .3);
    L.forEach((e, k) => { e.addEventListener('pointerenter', p => { if (p.pointerType !== 'mouse') return; mano = k; if (k !== i) r.otra(); }); e.addEventListener('pointerleave', () => { mano = null; }); });
  }
  mientras(sec, si => vit.classList.toggle('anda', si));
}

/* Automatización: el punto sale de la pestaña, va de herramienta en herramienta mientras la frase se enciende, y acaba siendo su punto final */
{
  const z = $('.rec'), P = $$('.rec__p', z), B = $$('[role="tab"]', z); let i = 0, fijo = false, encima = false;
  const pon = k => { i = k; P.forEach((e, j) => e.classList.toggle('es', j === k)); B.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; }); };
  if (quieto.matches) { B.forEach((b, k) => b.addEventListener('click', () => pon(k))); teclas(B, pon); }
  else {
    const sitio = e => { let x = e.offsetWidth / 2, y = e.offsetHeight / 2; for (; e && e !== z; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
    const r = turno(z, async vale => {
      while (vale() && !$('.hoj--auto.llena')) await espera(120); if (!vale()) return;
      const p = P[i], l = $$('ol > li', p), a = (e, s = 1) => { const [x, y] = sitio(e); p.style.setProperty('--x', x - p.offsetLeft + 'px'); p.style.setProperty('--y', y - p.offsetTop + 'px'); p.style.setProperty('--z', s); };
      p.classList.remove('viaja', 'fin'); l.forEach(e => e.classList.remove('va', 'hecho')); a(B[i], .5); await espera(500); if (!vale()) return; void p.offsetWidth; p.classList.add('viaja');
      for (const e of l) { a($('.fr__i', e)); e.classList.add('va'); await espera(610); if (!vale()) return; e.classList.add('hecho'); await espera(660); if (!vale()) return; }
      const f = $('.pto', p); a(f, f.offsetWidth / 24); await espera(740); if (!vale()) return; p.classList.add('fin');
      await espera(3200); while (vale() && (encima || fijo)) await espera(300); if (vale()) pon((i + 1) % P.length);
    }, .3);
    const elige = k => { fijo = true; pon(k); r.otra(); }; B.forEach((b, k) => b.addEventListener('click', () => elige(k))); teclas(B, elige);
    for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) z.addEventListener(e, q => { if (q.pointerType && q.pointerType !== 'mouse') return; encima = v; });
  }
}

/* Anuncios: los que no venden se apagan y los que sí reciben la inversión */
{
  const el = $('.car'), l = $$('li', el);
  if (quieto.matches) l.forEach(e => e.classList.add('fin'));
  else turno(el, async vale => { l.forEach(e => e.classList.remove('fin')); await espera(1500); for (const e of l) { if (!vale()) return; e.classList.add('fin'); await espera(560); } await espera(4600); });
}

/* También: con el dedo, el punto se abre en el servicio que pasa por el centro */
if (matchMedia('(hover: none) and (max-width: 700px)').matches) { const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('es', e.isIntersecting)), { rootMargin: '-50% 0px -50% 0px' }); $$('.filas li').forEach(e => io.observe(e)); }

/* Testimonios: habla uno y se turnan. Con el ratón o el foco encima se paran, y si eliges a alguien, se queda */
{
  const z = $('.voz'), P = $$('.voz__p', z), B = $$('[role="tab"]', z); let i = 0, fijo = false, encima = false;
  const pon = k => { if (k === i) return; P[k].classList.add('entra'); void P[k].offsetWidth; P[i].classList.remove('es'); P[k].classList.remove('entra'); P[k].classList.add('es'); i = k; B.forEach((b, j) => { b.setAttribute('aria-selected', j === k); b.tabIndex = j === k ? 0 : -1; }); };
  const elige = k => { fijo = true; pon(k); }; B.forEach((b, k) => b.addEventListener('click', () => elige(k))); teclas(B, elige);
  for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) z.addEventListener(e, q => { if (q.pointerType && q.pointerType !== 'mouse') return; encima = v; });
  if (!quieto.matches) turno(z, async vale => { await espera(P[i].textContent.length * 32); while (vale() && (encima || fijo)) await espera(300); if (vale()) pon((i + 1) % P.length); }, .4);
}
