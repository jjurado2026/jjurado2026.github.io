import { $, $$, base, quieto, mientras } from '../comun/base.js';
base();

/* La luz en vivo de la portada */
const vista = (w, h) => { if (w > 1020) return { c: [.815 + Math.max(0, 1280 - w) * .0003, .47], rad: .44, ribs: Math.round(w / 46), refr: 2.6 }; const e = $('.eje').getBoundingClientRect(), s = $('.por').getBoundingClientRect(); return { c: [w > 700 ? .62 : .56, 1 - (e.top + e.height / 2 - s.top + 20) / h], rad: (e.height / 2 + 6) / h, ribs: Math.max(10, Math.round(w / 34)), refr: 2.4, halo: .8 }; };
const cuando = fn => document.readyState === 'complete' ? setTimeout(fn, 60) : addEventListener('load', () => setTimeout(fn, 60));
cuando(() => import('../comun/luz.js').then(({ luz }) => luz($('[data-luz="portada"]'), { vista })).catch(() => {}));

/* ¿Te suena?: la barra de luz va con lo que lees; con el ratón, con lo que señalas */
{
  const m = $('.muro'), l = $$(':scope > ul > li', m), barra = $('.muro__b', m); let aqui = -1, mano = -1, p = 0;
  const pon = k => { if (k === aqui) return; aqui = k; l.forEach((e, i) => e.classList.toggle('es', i === k)); barra.style.setProperty('--y', l[k].offsetTop + 'px'); };
  const mira = () => { p = 0; if (mano >= 0) return; const c = innerHeight * .56; let k = 0, d = 1e9; l.forEach((e, i) => { const r = e.getBoundingClientRect(), x = Math.abs(r.top + r.height / 2 - c); if (x < d) { d = x; k = i; } }); pon(k); }, pide = () => { p ||= requestAnimationFrame(mira); };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', () => { aqui = -1; pide(); }); mira();
  l.forEach((e, i) => { e.addEventListener('pointerenter', q => { if (q.pointerType === 'mouse') pon(mano = i); }); e.addEventListener('focusin', () => pon(mano = i)); }); m.addEventListener('pointerleave', () => { mano = -1; }); m.addEventListener('focusout', () => { mano = -1; });
}

/* Los cuatro pilares: el servicio que tienes delante se abre bajo su nombre y aparta a los demás */
const N = $('.pil__n'), n = $$('li:has(> h3)', N), Z = $$('.pza');
const marca = i => { let y = 0; n.forEach((e, k) => { const h = e.firstElementChild.offsetHeight; e.classList.toggle('es', k === i); e.style.setProperty('--y', y + 'px'); if (k === i) N.style.setProperty('--y', y + h / 2 - 6.5 + 'px'); y += h + (k === i ? $('.pil__t', e).offsetHeight : 0); }); };
let pil = 0; const mide = () => marca(pil); marca(0); document.fonts?.ready.then(mide); addEventListener('resize', mide);
Z.forEach((z, i) => mientras(z, si => { if (si) marca(pil = i); }, '-46% 0px -54% 0px'));

/* Casos: el que toca se abre y los de su derecha se apartan. Pasan solos; con el ratón o el foco encima, se paran */
const ul = $('.hojas'), hojas = $$('.hoja', ul); let aqui = 0, para = false, reloj = 0;
const abre = k => { aqui = k; hojas.forEach((h, i) => { h.classList.toggle('es', i === k); h.style.setProperty('--d', i > k ? 1 : 0); $('button', h).setAttribute('aria-expanded', i === k); }); };
abre(0); hojas.forEach((h, i) => $('button', h).addEventListener('click', e => { abre(i); if (!e.detail) $('a', h)?.focus({ preventScroll: true }); }));
for (const [e, v] of [['pointerenter', true], ['pointerleave', false], ['focusin', true], ['focusout', false]]) ul.addEventListener(e, () => { para = v; });
if (!quieto.matches) mientras(ul, si => { clearInterval(reloj); if (si) reloj = setInterval(() => { if (!para && !document.hidden) abre((aqui + 1) % hojas.length); }, 4600); }, '0px', .35);
