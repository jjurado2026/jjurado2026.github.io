import { $, $$, quieto, alEntrar, cabecera, videos, suena, formulario, pestanas } from '../comun/base.js';

const dia = t => (t % 1440 + 1440) % 1440;
const partes = t => { t = Math.floor(dia(t)); return [`${Math.floor(t / 60)}`, ...String(t % 60).padStart(2, '0')]; };
const hm = t => { const [h, a, b] = partes(t); return `${h}:${a}${b}`; };
const pinta = (em, t) => {
  em._t = t; const p = partes(t);
  [$('i', em), ...$$('b', em)].forEach((e, i) => { if (e.textContent !== p[i]) e.textContent = p[i]; });
};
const suave = x => x < .5 ? 2 * x * x : 1 - (2 - 2 * x) ** 2 / 2;
function corre(de, a, ms, fn) {
  let t0 = 0; const paso = t => { t0 ||= t; const x = Math.min(1, (t - t0) / ms); fn(de + (a - de) * suave(x)); if (x < 1) requestAnimationFrame(paso); };
  requestAnimationFrame(paso);
}

/* Portada: se arrastra el día y cambian el cielo, la respuesta y lo que está pasando. Sola, no se mueve */
{
  const hero = $('.hero'), cielo = $('.cielo'), brillo = $('b', cielo), em = $('.hora em'), dicho = $('.hora .oculto'), resp = $$('.resp span'), esc = $$('.esc__i');
  const franja = $('.dia'), r = $('input', franja), guia = $('.guia'), raiz = document.documentElement.style;
  const bloques = $$('.dia__b i'), color = bloques.map(b => b.style.getPropertyValue('--c').trim()), PARADAS = [180, 360, 450, 600, 780, 1020, 1260];
  bloques.forEach((b, k) => b.style.setProperty('--k', k));
  const tema = h => h < 6 || h > 21 ? 'noche' : h < 9 || h > 18 ? 'azul' : h === 9 || h === 18 ? 'celeste' : h > 11 && h < 15 ? 'blanco' : 'claro';
  const cual = t => Math.max(0, PARADAS.filter(p => p <= t).length - 1); /* de madrugada, sigue contestando */
  let t = 180, hora = 3, caso = 0, W = 0, G = 0;
  const coloca = () => { const x = t / 1440 * W; franja.style.setProperty('--px', x + 'px'); franja.style.setProperty('--gx', Math.max(21, Math.min(W - G - 21, x - G / 2)) + 'px'); };
  const mide = () => { W = franja.clientWidth; G = guia.offsetWidth; coloca(); };
  const cambia = c => {
    const capa = document.createElement('i'); capa.style.background = c; brillo.before(capa);
    const viejas = $$('i', cielo).filter(e => e !== capa);
    capa.animate([{ opacity: 0 }, { opacity: 1 }], { duration: quieto.matches ? 0 : 200, easing: 'ease-out' }).finished.then(() => viejas.forEach(e => e.parentNode?.removeChild(e)));
  };
  const pon = m => {
    t = dia(m); coloca();
    const q = Math.floor(t / 15) * 15, h = Math.floor(q / 60), c = cual(q);
    if (q !== em._t) { pinta(em, q); r.value = q; r.setAttribute('aria-valuetext', `${hm(q)}. ${resp[c].textContent}`); dicho.textContent = hm(q); }
    if (h !== hora) { hora = h; hero.dataset.tema = tema(h); raiz.setProperty('--cielo', color[h]); dispatchEvent(new Event('scroll')); cambia(color[h]); }
    if (c !== caso) { caso = c; resp.forEach((e, i) => e.classList.toggle('es', i === c)); esc.forEach((e, i) => e.classList.toggle('es', i === c)); }
  };
  const lleva = e => pon(Math.max(0, Math.min(1439, (e.clientX - franja.getBoundingClientRect().left) / W * 1440)));
  franja.addEventListener('pointerdown', e => { if (e.button) return; franja.setPointerCapture(e.pointerId); franja.classList.add('tocada'); lleva(e); });
  franja.addEventListener('pointermove', e => { if (franja.hasPointerCapture(e.pointerId)) lleva(e); });
  r.addEventListener('input', () => pon(+r.value));
  r.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); franja.classList.add('tocada'); pon(Math.round(t / 60 + d) * 60); } });
  /* Las imágenes de las otras horas llegan cuando la portada ya está lista */
  const trae = () => { for (const i of $$('img[data-src]', hero)) { i.src = i.dataset.src; i.removeAttribute('data-src'); } }, luego = () => setTimeout(trae, 400);
  document.readyState === 'complete' ? luego() : addEventListener('load', luego); franja.addEventListener('pointerdown', trae, { once: true });
  raiz.setProperty('--cielo', color[3]); em._t = 180; mide(); addEventListener('resize', mide); document.fonts.ready.then(mide);
}
cabecera(); videos(); suena(); formulario();

/* 3:00. La noche pasa sola y el tirador va con ella */
{
  const z = $('.parte'), l = $('.parte__l');
  pestanas(z, { dura: 5200, alPoner: p => l.style.setProperty('--n', [...p.parentNode.children].indexOf(p)) });
}

/* 7:30. Los ocho vídeos, uno detrás de otro */
$$('.ocho li').forEach((e, k) => e.style.setProperty('--k', k));
alEntrar($('.ocho'), e => e.classList.add('ve'), '0px 0px -14% 0px');

/* 10:00. Las webs pasan solas */
pestanas($('.esca'), { dura: 6400 });

/* 13:00. Se llega a las diez: un anuncio ya está apagado, otro se apaga y uno se lleva la inversión */
{
  const g = $('.graf'), tapa = $('.tapa', g), ads = $$('.ad', g), fin = [.262, .43, .77];
  const pon = x => { tapa.style.transform = `translateX(${x * 101}%)`; fin.forEach((f, i) => { if (x >= f) ads[i].classList.add('ve'); }); };
  if (quieto.matches) g.classList.add('quieta'); else { pon(.4); alEntrar(g, () => corre(.4, 1, 2600, pon), '0px 0px -38% 0px'); }
}

/* 17:00. La línea del ahora baja desde la una y todo va quedando hecho */
{
  const c = $('.cal'), l = $('.ahora', c), citas = $$('[data-fin]', c), em = $('em', l);
  const pon = v => { l.style.setProperty('--v', v); pinta(em, 660 + v * 60); citas.forEach(e => { if (v >= e.dataset.fin - .02) e.classList.add('ya'); }); };
  if (quieto.matches) pon(6); else { pon(2); alEntrar(c, () => corre(2, 6, 2800, pon), '0px 0px -36% 0px'); }
}
for (const v of $$('.voces li')) alEntrar(v, e => e.classList.add('ve'), '0px 0px -12% 0px');

/* Contacto: la hora de verdad de quien mira */
{
  const son = $('.son'); son.innerHTML = '<span></span> <em aria-hidden="true"><i></i>:<b></b><b></b></em><span class="oculto"></span>. ';
  const [las, dicho] = $$('span', son), em = $('em', son);
  const pon = () => { const d = new Date(), t = d.getHours() * 60 + d.getMinutes(); if (t === em._t) return; pinta(em, t); dicho.textContent = hm(t); las.textContent = d.getHours() % 12 === 1 ? 'Es la' : 'Son las'; };
  pon(); son.hidden = false; setInterval(() => { if (!document.hidden) pon(); }, 4000);
}
