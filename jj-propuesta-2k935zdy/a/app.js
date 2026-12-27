import { maquina } from './maquina.js';

const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t;
const raiz = document.documentElement, menosMov = matchMedia('(prefers-reduced-motion: reduce)'), movil = matchMedia('(max-width: 760px)');
const cab = $('.cab'), maq = $('.maq');

/* Scroll suavizado por sección: cada una recibe su avance (0-1) solo mientras está en pantalla */
const piezas = [];
function sigue(el, fn, medida, k = 10) {
  const s = { el, fn, medida, k, x: null, on: false };
  new IntersectionObserver(([e]) => { s.on = e.isIntersecting; if (s.on) late(); }, { rootMargin: '20% 0px' }).observe(el);
  piezas.push(s);
}
const pista = r => clamp(-r.top / Math.max(1, r.height - innerHeight)), paso = r => clamp((innerHeight - r.top) / (innerHeight + r.height));
let vivo = false, antes = 0;
function late() { if (!vivo) { vivo = true; antes = performance.now(); requestAnimationFrame(tic); } }
function tic(t) {
  const dt = Math.min((t - antes) / 1000, .05); antes = t; let sigueVivo = false;
  for (const s of piezas) {
    if (!s.on) continue;
    const d = s.medida(s.el.getBoundingClientRect()), x0 = s.x;
    s.x = s.x === null || menosMov.matches ? d : s.x + (d - s.x) * (1 - Math.exp(-dt * s.k));
    if (Math.abs(d - s.x) < 1e-5) s.x = d;
    if (s.x !== x0) { s.fn(s.x, s.el); sigueVivo = true; }
  }
  if (sigueVivo) requestAnimationFrame(tic); else vivo = false;
}
addEventListener('scroll', late, { passive: true });
addEventListener('resize', () => { for (const s of piezas) s.x = null; late(); });

/* Una sola vez, al entrar */
function alEntrar(el, fn, margen = '0px 0px -18% 0px') {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); fn(e.target); } }), { rootMargin: margen });
  io.observe(el);
}

/* Titulares: cada palabra sale de su línea; el retardo va por línea, no por palabra */
for (const h of $$('[data-palabras]')) {
  const texto = h.innerHTML.split(/(<br>)/), out = [];
  for (const t of texto) out.push(t === '<br>' ? t : t.trim().split(/\s+/).map(w => `<span class="pal"><span>${w}</span></span>`).join(' ') + ' ');
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  h.innerHTML = `<span aria-hidden="true">${out.join('')}</span>`;
  alEntrar(h, () => { let y = null, l = -1; for (const p of $$('.pal', h)) { if (p.offsetTop !== y) { y = p.offsetTop; l++; } p.style.setProperty('--l', l); } h.classList.add('visto'); }, '0px 0px -12% 0px');
}

/* Cabecera: tema según lo que tiene debajo y punto detrás del enlace activo */
const punto = $('.nav__p'), enlaces = $$('.nav a');
let activo = null, sobre = null;
function llevaPunto() {
  const a = sobre || activo; punto.classList.toggle('ve', !!a); if (!a) return;
  const r = a.getBoundingClientRect(), n = punto.parentElement.getBoundingClientRect(), x = r.right - n.left;
  const lejos = punto.dataset.x && Math.abs(punto.dataset.x - x) > 2; punto.style.transform = `translateX(${x}px)`;
  if (lejos && !menosMov.matches) punto.firstElementChild.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: 'translateY(-15px)', offset: .5, easing: 'cubic-bezier(.6,0,.8,.4)' }, { transform: 'none' }], { duration: 560 });
  punto.dataset.x = x;
}
function marca(id) { const a = id && enlaces.find(e => e.hash === '#' + id) || null; if (a === activo) return; activo?.removeAttribute('aria-current'); activo = a; a?.setAttribute('aria-current', 'true'); llevaPunto(); }
for (const a of enlaces) { a.addEventListener('pointerenter', () => { sobre = a; llevaPunto(); }); a.addEventListener('pointerleave', () => { sobre = null; llevaPunto(); }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { sobre = a; llevaPunto(); } }); a.addEventListener('blur', () => { sobre = null; llevaPunto(); }); }
const conTema = $$('[data-tema]').filter(e => e !== cab);
let y0 = scrollY, enMaq = true;
function cabecera() {
  const y = scrollY; let bajo = conTema[0]; for (const s of conTema) if (s.getBoundingClientRect().top <= 42) bajo = s;
  enMaq = bajo === maq;
  let tema = bajo.dataset.tema; if (enMaq && maq.dataset.fin) tema = 'azul'; if (bajo.matches('.tes')) tema = 'blanco';
  cab.dataset.tema = tema; cab.classList.toggle('con-fondo', !enMaq && tema !== 'azul' && !(bajo.matches('.res') && bajo.dataset.mengua));
  if (Math.abs(y - y0) > 6) { cab.classList.toggle('fuera', !enMaq && y > y0 && !cab.matches(':focus-within')); y0 = y; }
  if (enMaq) cab.classList.toggle('fuera', !!maq.dataset.sube && !cab.matches(':focus-within'));
  if (!enMaq) marca(bajo.id === 'proyectos' || bajo.id === 'como-trabajo' ? bajo.id : null);
}
addEventListener('scroll', cabecera, { passive: true });
cab.addEventListener('focusin', () => cab.classList.remove('fuera'));

/* Menú del móvil */
const menu = $('#menu'), abre = $('.cab .abre');
$$('li', menu).forEach((l, i) => l.style.setProperty('--i', i));
abre.addEventListener('click', () => menu.showModal());
menu.addEventListener('click', e => { if (e.target.closest('a, .menu__x')) menu.close(); });

/* La máquina */
const hero = $('.hero'), pares = $$('.par').map(el => ({ el, de: +el.dataset.de, a: +el.dataset.a, av: +(el.dataset.av || el.dataset.a), id: null })), vert = matchMedia('(max-aspect-ratio: 9/10)');
['automatizacion', 'webs', 'video', 'escalado'].forEach((id, i) => { pares[i].id = id; });
const logoP = $('.cab .logo__p');
function avanza(p, t) {
  for (const s of pares) s.el.classList.toggle('on', p >= s.de && p < (vert.matches ? s.av : s.a));
  if (enMaq) marca((pares.find(s => p >= s.de - .02 && p < s.a + .02) || {}).id);
  const sube = (p > .012 && p < .153) || (p > .493 && p < .556); if (sube !== !!maq.dataset.sube) { sube ? maq.dataset.sube = 1 : delete maq.dataset.sube; cabecera(); }
  const fin = p > .975; if (fin !== !!maq.dataset.fin) { fin ? maq.dataset.fin = 1 : delete maq.dataset.fin; cabecera(); }
  if (t) { hero.style.visibility = p > .125 ? 'hidden' : ''; hero.style.transformOrigin = `${t.ox}px ${t.oy}px`; hero.style.transform = p < .0005 ? '' : `translate3d(${t.x}px,${t.y}px,0) scale(${t.s})`; }
}
cabecera();

/* ¿Te suena? */
const tab = $('.tab'), casillas = $$('input', tab), quiero = $('[data-suena] span'), msg = $('#mensaje');
$$('.hoyo', tab).forEach((h, i) => h.style.setProperty('--i', i));
alEntrar(tab, () => { tab.classList.add('visto', 'cae'); setTimeout(() => tab.classList.remove('cae'), 1700); }, '0px 0px -30% 0px');
let auto = ''; const puestos = new Set(); // los servicios que marca esta sección; lo que se marque a mano no se toca
tab.addEventListener('change', () => {
  const m = casillas.filter(c => c.checked), n = m.length, toca = new Set(m.map(c => c.dataset.s));
  for (const s of serv) { if (toca.has(s.value)) { if (!s.checked) { s.checked = true; puestos.add(s); } } else if (puestos.delete(s)) s.checked = false; }
  quiero.textContent = n === 0 ? 'Hablemos' : n === 1 ? 'Quiero arreglar esto' : `Quiero arreglar estas ${n} cosas`;
  if (msg.value === auto) msg.value = auto = n ? `Me pasa esto:\n${m.map(c => '- ' + c.value).join('\n')}\n` : '';
});

/* El azul se encoge con todo lo que lleva dentro hasta ser la bola, y la bola va poniendo a punto cada servicio */
const sue = $('.sue'), res = $('.res'), bolaR = $('.res__b'), filas = $$('.res__l li'), arco = t => 4 * t * (1 - t), dentro = [...sue.children];
const mideSue = () => sue.style.setProperty('--alto', sue.offsetHeight + 'px'); new ResizeObserver(mideSue).observe(sue);
let anclas = null;
function mideR() {
  const b = $('.res__s').getBoundingClientRect();
  anclas = filas.map(f => { const p = $('.pt', f), r = p.getBoundingClientRect(); return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top, d: p.offsetWidth }; });
}
addEventListener('resize', () => { anclas = null; });
if (menosMov.matches) filas.forEach(f => f.classList.add('on'));
else if (movil.matches) { bolaR.style.display = 'none'; filas.forEach(f => alEntrar(f, e => e.classList.add('on'), '0px 0px -22% 0px')); }
else sigue(res, s => {
  if (!anclas) mideR();
  const w = innerWidth, h = innerHeight, A = anclas, S0 = .263, E = .5, F = .95, n = filas.length, r1 = A[0].d / 2, r0 = Math.hypot(w, h) * .53;
  let x = A[0].x, y = A[0].y, q = -1, mengua = '', azul = false;
  if (s < E) {
    const t = clamp((s - S0) / ((E - S0) * .97)), e = t * t * (3 - 2 * t), rad = Math.exp(lerp(Math.log(r0), Math.log(r1), e)), c = Math.pow(clamp(1 - (rad - r1) / (r0 - r1)), 5), cx = lerp(w / 2, x, c), cy = lerp(h / 2, y, c), topS = sue.getBoundingClientRect().top;
    sue.style.clipPath = t <= 0 ? '' : `circle(${rad}px at ${cx}px ${cy - topS}px)`; sue.style.visibility = '';
    const o = 1 - clamp((t - .42) / .2); for (const d of dentro) d.style.opacity = o;
    bolaR.style.visibility = 'hidden'; if (t > .985) q = 0; mengua = 1; azul = Math.hypot(cx - 40, cy - 42) < rad;
  } else {
    sue.style.visibility = 'hidden'; bolaR.style.visibility = ''; q = clamp((s - E) / (F - E)) * (n - 1);
    const i = Math.min(n - 2, Math.floor(q)), t = clamp((q - i - .34) / .66), a = A[i], b = A[i + 1]; x = lerp(a.x, b.x, t); y = lerp(a.y, b.y, t) - arco(t) * h * .085; q += .015;
  }
  bolaR.style.transform = `translate3d(${x}px,${y}px,0) scale(${A[0].d / 100})`;
  filas.forEach((f, i) => f.classList.toggle('on', q >= i));
  const tema = azul ? 'azul' : 'claro'; if (res.dataset.tema !== tema || (res.dataset.mengua || '') !== String(mengua)) { res.dataset.tema = tema; res.dataset.mengua = mengua; cabecera(); }
}, pista, 11);

/* Proyectos: la pantalla se levanta del suelo y el vídeo solo corre a la vista */
if (!menosMov.matches) for (const m of $$('.caso__m')) sigue(m.parentElement, x => { const t = clamp(x / .42), e = 1 - (1 - t) ** 3; m.style.transform = e > .999 ? '' : `rotateX(${(1 - e) * 46}deg) scale(${lerp(.94, 1, e)})`; }, paso);
const verVideo = new IntersectionObserver(es => es.forEach(e => { const v = e.target; if (e.isIntersecting) { if (!v.src) v.src = movil.matches ? v.dataset.video.replace('.mp4', '-m.mp4') : v.dataset.video; if (!menosMov.matches) v.play().catch(() => {}); } else v.pause(); }), { rootMargin: '10% 0px' });
$$('[data-video]').forEach(v => verVideo.observe(v));

/* Juan: la bola rueda por el raíl y, al tocar la pantalla, la enciende */
if (!menosMov.matches) {
  const r = $('.yo__r'), b = $('b', r), f = $('.yo__f'); f.classList.add('apagada');
  sigue(r, x => {
    const t = clamp((x - .01) / .19), D = b.offsetWidth; b.style.transform = `translateX(${lerp(-D, r.clientWidth - D, t ** 1.5)}px)`;
    if (t < 1 || !f.matches('.apagada')) return;
    f.classList.remove('apagada'); f.animate([{ transform: 'none', easing: 'cubic-bezier(.16,1,.3,1)' }, { transform: movil.matches ? 'translateY(7px)' : 'rotate(1.1deg)', offset: .2, easing: 'cubic-bezier(.3,0,.2,1)' }, { transform: 'none' }], { duration: 850 });
  }, paso);
}

/* Referencias: las caras ruedan por el raíl y se van turnando */
{
  const r = $('.tes__r'), caras = $$('.cara', r), citas = $$('.tes__q figure'), nombres = $$('.tes__n p'), n = caras.length;
  let cual = 0, D = 0, W = 0, reloj = 0, pausa = false, visible = false, x = [];
  const hueco = () => { D = caras[0].offsetWidth; W = r.clientWidth; return [movil.matches ? W - D : W * .416667, D * 1.16, 0]; };
  const pon = (c, p) => { c.getAnimations().forEach(a => a.cancel()); c.style.transform = `translateX(${p}px)`; };
  const sitio = i => (i - cual + n) % n;
  function coloca() { const h = hueco(); caras.forEach((c, i) => { x[i] = h[sitio(i)]; pon(c, x[i]); }); }
  function rueda(c, a, b, ms, retraso = 0) { const v = Math.max(1, Math.round(Math.abs(b - a) / (Math.PI * D))) * Math.sign(b - a) * 360; return c.animate([{ transform: `translateX(${a}px) rotate(0deg)` }, { transform: `translateX(${b}px) rotate(${v}deg)` }], { duration: ms, delay: retraso, easing: 'cubic-bezier(.6,0,.18,1)', fill: 'both' }); }
  function pasa(i) {
    if (i === cual) return; const antesX = [...x], h = hueco(), m = innerWidth - r.getBoundingClientRect().right; cual = i;
    caras.forEach((c, j) => {
      const b = h[sitio(j)], a = antesX[j]; x[j] = b; c.setAttribute('aria-pressed', j === cual); if (menosMov.matches) return pon(c, b); if (a === b) return;
      c.getAnimations().forEach(q => q.cancel());
      if (b > a) rueda(c, a, b, 1250, 90 * sitio(j));
      else { const f = W + m + 40; rueda(c, a, f, 900).finished.then(() => { c.getAnimations().forEach(q => q.cancel()); rueda(c, -D - m - 40, b, 760, 60); }).catch(() => {}); }
      c.style.transform = `translateX(${b}px)`;
    });
    citas.forEach((c, j) => c.classList.toggle('es', j === cual)); nombres.forEach((c, j) => c.classList.toggle('es', j === cual)); cuenta();
  }
  function cuenta() { clearTimeout(reloj); if (pausa || !visible || menosMov.matches) return; reloj = setTimeout(() => pasa((cual + 1) % n), 3000 + citas[cual].textContent.length * 38); }
  caras.forEach((c, i) => c.addEventListener('click', () => pasa(i)));
  const s = $('.tes'); s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { pausa = true; cuenta(); } }); s.addEventListener('pointerleave', () => { pausa = false; cuenta(); });
  s.addEventListener('focusin', () => { pausa = true; cuenta(); }); s.addEventListener('focusout', () => { pausa = false; cuenta(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; cuenta(); }).observe(s);
  addEventListener('resize', coloca); coloca();
  alEntrar(r, () => { r.classList.add('lista'); if (menosMov.matches) return; const m = innerWidth - r.getBoundingClientRect().right; caras.forEach((c, i) => rueda(c, -D - m - 40, x[i], 1700 - sitio(i) * 160, sitio(i) * 180)); }, '0px 0px -8% 0px');
}

/* Punto de partida, punto por punto, punto y seguido */
{
  const v2 = $('.pro__v--2'); for (let i = 0; i < 28; i++) v2.append(document.createElement('i')); const p = $$('i', v2); p.at(-1).classList.add('azul');
  if (!menosMov.matches) {
    const bota = getComputedStyle(raiz).getPropertyValue('--bote'), con = (o, e) => { try { return { ...o, easing: e }; } catch { return o; } }, anima = (el, k, o) => { try { return el.animate(k, con(o, bota)); } catch { return el.animate(k, o); } };
    const v1 = $('.pro__v--1 i'), l = $('.pro__v--3 b'), b = $('.pro__v--3 i');
    v1.style.transform = 'translateY(-160vh)'; p.forEach(i => { i.style.transform = 'scale(0)'; }); l.style.transform = 'scaleX(0)'; b.style.transform = 'translateX(-140%) scale(0)';
    const linea = () => { l.style.transform = ''; b.style.transform = ''; const w = b.offsetWidth; b.animate([{ transform: `translateX(-${w * .4}px) scale(0)` }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); l.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: 1500, delay: 260, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); };
    const puntos = () => p.forEach((e, i) => { e.style.transform = ''; e.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 520, delay: i * 34, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }); });
    const cae = () => { v1.style.transform = ''; anima(v1, [{ transform: 'translateY(-90vh)' }, { transform: 'none' }], { duration: 1500, fill: 'backwards' }); };
    const [a, c, d] = $$('.pro__l li'); alEntrar(a, cae, '0px 0px -35% 0px'); alEntrar(c, () => setTimeout(puntos, movil.matches ? 0 : 620), '0px 0px -35% 0px'); alEntrar(d, () => setTimeout(linea, movil.matches ? 0 : 1500), '0px 0px -35% 0px');
    alEntrar($('.con > h2'), h => { const q = $('.con__i i', h); try { q.animate([{ transform: 'translateY(-70vh)' }, { transform: 'none' }], { duration: 1500, delay: 120, easing: bota, fill: 'backwards' }); } catch { /* sin linear(): se queda en su sitio */ } }, '0px 0px -30% 0px');
  }
}

/* Contacto: valida de verdad; en la propuesta no envía y lo dice */
const f = $('.con__f'), aviso = $('.aviso', f), serv = $$('[name="servicio"]', f);
const fallo = (el, mal, id) => { $('#e-' + id).hidden = !mal; el?.setAttribute('aria-invalid', mal); return mal; };
const revisa = () => [[serv[0], !serv.some(s => s.checked), 'servicio'], ...['nombre', 'email', 'mensaje'].map(n => { const c = f.elements[n]; return [c, !c.value.trim() || !c.checkValidity() || (n === 'email' && !/@[^@\s]+\.[^@\s.]{2,}$/.test(c.value.trim())), n]; })];
let tocado = false;
f.addEventListener('submit', e => { e.preventDefault(); tocado = true; const r = revisa(); r.forEach(([el, mal, id]) => fallo(id === 'servicio' ? null : el, mal, id)); const p = r.find(q => q[1]); aviso.textContent = ''; if (p) return p[0].focus(); aviso.textContent = 'Todo correcto. Esto es una propuesta y el formulario aún no envía: en la web publicada llegará a jjuradogarciadelrio@gmail.com.'; });
f.addEventListener('input', () => { if (tocado) revisa().forEach(([el, mal, id]) => { if (!mal) fallo(id === 'servicio' ? null : el, false, id); }); });

/* La escena se monta al final, con todo lo demás ya funcionando */
await Promise.race([document.fonts.load('800 100px Pliant'), new Promise(r => setTimeout(r, 2500))]);
const M = window.M = await maquina({
  canvas: $('.maq__c'), track: maq, ancla: $('.hero__p'), hero, onProgress: avanza,
  onSale: () => { if (!menosMov.matches) logoP.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.7,.5,1)' }, { transform: 'translate(260%, -760%)', offset: .999 }, { transform: 'translate(260%, -760%)', visibility: 'hidden' }], { duration: 420, fill: 'forwards' }); },
  onCae: () => { logoP.getAnimations().forEach(a => a.cancel()); if (!menosMov.matches) logoP.animate([{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)' }); },
  stops: [{ desde: 0, p: 0 }, { desde: .16, p: .29 }, { desde: .35, p: .47 }, { desde: .55, p: .655 }, { desde: .74, p: .86 }, { desde: .965, p: 1 }],
});
if (!M) for (const i of $$('.par__i')) i.src = i.dataset.src;
