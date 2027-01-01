// jjurado.
(() => {
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, touch = matchMedia('(pointer:coarse)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3, expo = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);
const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const stage = (scene, on) => scene.classList.toggle('off', !on); // oculta la escena y todo lo que lleva dentro
const image = src => { const i = new Image(); i.src = src; return i; };
const css = name => getComputedStyle(root).getPropertyValue(name).trim();
const ASSET_DIR = 'media/', paper = image(window.PAPEL);
let W, H, U, dpr, T = 0, small = false;

/* Línea de tiempo, en pantallas de scroll. STOP son las paradas: cada gesto lleva de una a la siguiente */
const AT = {}, STOP = {}, SERVICE = i => AT.serv + (i + .66) * AT.each; let STOPS = [];
function times(pan) {
  Object.assign(AT, { curl: .04, terms: 1.3, strike: 1.62, struck: 2.95, fall: 3.08, plain: 3.35, joined: 4.1, line: 4.3, flood: 4.62, serv: 5, each: 1.15, close: 9.42, people: 10.1, red: 12.75, full: 13.4, leave: 13.72, rip: 13.8, ripped: 14.7, cases: 15.05, laid: 15.95, pan, sign: 16.05 + pan, end: 17.05 + pan });
  Object.assign(STOP, { inicio: 0, jerga: 1.5, frase: 4.2, servicios: SERVICE(0), s1: SERVICE(1), s2: SERVICE(2), s3: SERVICE(3), clientes: 10.2, c1: 11, c2: 11.8, c3: 12.6, porque: 13.74, socio: 14.95, proyectos: 15.97, contacto: AT.end });
  STOPS = [...new Set([...Object.values(STOP), STOP.proyectos + pan])].sort((a, b) => a - b);
}
/* Ritmo máximo de cada tramo, en pantallas por segundo: por mucho que se empuje, nada pasa más deprisa */
const PACE = [[1.5, .75], [3.02, .3], [4.2, .5], [5.76, .68], [9.3, .62], [12.62, .78], [13.75, .7], [14.95, .62], [99, .72]];
const pace = t => PACE.find(p => t < p[0])[1];

/* ───── The pen: one object that travels through the whole page ───── */
const pen = { el: $('pen'), shade: $('pen').firstElementChild, x: 0, y: 0, r: 0, lift: 1, s: 1, to: { x: 0, y: 0, r: 0, lift: 1, s: 1 }, fast: .2 };
const aim = (x, y, lift = 0, r = 0, s = 1, fast = .2) => { Object.assign(pen.to, { x, y, lift, r, s }); pen.fast = fast; };
function movePen(dt) {
  const k = calm ? 1 : 1 - (1 - pen.fast) ** (dt * 60);
  for (const p of ['x', 'y', 'r', 'lift', 's']) pen[p] += (pen.to[p] - pen[p]) * (p === 'x' || p === 'y' ? k : Math.min(k, .14));
  const w = pen.el.offsetWidth, up = pen.lift * 46;
  pen.el.style.transform = `translate3d(${pen.x - w * .1917}px,${pen.y - w * .8911 - up * .5}px,0) rotate(${pen.r}deg) scale(${pen.s * (1 + pen.lift * .05)})`;
  pen.shade.style.transform = `translate(${16 + up * 1.5}px,${14 + up * 1.5}px)`;
}

/* ───── 1. Portada: tres versiones; ?portada=1, 2 o 3 ───── */
const strokes = window.SIGNATURE.map(s => { const a = []; for (let i = 0; i < s.length; i += 3) a.push([s[i], s[i + 1], s[i + 2]]); return a; });
const desk = $('desk'), elige = $('elige'), portadas = [...document.querySelectorAll('.portada')], hechas = {};
let cual = +root.dataset.portada, hero = null, puesta = null;
function ponPortada(n) {
  cual = n; puesta = portadas[n - 1]; const primera = !(n in hechas);
  if (primera) { hechas[n] = window.PORTADAS[n](puesta.querySelector('.lienzo'), ASSET_DIR, puesta.querySelector('.caja,.libro')); if (!hechas[n]) puesta.classList.add('sin-gl'); }
  hero = hechas[n]; for (const p of portadas) p.classList.remove('lista');
  for (const b of elige.querySelectorAll('button')) b.setAttribute('aria-pressed', +b.dataset.n === n); desk.classList.add('mesa'); desk.classList.toggle('lisa', !!(hero && hero.lisa)); root.dataset.portada = n;
  if (n === 2 && hero && primera) { const a = [...puesta.querySelectorAll('.oficios a')]; hero.ver(i => a.forEach(x => x.classList.toggle('va', +x.dataset.cara === i))); for (const x of a) { const f = i => () => hero.elige(i); x.addEventListener('pointerenter', f(+x.dataset.cara)); x.addEventListener('pointerleave', f(null)); x.addEventListener('focus', f(+x.dataset.cara)); x.addEventListener('blur', f(null)); } }
  if (n === 3 && hero && primera) puesta.querySelectorAll('.asas a').forEach((x, i) => { for (const [e, v] of [['pointerenter', i], ['pointerleave', -1], ['focus', i], ['blur', -1]]) x.addEventListener(e, () => hero.sobre(v)); });
  if (W && hero) hero.mide(W, H, dpr); const abre = () => requestAnimationFrame(() => requestAnimationFrame(() => puesta.classList.add('lista'))); if (hero) hero.listo.then(abre, abre); else abre();
}
elige.addEventListener('click', e => { const n = +e.target.dataset?.n; if (!n || n === cual) return; if (hero && hero.duerme) hero.duerme(); ponPortada(n); const u = new URL(location.href); u.searchParams.set('portada', n); history.replaceState(null, '', u); });
function portadaAt(t, dt) {
  const c = span(t, AT.curl, AT.terms), q = puesta.querySelector('.texto'), f = calm ? +(c < .5) : 1 - span(c, .03, .3);
  q.style.opacity = f; q.style.transform = calm ? 'none' : `translate3d(0,${-soft(span(c, 0, .5)) * H * .09}px,0)`; q.style.visibility = f ? '' : 'hidden'; if (cual === 1) puesta.style.setProperty('--m', (calm ? 0 : span(c, 0, .5) * 22) + 'svh');
  const l = puesta.querySelector('.libro'); if (l) l.style.visibility = c > 0 ? 'hidden' : ''; if (hero) hero.cuadro(t, calm ? 0 : c, dt, calm);
  puesta.style.visibility = calm && c >= .5 ? 'hidden' : ''; puesta.style.opacity = hero && hero.tarde && !calm ? 1 - span(c, hero.tarde, 1) : 1;
}

/* Draws the words of an element on a canvas exactly where the browser put them */
function paintText(el, ctx) {
  const keep = el.style.transform; el.style.transform = 'none';
  const base = el.getBoundingClientRect(), walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(); let n;
  while ((n = walk.nextNode())) {
    const c = getComputedStyle(n.parentElement); ctx.fillStyle = c.color; ctx.textBaseline = 'alphabetic';
    ctx.font = `${c.fontWeight} ${parseFloat(c.fontStretch) < 90 ? 'extra-condensed ' : ''}${c.fontSize} ${c.fontFamily}`; ctx.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing;
    for (const m of n.data.matchAll(/\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const b = r.getBoundingClientRect(); if (b.width) ctx.fillText(m[0], b.left - base.left, b.top - base.top + ctx.measureText(m[0]).fontBoundingBoxAscent); }
  }
  el.style.transform = keep;
}
function paperFill(ctx, w, h, tint) { const p = ctx.createPattern(paper, 'repeat'); ctx.fillStyle = p; ctx.fillRect(0, 0, w, h); if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over'; } }

/* ───── 2. La jerga se tacha una vez y se cae; lo que queda es la frase ───── */
const JARGON = 'Como partner estratégico 360, [hago|Hago] converger sinergias disruptivas para [que la IA] generativa y multiagente [funcione] como palanca de innovación end-to-end sobre una única fuente [de verdad] corporativa, orquestando [en] tiempo real [tu] roadmap de adopción y el core del [negocio.] Todo con un enfoque holístico, omnicanal y best-in-class.';
const legal = $('legal'), plain = $('plain'), fee = $('fee'), raya = $('raya'); let words = [], kept = [];
function layClause() {
  const rnd = random(11); legal.textContent = ''; plain.textContent = ''; words = []; kept = [];
  for (const raw of JARGON.match(/\[[^\]]+\]|\S+/g)) {
    const keep = raw[0] === '[', [low, up] = keep ? raw.slice(1, -1).split('|') : [raw], s = document.createElement('span'); s.textContent = low; legal.append(s, ' ');
    if (keep) { s.className = 'keep'; const p = document.createElement('span'); p.textContent = up || low; plain.append(p, ' '); kept.push({ from: s, el: p }); }
    else { const bar = document.createElement('i'); s.append(bar); words.push({ el: s, bar }); }
  }
  const L = legal.offsetLeft, Y = legal.offsetTop, floor = new Float32Array(Math.ceil(W / 16) + 2);
  for (const o of words) { o.x = L + o.el.offsetLeft; o.y = Y + o.el.offsetTop; o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
  const rows = [...new Set([...legal.children].map(s => Y + s.offsetTop))].sort((a, b) => a - b), width = legal.offsetWidth;
  for (const o of words) o.t = (rows.indexOf(o.y) + (o.x - L) / width) / rows.length; // en orden de lectura, línea a línea
  const size = parseFloat(getComputedStyle(legal).fontSize);
  for (const o of [...words].sort((a, b) => b.y - a.y || rnd() - .5)) { // el montón, al pie de la página
    let tx = 0, top = 1e9, a = 0, b = 0;
    for (let n = 0; n < 14; n++) { const x = clamp(o.x + (rnd() - .5) * W * .7, 6, W - o.w - 10), f = Math.floor(x / 16), g = Math.min(floor.length - 1, Math.ceil((x + o.w) / 16)); let t = 0; for (let i = f; i <= g; i++) t = Math.max(t, floor[i]); if (t < top) [tx, top, a, b] = [x, t, f, g]; }
    o.rot = (rnd() - .5) * 22; const up = size * .6 + Math.abs(Math.sin(o.rot * .0174)) * o.w * .12; for (let i = a; i <= b; i++) floor[i] = top + up;
    o.dx = tx - o.x; o.dy = H - top - size * 1.5 - o.y; o.when = rnd() * .42 + (1 - o.t) * .12; o.spin = (rnd() - .5) * 300;
  }
  const px = plain.offsetLeft, py = plain.offsetTop, big = parseFloat(getComputedStyle(plain).fontSize);
  kept.forEach((k, i) => { k.s = size * 1.25 / big; k.dx = L + k.from.offsetLeft - px - k.el.offsetLeft; k.dy = Y + k.from.offsetTop - py - k.el.offsetTop + size * .3; k.when = i / kept.length * .45; });
  raya.y = fee.offsetTop - H * .035; raya.style.transformOrigin = `0 ${raya.y}px`;
}
const drop = t => t < .72 ? (t / .72) ** 2 : 1 - .07 * Math.sin((t - .72) / .28 * Math.PI) * (1 - t) / .28;
let strikeHead = null;
function clauseAt(strike, fall, join) {
  strikeHead = null;
  for (const o of words) {
    const k = clamp((strike * 1.04 - o.t) / (o.w / legal.offsetWidth / 6 + .004)), f = clamp((fall - o.when) / .46), d = f ? drop(f) : 0;
    o.bar.style.transform = `scaleX(${k})`; if (k > 0 && k < 1) strikeHead = [o.x + o.w * k, o.y + o.h * .5];
    o.el.style.transform = f ? `translate3d(${o.dx * f}px,${o.dy * d}px,0) perspective(600px) rotateX(${o.spin * Math.sin(f * Math.PI)}deg) rotate(${o.rot * f}deg)` : 'none';
  }
  for (const k of kept) { const t = clamp((join - k.when) / .5), e = soft(t); k.el.style.transform = `translate3d(${k.dx * (1 - e)}px,${k.dy * (1 - e) - Math.sin(e * Math.PI) * H * .06}px,0) scale(${mix(k.s, 1, e)})`; k.el.style.opacity = clamp(t * 6); k.from.style.opacity = 1 - clamp(t * 6); }
  const f = span(join, .8, 1); fee.style.opacity = f; fee.style.transform = `translateY(${(1 - f) * 20}px)`;
}

/* ───── 4. Testimonios ───── */
const PEOPLE = [
  { id: 'gracia', name: 'Juan Gracia', cargo: 'CEO de Performanze', sig: 'Performanze', tone: 'var(--blue)', h: 57, say: '«Estratégico, capaz, creativo y con una capacidad muy alta para entender al cliente. Un perfil 360º que quieres tener siempre a tu lado.»' },
  { id: 'gonzalez', name: 'Francisco González', cargo: 'CEO de Velarque', sig: 'Velarque', tone: 'var(--ink)', h: 62, say: '«Juan nos está ayudando a montar toda la estrategia digital de muchos de nuestros clientes desde cero. Profesional, directo y resolutivo.»' },
  { id: 'collantes', name: 'Miguel Collantes', cargo: 'CEO & Project Manager de Whiteblock Agency', sig: 'Whiteblock', tone: 'var(--blue)', h: 63, say: '«Es un perfil resolutivo, metódico y con criterio. Una visión estratégica muy clara del entorno digital.»' },
  { id: 'jurado', name: 'Juan Jurado', cargo: '', sig: 'J Jurado', tone: 'var(--red)', h: 68, say: 'Cada proveedor ve solo su parte. Yo veo todas las piezas del tablero. Y la IA que te propongo ya la uso en mis proyectos.' }
];
const dividers = $('dividers'), PERSON = ['clientes', 'c1', 'c2', 'c3']; let openAt = 0;
const folk = PEOPLE.map((p, i) => {
  const d = document.createElement('article'); d.className = 'divider'; d.style.setProperty('--tone', p.tone); d.style.setProperty('--tab', `${10 + i * 20}svh`);
  d.innerHTML = `<div class="window"></div><button class="tab" type="button" aria-label="${p.name}">${p.name.split(' ').pop()}</button><div class="who"><img style="--alto:${p.h}" data-src="${ASSET_DIR}cliente-${p.id}.webp" alt="${p.name}${p.cargo ? ', ' + p.cargo : ''}"></div><blockquote>${p.say}${p.cargo ? `<b>${p.name}, ${p.cargo}</b>` : ''}</blockquote><div class="sig" aria-hidden="true">${p.sig}</div>`;
  d.addEventListener('click', () => go(STOP[PERSON[i]])); dividers.append(d);
  return { el: d, tab: d.children[1], win: d.children[0], img: d.querySelector('img'), say: d.querySelector('blockquote'), sig: d.querySelector('.sig'), ink: 0, x: 0 };
});
function peopleAt(enter, o, red, dt) {
  const base = small ? W * .13 : W * .31, shut = small ? W * .1 : W * .095, wide = W - base - shut * 3; let x = base;
  folk.forEach((p, i) => {
    const near = clamp(1 - Math.abs(i - o)), come = out(clamp(enter * 1.9 - .25 - i * .22)); p.x = x;
    let px = x + (1 - come) * W * 1.1, wid = wide + W * .06;
    if (i === 3 && red) { const r = soft(red); px = mix(px, -70, r); p.el.style.width = mix(wid, W + 90, r) + 'px'; p.win.style.inset = `${mix(9.5, 0, r)}svh 0 ${mix(4, 0, r)}svh ${mix(2, 0, r)}vw`; p.tab.style.opacity = 1 - r; p.img.style.opacity = p.say.style.opacity = p.sig.style.opacity = 1 - span(red, .35, .75); p.img.style.transform = `translateX(${-r * W * .16}px)`; }
    else { p.el.style.width = wid + 'px'; if (i === 3) { p.win.style.inset = p.tab.style.opacity = ''; p.img.style.opacity = p.sig.style.opacity = 1; } p.img.style.transform = `translateX(${(1 - near) * (small ? -22 : -15) * W / 100}px) scale(${mix(.94, 1, near)})`; p.say.style.opacity = span(near, .75, 1); }
    p.el.style.transform = `translate3d(${px}px,0,0)`;
    const on = near > .86 && enter > .97; p.ink = calm ? +on : clamp(p.ink + (on ? dt / .85 : -dt / .25)); p.sig.style.clipPath = `inset(0 ${100 - soft(p.ink) * 100}% 0 0)`;
    x += mix(shut, wide, near);
  });
}

/* ───── 3. Servicios: cuatro objetos sobre el rojo, cada uno se monta a su manera ───── */
const SERVICES = [
  { tipo: 'mitades', tab: 'IA en tu negocio', a: 'La IA,|donde', b: 'te ahorra|tiempo.', h: 66, r: 899 / 1200, k: .96, gap: [32, 33.5], out: [35, 57], cut: [55, 44],
    ev: [['semana', 3.5, 44, 44, -6], ['magnifier', 21, 68, 26, 12], ['folder-stained', 80, 82, 40, 9], ['sticky-notes', 83, 8, 16, 8]],
    text: 'Miro cómo trabaja tu empresa, te digo dónde merece la pena la IA y dónde no, y la dejo funcionando con tu equipo.' },
  { tipo: 'pila', tab: 'Automatización', a: 'El trabajo|repetido', b: 'sale|solo.', h: 52, r: .82, gap: [28, 30], out: [31, 60],
    ev: [['letters', 4, 48, 30, -9], ['receipt', 20, 60, 35, 7], ['coffee-file', 84, 68, 38, 8]],
    text: 'Conecto las herramientas que ya usas. Menos tareas manuales y más tiempo para lo que importa.',
    hojas: [['Mensajes', 'WhatsApp, web y email, contestados al momento.'], ['Citas', 'Citas, pedidos y recordatorios, apuntados sin copiar y pegar.'], ['Facturas', 'Facturas y documentos, leídos y guardados en su sitio.'], ['Informes', 'Los informes de siempre, que ahora llegan hechos.']] },
  { tipo: 'baraja', tab: 'Vídeo y contenido', a: 'Publicas|a menudo', b: 'sin|organizar|un rodaje.', h: 64, r: 540 / 960, k: .81, gap: [37, 38], out: [39, 56],
    ev: [['guion', 3, 56, 32, -7], ['voz', 16, 83, 15, 5], ['sticky-notes', 82, 84, 17, -8]], tapas: ['serie', 'pib', 'basket', 'tenis'],
    text: 'Vídeos, anuncios y publicaciones con el estilo de tu marca, hechos con IA: guion, imagen, voz y montaje. Este es <a href="https://www.youtube.com/@noticiasparallevar_es" target="_blank" rel="noopener">Noticias para llevar</a>, un proyecto mío.' },
  { tipo: 'web', tab: 'Web y marketing', a: 'Tu web|convierte', b: 'visitas|en clientes.', h: 72, r: 1100 / 1480, k: .84, gap: [32, 33], out: [35, 54],
    ev: [['oro', 3, 45, 38, -7], ['agua', 17, 71, 30, 6], ['padel', 80, 80, 34, -7]],
    text: 'Webs a medida que cargan rápido y posicionan bien. Campañas en Google, Meta y LinkedIn para llenarlas, y CRM y analítica para saber qué te trae clientes.' }
];
const lines = (s, f) => s.split('|').map((t, i) => `<span class="ln">${f ? f(t, i) : t}</span>`).join(' ');
const TYPED = { mitades: null, pila: t => [...t].map(c => `<i>${c === ' ' ? '&nbsp;' : c}</i>`).join(''), baraja: t => t.split(' ').map(w => `<i>${w}</i>`).join(' '), web: t => `<i>${t}</i>` };
const services = SERVICES.map((c, n) => {
  const el = document.createElement('article'); el.className = `exhibit ${c.tipo}`; el.style.cssText = `--h:calc(${c.h}*var(--v));--r:${c.r};--k:${c.k || 1};--gapa:calc(${c.gap[0]}*var(--v));--gapb:calc(${c.gap[1]}*var(--v));--outx:calc(${c.out[0]}*var(--v));--outy:${c.out[1]}svh`;
  let obj = '';
  if (c.tipo === 'mitades') {
    const rnd = random(31), edge = []; for (let i = 0; i <= 22; i++) edge.push(`${mix(c.cut[0], c.cut[1], i / 22) + (rnd() - .5) * 2.6}% ${-8 + i / 22 * 116}%`);
    obj = [`polygon(-30% -8%,${edge.join()},-30% 108%)`, `polygon(130% -8%,${edge.join()},130% 108%)`].map(p => `<div class="half"><img style="clip-path:${p}" data-src="${ASSET_DIR}reloj.webp" alt="" draggable="false"></div>`).join('') + '<svg class="ring" aria-hidden="true"><path pathLength="1"/></svg>';
  }
  if (c.tipo === 'pila') obj = `<div class="obj">${c.hojas.map(h => `<div class="hoja"><h3>${h[0]}</h3><p>${h[1]}</p><img data-src="${ASSET_DIR}hecho.webp" alt="Hecho"></div>`).join('')}</div>`;
  if (c.tipo === 'baraja') obj = `<div class="obj">${c.tapas.map(f => `<img class="tapa" data-src="${ASSET_DIR}tapa-${f}.webp" alt="">`).join('')}<video data-src="${ASSET_DIR}npl.mp4" poster="${ASSET_DIR}npl-poster.webp" muted loop playsinline preload="none" aria-label="Un vídeo de Noticias para llevar"></video></div>`;
  if (c.tipo === 'web') obj = `<div class="obj">${[0, 1, 2, 3, 4].map(i => `<div class="tira" style="--i:${i}"></div>`).join('')}<svg class="ring" aria-hidden="true"><path pathLength="1"/></svg></div>`;
  el.innerHTML = `${c.ev.map(([f, x, y, h, r]) => `<img class="ev" data-src="${ASSET_DIR}ev-${f}.webp" alt="" style="left:${x}vw;top:${y}svh;height:calc(${h}*var(--v));--r:${r}deg" draggable="false">`).join('')}${c.tipo === 'mitades' ? '' : obj}<h2 aria-label="${(c.a + ' ' + c.b).replaceAll('|', ' ')}"><span class="a" aria-hidden="true">${lines(c.a, TYPED[c.tipo])}</span> <span class="b" aria-hidden="true">${lines(c.b, TYPED[c.tipo])}</span></h2>${c.tipo === 'mitades' ? obj : ''}<p class="outcome"><b>${c.tab}</b>${c.text}</p>`;
  $('exhibits').append(el);
  const all = s => [...el.querySelectorAll(s)], o = { c, el, half: all('.half'), hojas: all('.hoja'), tapas: all('.tapa'), tiras: all('.tira'), units: all('h2 i'), ev: all('.ev').map((im, k) => ({ im, k, side: c.ev[k][1] < 50 ? -1 : 1 })), a: el.querySelector('.a'), b: el.querySelector('.b'), obj: el.querySelector('.obj'), box: el.querySelector('svg'), ring: el.querySelector('path'), text: el.querySelector('.outcome'), vid: el.querySelector('video'), pull: 0, ink: 0, time: 0 };
  o.half.forEach((side, h) => { const dir = h ? -1 : 1; let s = null; side.addEventListener('pointerdown', e => { s = e.clientX; side.setPointerCapture(e.pointerId); }); side.addEventListener('pointermove', e => { if (s !== null) { o.pull = clamp(o.pull + (e.clientX - s) * dir / (W * .12)); s = e.clientX; } }); for (const k of ['pointerup', 'pointercancel']) side.addEventListener(k, () => { s = null; if (o.pull > .55) o.pull = 1; }); });
  const b = document.createElement('button'); b.type = 'button'; b.textContent = c.tab; b.addEventListener('click', () => go(SERVICE(n))); $('tabs').append(b); o.tab = b;
  return o;
});
const RING = [22, 8, 60, -10, 101, 14, 100, 52, 99, 92, 70, 103, 44, 100, 8, 96, -3, 66, 1, 42, 5, 14, 34, -4, 70, 4];
const layRings = () => services.forEach(o => { if (!o.ring) return; const b = getComputedStyle(o.box), w = parseFloat(b.width), h = parseFloat(b.height), n = RING.map((v, i) => (v / 100 * (i % 2 ? h : w)).toFixed(1)); o.ring.setAttribute('d', `M${n[0]} ${n[1]}C${n.slice(2).join(' ')}`); });
const jitter = (m, k) => { const v = Math.sin(m * 12.9898 + k * 78.233) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; };
let ringTip = null;

const PLAY = {
  /* Dos mitades que encajan, y la pluma lo da por bueno */
  mitades(o, s, dt) {
    const j = Math.max(s.j, o.pull), snap = j >= 1 ? 0 : 1 - j, open = snap * (small ? W * .1 : W * .105) + (1 - out(s.come)) * W * .75 + s.gone * W * .9;
    o.half.forEach((el, i) => { const d = i ? 1 : -1; el.style.transform = `translate(-50%,-50%) translate3d(${d * open}px,${d * snap * H * .05}px,0) rotate(${d * (snap * 7 + s.gone * 16)}deg)`; });
    const far = s.come < 1 || s.gone ? open * 1.3 : open * .25; o.a.style.transform = `translateX(${-far}px)`; o.b.style.transform = `translateX(${far}px)`;
    return drawRing(o, j > .995 && s.leave < .05, dt);
  },
  /* Las hojas caen y se sellan sin que nadie toque nada; el titular se escribe a máquina */
  pila(o, s) {
    const t = calm ? 99 : o.time, beat = 1.55, n = calm ? 3 : Math.floor(t / beat);
    o.obj.style.transform = `translate(-50%,-50%) translate3d(0,${-s.gone * H * 1.15}px,0) rotate(${s.gone * -9}deg)`;
    o.hojas.forEach((el, i) => {
      const m = n - ((n - i) % 4 + 4) % 4; if (m < 0) { el.style.visibility = 'hidden'; return; }
      const age = calm ? 9 : t - m * beat, p = expo(clamp(age / .75)), q = clamp((age - .5) / .15), r = jitter(m, 1) * 6, left = (m + 4) * beat - t;
      el.style.visibility = ''; el.style.zIndex = m + 1; el.style.opacity = calm ? 1 : clamp(left / .2);
      el.style.transform = `translate3d(${jitter(m, 2) * H * .022}px,${mix(-H * 1.05, jitter(m, 3) * H * .016, p)}px,0) rotate(${mix(r + 16, r, p)}deg)`;
      el.lastElementChild.style.opacity = q; el.lastElementChild.style.transform = `rotate(-11deg) scale(${mix(2, 1, q * q)})`;
    });
    const typed = calm ? 99 : Math.floor((t - .25) / .048); o.units.forEach((u, i) => { u.style.opacity = +(i < typed); u.classList.toggle('aqui', i === typed - 1 && t < .25 + o.units.length * .048 + 1.2); });
    fly(o, s); return span(t, 1.7, 2.2);
  },
  /* El vídeo sube y reparte las portadas como cartas; el titular entra como los subtítulos */
  baraja(o, s) {
    const t = calm ? 99 : o.time, v = small ? H * .0062 : Math.min(H, W * .625) / 100;
    o.obj.style.transform = `translate(-50%,-50%) translate3d(0,${(1 - out(s.come)) * H * .95 + s.gone * H * 1.1}px,0)`;
    o.tapas.forEach((el, i) => { const k = [-1, 1, -2, 2][i], p = expo(span(s.j, i * .13, i * .13 + .6)) * (1 - s.leave); el.style.transform = `translate3d(${k * 6.6 * p * v}px,${Math.abs(k) * 1.5 * p * v}px,0) rotate(${k * 4.8 * p}deg) scale(${mix(.86, 1, p)})`; el.style.zIndex = -Math.abs(k); });
    const word = Math.floor((t - .45) / .27); o.units.forEach((u, i) => { const q = clamp((t - .45 - i * .27) / .14); u.style.opacity = +(q > 0); u.style.transform = `scale(${mix(.8, 1, out(q))})`; u.classList.toggle('dice', i === word); });
    fly(o, s); return span(t, 2.3, 2.8);
  },
  /* La página se monta por bloques y la pluma rodea el botón que importa */
  web(o, s, dt) {
    o.obj.style.transform = 'translate(-50%,-50%) rotate(-1.6deg)';
    o.tiras.forEach((el, i) => { const p = expo(span(s.p, .02 + i * .1, .48 + i * .1)); el.style.transform = `translate3d(${(i % 2 ? 1 : -1) * (1 - p) * W * .95}px,0,0) rotate(${(i % 2 ? 1 : -1) * (1 - p) * 5}deg)`; });
    o.units.forEach((u, i) => { u.style.transform = `translateY(${(1 - expo(span(s.p, .2 + i * .13, .72 + i * .1))) * 112}%)`; });
    return drawRing(o, s.p >= 1, dt);
  }
};
const fly = (o, s) => { o.a.style.transform = `translateX(${-s.gone * W * .8}px)`; o.b.style.transform = `translateX(${s.gone * W * .8}px)`; };
function drawRing(o, won, dt) {
  o.ink = calm ? +won : clamp(o.ink + (won ? dt / .8 : -dt / .2)); o.ring.style.strokeDashoffset = 1 - soft(o.ink); o.box.style.opacity = +(o.ink > 0);
  if (won && o.ink < 1) { const p = o.ring.getPointAtLength(o.ring.getTotalLength() * soft(o.ink)).matrixTransform(o.ring.getScreenCTM()); ringTip = [p.x, p.y]; }
  return span(o.ink, .35, .9);
}
function servicesAt(t, dt) {
  ringTip = null; const now = clamp(Math.round(t - .5), 0, 3);
  services.forEach((o, i) => {
    const l = t - i, end = i === 3, on = l > -.14 && (end || l < 1.03); show(o.el, on); o.el.style.zIndex = i === now ? 1 : 0;
    if (i === now) o.tab.setAttribute('aria-current', 'true'); else o.tab.removeAttribute('aria-current');
    if (o.vid && !calm && on === o.vid.paused) on ? o.vid.play().catch(() => {}) : o.vid.pause();
    if (!on) { o.pull = o.ink = o.time = 0; return; }
    if (l > 0) o.time += dt; else o.time = 0;
    const leave = end ? 0 : span(l, .8, 1), s = { l, come: span(l, -.14, .14), p: span(l, -.1, .56), j: soft(span(l, .14, .56)), leave, gone: leave * leave };
    const said = PLAY[o.c.tipo](o, s, dt) * (1 - span(leave, 0, .3));
    o.text.style.opacity = said; o.text.style.visibility = said > .05 ? '' : 'hidden'; o.text.style.transform = `translateY(${(1 - said) * 22}px)`;
    for (const e of o.ev) { const p = expo(span(s.p, .1 + e.k * .09, .62 + e.k * .09)), far = (1 - p) * W * .5 + s.gone * W * .6; e.im.style.transform = `translate3d(${e.side * far}px,${(1 - p) * H * .12}px,0) rotate(calc(var(--r) + ${e.side * ((1 - p) * 26 + s.gone * 20)}deg))`; }
  });
}

/* ───── 5. Tearing the page ───── */
const tear = (() => {
  const cv = $('tear'), x = cv.getContext('2d'), over = $('over'); let full, top, low, edge, ready = false, own = 0;
  const make = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const k = c.getContext('2d'); k.scale(dpr, dpr); return [c, k]; };
  const trace = (k, pts, y) => { k.beginPath(); k.moveTo(-5, y); for (const p of pts) k.lineTo(p[0], p[1]); k.lineTo(W + 5, y); k.closePath(); };
  function take() {
    if (ready) return; ready = true; const rnd = random(77), mid = H * (small ? .37 : .52); let a = 0, b = 0; edge = []; const deep = [], high = [];
    for (let px = -4; px <= W + 8; px += 4) { a = a * .965 + (rnd() - .5) * 5.2; b = b * .8 + (rnd() - .5) * 5; const y = mid + a + (rnd() - .5) * 2; edge.push([px, y]); deep.push([px, y + 10 + b + a * .2]); high.push([px, y - 7 - b * .7]); }
    let k; [full, k] = make(); paperFill(k, W, H, css('--red')); paintText(over, k);
    const piece = (body, core, y) => { const [c, q] = make(); q.save(); trace(q, core, y); q.clip(); paperFill(q, W, H); q.restore(); q.save(); trace(q, body, y); q.clip(); q.drawImage(full, 0, 0, W, H); q.restore(); return c; };
    top = piece(high, edge, -5); low = piece(deep, edge, H + 5);
  }
  const pull = e => { own = Math.max(own, clamp(e.clientX / W * 1.06)); if (own > .97 && T < AT.ripped) scrollTo(0, STOP.socio * U); }; let down = false;
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); pull(e); }); cv.addEventListener('pointermove', e => { if (down) pull(e); }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { down = false; });
  let shown = 0, drop = 0;
  return {
    reset() { ready = false; cv.width = W * dpr; cv.height = H * dpr; }, take,
    at(rip, dt) {
      if (T < AT.leave - .1) own = 0; if (T < AT.leave) { shown = drop = 0; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); cv.style.pointerEvents = 'none'; $('over').style.opacity = 1; return 0; }
      const goal = Math.max(rip, own); shown = calm ? goal : shown + (goal - shown) * (1 - Math.exp(-dt * 9)); if (goal === 0 && shown < .004) shown = 0;
      const free = shown > .985; drop = calm ? +free : clamp(drop + (free ? dt / 1.1 : -dt / .5)); const f = drop * drop;
      $('over').style.opacity = shown > 0 ? 0 : 1; x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); cv.style.pointerEvents = drop > .3 ? 'none' : 'auto';
      if (!shown) { if (T > AT.leave) x.drawImage(full, 0, 0, W, H); $('over').style.opacity = 0; return shown; }
      const head = Math.round(shown * (W + 60)) - 10, slice = 4, gap = d => Math.min(H * .5, H * .3 * (d / W) ** 1.7 * 1.15);
      x.drawImage(full, head * dpr, 0, cv.width, cv.height, head, 0, W, H);
      const rise = -f * H * .75; x.save(); x.beginPath(); x.rect(0, -H, head, 3 * H); x.clip(); x.shadowColor = '#0009'; x.shadowBlur = 34 * dpr; x.shadowOffsetY = 16 * dpr; x.translate(0, rise); x.drawImage(top, 0, 0, W, H); x.restore();
      x.save(); x.translate(0, f * H * 1.15); x.translate(W, H); x.rotate(-f * .16); x.translate(-W, -H);
      x.fillStyle = '#0006'; x.filter = 'blur(12px)'; x.beginPath(); const end = Math.min(head, W), lip = i => edge[Math.floor(i / 4) + 1][1] + gap(head - i); for (let i = 0; i <= end; i += 24) x.lineTo(i, lip(i) - Math.min(16, (head - i) * .05)); for (let i = Math.floor(end / 24) * 24; i >= 0; i -= 24) x.lineTo(i, lip(i) + 26); x.fill(); x.filter = 'none';
      for (let i = 0; i < Math.min(head, W); i += slice) { const d = head - i, w = Math.min(slice, head - i); x.drawImage(low, i * dpr, 0, (w + 1) * dpr, cv.height, i - d * .012, gap(d), w + 1.2, H); }
      x.restore(); return shown;
    }
  };
})();

/* ───── 6. Proyectos: los cuatro a la vez, sobre la mesa ───── */
const cloth = $('mantel'), inner = $('interior'), jobs = [...document.querySelectorAll('.proyecto')].map(el => ({ el, img: el.querySelector('img') }));
let panPx = 0;
function projectsAt(t) {
  const e = out(span(t, AT.cases, AT.laid - .22)), off = soft(span(t, AT.sign, AT.sign + .6));
  cloth.style.transform = `translate3d(0,${(1 - e) * 108 - off * 112}%,0) rotate(${(1 - e) * 2.5 - off * 2.5}deg)`;
  inner.style.transform = `translate3d(0,${-panPx * span(t, AT.laid, AT.laid + AT.pan)}px,0)`;
  jobs.forEach((o, i) => { const p = calm ? 1 : expo(span(t, AT.cases + .3 + i * .07, AT.laid - .08 + i * .02)); o.img.style.transform = `translate3d(0,${(1 - p) * -H * .3}px,0) rotate(${(1 - p) * (i % 2 ? 14 : -14)}deg) scale(${mix(1.18, 1, p)})`; o.img.style.opacity = clamp(p * 3); });
}

/* ───── 6. You sign ───── */
const pad = $('pad'), q = pad.getContext('2d'), contract = $('contract'); let over = null, writing = null, signed = 0, sealed = 0, asked = false;
$('ours').setAttribute('d', strokes.map(s => 'M' + s.filter((_, i) => i % 3 === 0 || i === s.length - 1).map(p => p[0] + ' ' + p[1]).join('L')).join('')); $('ours').setAttribute('stroke-width', 21);
const spot = e => { const b = pad.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * pad.offsetWidth, (e.clientY - b.top) / b.height * pad.offsetHeight]; };
pad.addEventListener('pointerenter', e => { over = [e.clientX, e.clientY]; }); pad.addEventListener('pointerleave', () => { if (!writing) over = null; });
pad.addEventListener('pointerdown', e => { if (sealed) return; pad.setPointerCapture(e.pointerId); writing = { p: spot(e), r: 2.4, t: e.timeStamp }; });
pad.addEventListener('pointermove', e => { over = [e.clientX, e.clientY]; if (!writing) return; const p = spot(e), d = Math.hypot(p[0] - writing.p[0], p[1] - writing.p[1]), v = d / Math.max(1, e.timeStamp - writing.t), r = mix(writing.r, clamp(3.9 - v * 1.15, 1.1, 3.9), .35); q.fillStyle = css('--pen-ink'); dots(q, [...writing.p, writing.r], [...p, r]); signed += d; writing = { p, r, t: e.timeStamp }; if (signed > 60) $('padnote').textContent = 'Tú, desde hoy'; });
for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { writing = null; });
contract.addEventListener('submit', e => {
  e.preventDefault(); if (sealed) return; const name = contract.elements.name, mail = contract.elements.email; let miss = null;
  for (const f of [mail, name]) { const bad = !f.value.trim() || !f.checkValidity(); f.classList.toggle('miss', bad); f.setAttribute('aria-invalid', bad); if (bad) miss = f; }
  const done = $('done');
  if (miss) { done.textContent = miss === name ? 'Falta tu nombre.' : 'Escribe un email válido para poder contestarte.'; miss.focus(); return; } done.textContent = '';
  if (signed < 60 && !asked) { asked = true; $('padnote').textContent = done.textContent = 'Falta tu firma. Si prefieres no firmar, pulsa otra vez.'; return; }
  sealed = 1; const who = name.value.trim().split(' ')[0]; contract.querySelector('.sealbtn').style.display = 'none'; done.textContent = `Sellado, ${who}. Esto es una propuesta y todavía no envía el mensaje.`;
  const seal = $('seal'); seal.style.opacity = 1; if (calm) return;
  seal.animate([{ transform: 'scale(2.6) rotate(-30deg)', opacity: 0 }, { transform: 'scale(.94) rotate(-9deg)', opacity: 1, offset: .55, easing: 'ease-out' }, { transform: 'scale(1) rotate(-8deg)' }], { duration: 520, easing: 'cubic-bezier(.6,0,.9,.4)', fill: 'forwards' });
  contract.animate([{ translate: '0 0' }, { translate: '0 9px' }, { translate: '-3px -4px' }, { translate: '0 0' }], { duration: 300, delay: 290 });
});
function layPad() { if (signed && pad.width) return; pad.width = pad.offsetWidth * dpr; pad.height = pad.offsetHeight * dpr; q.setTransform(dpr, 0, 0, dpr, 0, 0); }

/* ───── Dirección ───── */
const ruler = document.createElement('div'); ruler.style.cssText = 'position:absolute;height:100svh;visibility:hidden'; document.body.append(ruler);
const track = $('track');
function layout() {
  W = innerWidth; H = innerHeight; U = ruler.offsetHeight || H; dpr = Math.min(devicePixelRatio || 1, 1.75); small = W <= 820;
  panPx = Math.max(0, inner.scrollHeight - H); if (panPx < 24) panPx = 0; times(panPx / U);
  track.style.height = (AT.end + 1) * U + 'px';
  hero && hero.mide(W, H, dpr); layClause(); layPad(); layRings(); tear.reset();
}

function relayout() { // conserva la parada en la que estaba quien mira
  const key = Object.keys(STOP).reduce((a, b) => Math.abs(STOP[b] - T) < Math.abs(STOP[a] - T) ? b : a), moved = scrollY > 4;
  layout(); if (moved) { scrollTo(0, STOP[key] * U); T = at2(); vel = 0; }
}

/* Scroll: un gesto, una parada. Un roce no mueve nada y un golpe fuerte no se salta ningún testimonio */
let vel = 0, hurry = false;
const at2 = () => scrollY / U;
function step(dir) {
  if (Math.abs(at2() - T) > .25) { hurry = true; return; } // si aún se está moviendo, un segundo gesto lo adelanta
  const y = at2(), next = dir > 0 ? STOPS.find(s => s > y + .04) : STOPS.findLast(s => s < y - .04);
  if (next !== undefined) scrollTo(0, next * U);
}
function go(t) { // desde el menú: cerca, se recorre; lejos, corte limpio
  if (calm || Math.abs(t - T) < 1.7) { scrollTo(0, t * U); return; }
  const s = $('stage'); s.getAnimations().forEach(a => a.cancel());
  s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: 'ease-out', fill: 'forwards' }).finished.then(() => { scrollTo(0, t * U); T = t; vel = 0; s.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }); }).catch(() => {});
}
const push = { last: 0, start: 0, sum: 0, avg: 0, sent: 0 };
if (!calm) {
  addEventListener('wheel', e => {
    if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return; // zoom y gestos laterales, como siempre
    e.preventDefault();
    const now = performance.now(), d = e.deltaY * (e.deltaMode === 1 ? 18 : e.deltaMode === 2 ? H : 1), a = Math.abs(d);
    const fresh = now - push.last > 170 || d * push.sum < 0 || (now - push.start > 380 && a > push.avg * 1.8 + 10) || (push.sent && now - push.sent > 1100 && a > 40 && a >= push.avg * .92);
    if (fresh) Object.assign(push, { start: now, sum: 0, avg: a, sent: 0 });
    push.last = now; push.sum += d; push.avg = push.avg * .8 + a * .2;
    if (!push.sent && Math.abs(push.sum) > 70) { push.sent = now; step(Math.sign(push.sum)); }
  }, { passive: false });
  // Con el dedo, lo mismo: un deslizamiento, una parada
  let finger = null;
  addEventListener('touchstart', e => { finger = e.touches.length === 1 && e.target.id !== 'pad' ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  addEventListener('touchmove', e => {
    if (e.touches.length > 1 || e.target.id === 'pad') { finger = null; return; }
    if (e.cancelable) e.preventDefault(); if (!finger) return;
    const dx = e.touches[0].clientX - finger[0], dy = e.touches[0].clientY - finger[1];
    if (Math.abs(dy) > 34 && Math.abs(dy) > Math.abs(dx) * 1.2) { finger = null; step(dy < 0 ? 1 : -1); }
  }, { passive: false });
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest('input,textarea') || (e.key === ' ' && e.target.closest('button,a'))) return;
    const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (dir) { e.preventDefault(); if (!e.repeat) step(dir); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); go(e.key === 'Home' ? 0 : AT.end); }
  });
}
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); scrollTo(0, AT.end * U); T = AT.end; setTimeout(() => contract.elements.name.focus({ preventScroll: true }), 80); });
document.querySelectorAll('[data-to]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(STOP[a.dataset.to]); }));

const scenes = { top: $('top'), terms: $('terms'), services: $('servicios'), partners: $('partners'), leaving: $('leaving'), cases: $('proyectos'), sign: $('sign') }, page2 = $('page2'), light = $('light'), nav = $('nav'), cover = $('cover'), witness = $('witness'), under = $('offyougo').parentElement;
let last = 0;
function follow(dt) { // T persigue al scroll sin pasar nunca del ritmo de cada tramo
  const goal = at2(), lag = goal - T;
  if (calm || Math.abs(lag) > 6) { T = goal; vel = 0; return; }
  if (Math.abs(lag) < .04) hurry = false;
  const max = pace(T) * (lag < 0 ? 2 : 1) * (hurry ? 3.2 : 1) * (1 + 2 * Math.max(0, Math.abs(lag) - 2.8)), want = clamp(lag * 3.4, -max, max);
  vel += (want - vel) * (1 - Math.exp(-dt * 14)); T += vel * dt; if (Math.abs(goal - T) < .0008 && Math.abs(vel) < .01) { T = goal; vel = 0; }
}
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; follow(dt); const t = T;
  stage(scenes.top, t < AT.terms); stage(scenes.terms, t > AT.curl - .05 && t < AT.serv - .08); stage(scenes.services, t >= AT.serv - .16 && t < AT.people); stage(scenes.partners, t > AT.close && t < AT.leave); stage(scenes.leaving, t > AT.red + .3 && t < AT.laid); stage(scenes.cases, t > AT.cases && t < AT.sign + .65); stage(scenes.sign, t > AT.sign - .02);
  light.style.opacity = mix(hero ? hero.luz : 1, 1, span(t, AT.curl, AT.terms)) * (1 - .45 * span(t, AT.terms, AT.terms + .4)) * (1 - span(t, AT.flood, AT.serv)) + .5 * span(t, AT.cases + .2, AT.laid);
  const cloth0 = t > AT.cases + .52 && t < AT.sign + .32; nav.classList.toggle('on-desk', (!hero || hero.oscura) && t < (hero && hero.cambia || .84)); elige.classList.toggle('fuera', t > .3); nav.classList.toggle('light-text', t > AT.flood + .2 && !cloth0); nav.classList.toggle('on-card', t > AT.close + .5 && t < AT.red + .25);

  if (t < AT.terms) { portadaAt(t, dt); aim(W * (small ? 1.1 : .96), t > AT.curl + .7 ? H * .97 : H * 1.35, 1.2, 10, .62, .09); }
  else if (hero && hero.duerme) hero.duerme();

  if (t > AT.curl - .05 && t < AT.serv) {
    const c = span(t, AT.curl, AT.terms), libre = hero && hero.origen && !calm, e = libre ? soft(span(c, .34, .96)) : 1, [x0, y0, w0, h0] = libre ? hero.origen() : [0, 0, W, H], m = -.02;
    legal.style.opacity = span(c, libre ? .78 : .86, 1); page2.style.cssText = `left:${mix(x0, W * m, e)}px;width:${mix(w0, W * (1 - 2 * m), e)}px;top:${mix(y0, H * m, e)}px;height:${mix(h0, H * 1.04, e)}px;visibility:${libre && c > 0 || !libre && c >= (calm ? .5 : hero ? hero.tarde : 0) ? 'visible' : 'hidden'}`;
    if (calm) clauseAt(1, 0, +(t > 2.8)); else clauseAt(span(t, AT.strike, AT.struck), span(t, AT.fall, 3.95), span(t, AT.plain, AT.joined));
    if (calm) legal.style.opacity = +(c >= .5 && t <= 2.8);
    const sx = soft(span(t, AT.line, AT.flood)), sy = span(t, AT.flood, AT.serv - .1) ** 3; raya.style.transform = `scale(${sx},${mix(5 / H, 1, sy)})`;
    if (t > AT.terms) { if (strikeHead) aim(...strikeHead, 0, 0, .62, .5); else if (sx > 0 && sx < 1) aim(W * sx, raya.y, 0, 4, .62, .6); else if (sx >= 1) aim(W * 1.1, H * .3, 1.6, 10, .62, .1); else aim(W * (small ? .7 : .9), H * .97, .8, 10, .62, .09); }
  }
  if (t >= AT.serv - .16 && t < AT.people) { servicesAt(Math.min((t - AT.serv) / AT.each, 3.8), dt); if (ringTip) aim(...ringTip, 0, 0, .6, .7); else aim(W * 1.02, H * .24, 1.6, 12, .6, .07); }
  else if (services[2].vid && !services[2].vid.paused) services[2].vid.pause();
  if (t > AT.close && t < AT.leave) {
    const e = span(t, AT.close, AT.people), way = span(t, STOP.clientes, STOP.c3) * 3, w = Math.min(2, Math.floor(way)); cover.style.transform = `translate3d(${(1 - out(clamp(e * 1.7))) * 101}%,0,0)`;
    openAt = way >= 3 ? 3 : w + soft(span(way - w, .06, .94)); peopleAt(e, openAt, span(t, AT.red, AT.full), dt);
    const p = folk.find(f => f.ink > 0 && f.ink < 1 && Math.abs(openAt - folk.indexOf(f)) < .2), k = folk[Math.round(openAt)], r = k.sig.getBoundingClientRect();
    if (t > AT.red) aim(W * 1.1, H * .2, 2, 10, .7, .08); else if (p) { const b = p.sig.getBoundingClientRect(), u = soft(p.ink); aim(b.left + b.width * u, b.top + b.height * (.52 + .13 * Math.sin(u * 38)), 0, Math.sin(u * 30) * 2, .6, .6); } else if (e > .3) aim(Math.min(r.right + W * .015, W * .9), r.top + r.height * .72, .7, 9, .6, .1);
  }
  if (t > AT.red + .3 && t < AT.laid) {
    const w = expo(span(t, AT.red + .42, AT.leave)); $('over').firstElementChild.firstElementChild.style.transform = w < 1 ? `translateY(${(1 - w) * 110}%)` : 'none'; $('tearhint').style.opacity = span(t, AT.full, AT.leave); show(under, t >= AT.leave);
    if (t >= AT.leave) tear.take(); const s = tear.at(span(t, AT.rip, AT.ripped), dt); under.style.transform = `translateY(${(1 - out(clamp((s - .15) / .85))) * 7}svh)`; if (t >= AT.leave) aim(W * 1.1, H * .1, 2, 12, .6, .08);
  }
  if (t > AT.cases && t < AT.sign + .65) { projectsAt(t); aim(W * 1.1, H * .1, 2, 12, .6, .08); }
  if (t > AT.sign - .02) {
    const e = out(span(t, AT.sign + .12, AT.end - .1)); witness.style.transform = `translateY(${(1 - e) * 90}svh)`; contract.style.transform = `translateY(${(1 - e) * 80}svh) rotate(${mix(3, -1, e)}deg)`;
    const b = pad.getBoundingClientRect(); if (writing || over) aim(...over, writing ? 0 : .35, 0, .62, .85); else aim(sealed ? W * .97 : b.left + b.width * (signed ? 1.02 : .3), b.top + b.height * .7, .5, 6, .62, .1);
  }
  movePen(dt); requestAnimationFrame(frame);
}
/* Primero la portada; las imágenes de las demás escenas, en cuanto está en pantalla */
function rest() { root.classList.add('todo'); document.querySelectorAll('[data-src]').forEach(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); }); Promise.all(jobs.map(o => o.img.decode().catch(() => {}))).then(() => { if (W && Math.abs(Math.max(0, inner.scrollHeight - H) - panPx) > 24) relayout(); }); }
const whenReady = () => scrollY > 40 ? rest() : setTimeout(rest, 250);
document.readyState === 'complete' ? whenReady() : addEventListener('load', whenReady); addEventListener('scroll', () => { if (!root.classList.contains('todo')) rest(); }, { once: true });
const loaded = Promise.all([document.fonts.load("500 60px 'EB Garamond'"), document.fonts.load("700 20px 'Courier Prime'"), document.fonts.load("60px 'Herr Von Muellerhoff'"), paper.decode()]).catch(() => {});
Promise.race([loaded, new Promise(r => setTimeout(r, 2500))]).then(() => {
  ponPortada(cual); layout(); pen.x = W * 1.1; pen.y = H * 1.3; last = performance.now(); T = at2(); requestAnimationFrame(frame); root.dataset.intro = 'done';
  let wait; addEventListener('resize', () => { if (touch && innerWidth === W) return; // el teclado o la barra del navegador no descolocan nada
    clearTimeout(wait); wait = setTimeout(relayout, 120); });
});
})();
