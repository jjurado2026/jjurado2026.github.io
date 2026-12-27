import { $, $$, quieto, espera, alEntrar, cabecera, videos, suena, formulario, pasaSolo, pestanas } from '../comun/base.js';

cabecera(); videos(); suena();

/* El punto cae al llegar a cada título: hecho */
if (!quieto.matches) for (const p of $$('.t .pt')) { p.classList.add('falta'); alEntrar(p, async () => { await espera(260); p.classList.remove('falta'); p.classList.add('bota'); }, '0px 0px -12% 0px'); }
formulario(() => { const p = $('.con .t .pt'); p.classList.remove('bota', 'falta'); void p.offsetWidth; p.classList.add('bota'); });

/* Portada: cada tira se llena una vez. Con el ratón encima, otra */
for (const c of $$('.cinta')) c.append(...[...c.children].map(e => e.cloneNode()));
for (const f of $$('.fr')) f.addEventListener('pointerenter', e => {
  if (e.pointerType !== 'mouse' || quieto.matches) return;
  const t = $('.tira', f), a = t.getAnimations({ subtree: true }).filter(x => x.effect.target !== t);
  if (!a.length || a.some(x => x.playState === 'running')) return;
  const ya = Math.min(...a.map(x => x.effect.getTiming().delay));
  for (const x of a) { x.currentTime = ya; x.play(); }
});

/* Automatización: se llega con la conversación empezada y se ve terminar */
{
  const demo = $('.demo'), casos = $$('.caso', demo), ps = ['p1', 'p2', 'p3', 'p4'], ritmo = [900, 1150, 550, 650]; let turno = 0;
  const empieza = c => { c.classList.add('pronto'); c.classList.remove(...ps); void c.offsetWidth; c.classList.remove('pronto'); };
  const sigue = async c => { const mio = ++turno; for (const [i, ms] of ritmo.entries()) { await espera(ms); if (mio !== turno) return; c.classList.add(ps[i]); } };
  if (!quieto.matches) casos.forEach(empieza);
  pestanas(demo, { dura: 7600, alPoner: c => { if (!quieto.matches) { empieza(c); sigue(c); } } });
  if (!quieto.matches) alEntrar(demo, () => { if (!turno) sigue(casos[0]); }, '0px 0px -42% 0px');
}

/* Vídeo: el abanico se abre al llegar */
alEntrar($('.abanico'), e => e.classList.add('ve'), '0px 0px -22% 0px');

/* Anuncios: quince versiones, una se queda con la inversión */
{
  const m = $('.muro'), ads = [...m.children], g = 7, orden = [3, 11, 0, 14, 6, 9, 1, 12, 4, 10, 2, 13, 5, 8];
  if (!quieto.matches) { ads.forEach(a => a.classList.remove('para', 'gana')); alEntrar(m, async () => { await espera(1100); for (const i of orden) { ads[i].classList.add('para'); await espera(95); } await espera(120); ads[g].classList.add('gana'); }, '0px 0px -30% 0px'); }
}

/* Lo demás */
pestanas($('.resto__z'), { dura: 4200, raton: true });

/* Testimonios: pasan solos */
{
  const z = $('.voces'), b = $$('.voces__q button'), q = $$('.voces blockquote'); let n = 0;
  const pon = i => { n = i; b.forEach((e, j) => e.setAttribute('aria-pressed', j === i)); q.forEach((e, j) => e.classList.toggle('es', j === i)); sigue(); };
  const sigue = pasaSolo(z, () => 3200 + q[n].textContent.length * 34, () => pon((n + 1) % q.length));
  b.forEach((e, i) => e.addEventListener('click', () => { sigue.fija(); pon(i); }));
}

/* Pasos: el círculo se llena una vez y, después, enseña el paso que señales */
{
  const bola = $('.bola'), l = $('.pasos ol'), pon = (n, marca = n) => { bola.dataset.n = n; marca ? l.dataset.n = marca : delete l.dataset.n; };
  if (!quieto.matches) {
    pon(1, 0); let listo = false;
    alEntrar(bola, async () => { pon(1); await espera(1300); pon(2); await espera(1700); pon(3); await espera(1300); pon(3, 0); listo = true; }, '0px 0px -40% 0px');
    [...l.children].forEach((e, i) => e.addEventListener('pointerenter', v => { if (listo && v.pointerType === 'mouse') pon(i + 1); }));
    l.addEventListener('pointerleave', () => { if (listo) pon(3, 0); });
  }
}
