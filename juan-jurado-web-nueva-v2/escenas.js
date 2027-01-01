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
  Object.assign(AT, { curl: .04, terms: 1.3, line: 1.95, flood: 2.22, serv: 2.6, each: 1.15, close: 7.02, people: 7.7, red: 10.2, full: 10.85, leave: 11.15, rip: 11.25, ripped: 12.15, cases: 12.5, laid: 13.4, pan, steps: 13.5 + pan, sign: 14.62 + pan, end: 15.6 + pan });
  Object.assign(STOP, { inicio: 0, servicios: 1.75, s0: SERVICE(0), s1: SERVICE(1), s2: SERVICE(2), s3: SERVICE(3), clientes: 7.8, c1: 8.6, c2: 9.4, porque: 11.17, socio: 12.4, proyectos: 13.42, proceso: 14.56 + pan, contacto: AT.end });
  STOPS = [...new Set([...Object.values(STOP), STOP.proyectos + pan])].sort((a, b) => a - b);
}
/* Ritmo máximo de cada tramo, en pantallas por segundo: por mucho que se empuje, nada pasa más deprisa */
const PACE = [[1.75, .8], [3.36, .74], [6.9, .68], [9.45, .76], [11.17, .8], [12.4, .62], [99, .74]];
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

/* ───── 1. Portada: qué hago, a la vista ───── */
const strokes = window.SIGNATURE.map(s => { const a = []; for (let i = 0; i < s.length; i += 3) a.push([s[i], s[i + 1], s[i + 2]]); return a; });
const puesta = $('portada'), lema = puesta.querySelector('.texto'), hero = window.PORTADA(puesta.querySelector('.lienzo'), ASSET_DIR), TARDE = .89; // a partir de aquí, el papel ya es la página siguiente
{ const abre = () => requestAnimationFrame(() => requestAnimationFrame(() => puesta.classList.add('lista'))); if (hero) hero.listo.then(abre, abre); else abre(); }
function portadaAt(t, dt) {
  const c = span(t, AT.curl, AT.terms), f = calm ? +(c < .5) : 1 - span(c, .03, .3);
  lema.style.opacity = f; lema.style.transform = calm ? 'none' : `translate3d(0,${-soft(span(c, 0, .5)) * H * .09}px,0)`; lema.style.visibility = f ? '' : 'hidden';
  puesta.style.setProperty('--m', (calm ? 0 : span(c, 0, .5) * 22) + 'svh'); if (hero) hero.cuadro(t, calm ? 0 : c, dt, calm);
  puesta.style.visibility = calm && c >= .5 ? 'hidden' : ''; puesta.style.opacity = calm ? 1 : 1 - span(c, TARDE, 1);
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

/* ───── 2. Los cuatro servicios, de un vistazo ───── */
const SERVICES = [
  { id: 'ia', name: 'IA en tu negocio', si: 'Si sabes que la IA puede ayudarte, pero no por dónde empezar.', pide: 'la IA en mi negocio', thumb: 'vista-ia',
    text: 'Miro cómo trabaja tu empresa, te digo dónde merece la pena la IA y dónde no, y la dejo funcionando con tu equipo.',
    list: ['Diagnóstico: qué hacer con IA y en qué orden', 'Propuesta con alcance, acciones y presupuesto', 'Puesta en marcha y revisión continua'], pie: 'Ejemplo de diagnóstico' },
  { id: 'automatizacion', name: 'Automatización', si: 'Si tu equipo pierde horas en tareas que podrían estar automatizadas.', pide: 'automatizar tareas', thumb: 'vista-auto',
    text: 'Conecto las herramientas que ya usas para que el trabajo repetido salga solo. Menos tareas manuales y más tiempo para lo que importa.',
    list: ['Mensajes de WhatsApp, web y email, contestados', 'Citas, pedidos y recordatorios, apuntados', 'Facturas y documentos, leídos y guardados', 'Informes que llegan hechos'], pie: 'Ejemplo de lo que puede salir solo' },
  { id: 'video', name: 'Vídeo y contenido', si: 'Si necesitas vídeo y contenido cada semana y no llegas a todo.', pide: 'vídeo y contenido con IA', thumb: 'npl-poster',
    text: 'Vídeos, anuncios y publicaciones con el estilo de tu marca, hechos con IA: guion, imagen, voz y montaje. Sin organizar un rodaje.',
    list: ['Vídeos para redes y para tu web', 'Imágenes y vídeos para tus anuncios', 'Un formato propio que se repite cada semana'], pie: '<a href="https://www.youtube.com/@noticiasparallevar_es" target="_blank" rel="noopener">Noticias para llevar</a>, un proyecto mío' },
  { id: 'web', name: 'Web y marketing', si: 'Si tu web tiene años y no convierte como debería.', pide: 'mi web y mis campañas', thumb: 'web-lit-poster',
    text: 'Una web a medida que carga rápido, posiciona bien y convierte visitas en clientes. Y las campañas para llenarla.',
    list: ['Diseño y desarrollo web', 'Campañas en Google, Meta y LinkedIn', 'SEO y analítica, para saber qué te trae clientes', 'CRM y email marketing'], pie: 'Anuncio y web de LIT, y web de Artema' }
];
const indice = $('indice'), raya = $('raya');
const filas = SERVICES.map((s, n) => {
  const li = document.createElement('li'); li.className = 'fila ' + s.id;
  li.innerHTML = `<i class="regla"></i><a href="#${s.id}"><b><span>${s.name}</span></b><img data-src="${ASSET_DIR}${s.thumb}.webp" alt=""><em>${s.si}</em></a>`;
  li.lastElementChild.addEventListener('click', e => { e.preventDefault(); go(SERVICE(n)); }); $('filas').append(li);
  return { li, a: li.lastElementChild, regla: li.firstElementChild, name: li.querySelector('span'), img: li.querySelector('img'), si: li.querySelector('em') };
});
const lema2 = indice.querySelector('h2 span');
function indiceAt(t) {
  const e = (a, d = .4) => calm ? +(t > 1) : expo(span(t, a, a + d)), sx = calm ? 0 : soft(span(t, AT.line, AT.flood)), sy = span(t, AT.flood, AT.serv - .1) ** 2.4;
  lema2.style.transform = `translateY(${(1 - e(1.08)) * 115}%)`;
  filas.forEach((f, i) => {
    const d = 1.14 + i * .055, p = e(d + .1, .42);
    f.regla.style.transform = `scaleX(${e(d)})`; f.name.style.transform = `translateY(${(1 - e(d + .04)) * 115}%)`; f.si.style.opacity = clamp(p * 1.6 - .6) * (i ? 1 : 1 - span(sx, .5, 1));
    f.img.style.setProperty('--p', 1 - p); f.img.style.opacity = clamp(p * 2) * (i ? 1 : 1 - span(sx, .6, 1));
  });
  filas[0].a.classList.toggle('roja', sx > .1); raya.style.transform = `scale(${sx},${mix(raya.h / H, 1, sy)})`;
}
function layIndice() { const r = filas[0].li, y = r.offsetTop + r.parentElement.offsetTop; raya.h = r.offsetHeight; raya.style.transformOrigin = `0 ${y / (1 - r.offsetHeight / H)}px`; }

/* ───── 3. Cada servicio: a la izquierda qué es, a la derecha una sola demostración ───── */
const TAREAS = [['Contestar lo de siempre', 1], ['Pasar facturas a una hoja', 1], ['Comer con un cliente', 0], ['Encontrar un documento', 1], ['Preparar el informe del mes', 1], ['Decidir los precios', 0]];
const ENTRADAS = [['Te escriben por WhatsApp: «¿Tenéis hueco el jueves?»', 'Cita apuntada'], ['Llega una factura por email', 'Leída y guardada'], ['Alguien rellena el formulario de tu web', 'Contestado'], ['Un cliente tiene cita mañana', 'Recordatorio enviado'], ['Entra un pedido en tu tienda', 'Pedido registrado'], ['Se acaba el mes', 'Informe hecho']];
const ARO = 'M24 7C52 -2 92 4 97 27C101 50 62 61 33 57C8 54 -2 38 4 23C9 9 34 2 62 5', TIC = 'M4 24C8 27 13 35 16 41C23 25 35 10 50 3';
const film = (f, label) => `<video data-src="${ASSET_DIR}${f}.mp4" poster="${ASSET_DIR}${f}-poster.webp" muted loop playsinline preload="none" aria-label="${label}"></video>`;
const DEMO = {
  ia: () => `<div class="semana"><h4>Un lunes cualquiera</h4><ul>${TAREAS.map(([t, ia]) => `<li>${t}<b class="${ia ? 'ia' : ''}">${ia ? `IA<svg viewBox="0 0 100 60" aria-hidden="true"><path pathLength="1" d="${ARO}"/></svg>` : 'Tú'}</b></li>`).join('')}</ul></div>`,
  automatizacion: () => `<i class="ranura"></i><div class="cinta" aria-hidden="true">${ENTRADAS.map(([a, b]) => `<div class="entrada"><p>${a}</p><h4>${b}<svg viewBox="0 0 54 44"><path pathLength="1" d="${TIC}"/></svg></h4></div>`).join('')}</div><i class="ranura"></i>`,
  video: () => `<div class="baraja">${['serie', 'pib', 'basket', 'tenis'].map(f => `<img class="tapa" data-src="${ASSET_DIR}tapa-${f}.webp" alt="">`).join('')}${film('npl', 'Un vídeo de Noticias para llevar')}</div>`,
  web: () => `<div class="pantalla uno">${film('web-lit', 'La web de LIT Hydration')}</div><div class="pantalla dos">${film('web-artema', 'La web de Artema')}</div><div class="pantalla tres"><img data-src="${ASSET_DIR}ev-agua.webp" alt="Un anuncio de LIT Hydration"></div>`
};
const contactar = matter => { const f = $('contract').elements.matter; f.value = matter; go(STOP.contacto); };
const services = SERVICES.map((c, n) => {
  const el = document.createElement('article'); el.className = 'servicio'; el.id = c.id;
  el.innerHTML = `<h3>${c.name}</h3><p>${c.text}</p><div class="demo d-${c.id}">${DEMO[c.id]()}</div><p class="pie">${c.pie}</p><ul class="incluye">${c.list.map(l => `<li>${l}</li>`).join('')}</ul><button class="boton" type="button">Lo quiero para mi negocio</button>`;
  $('exhibits').append(el); el.querySelector('button').addEventListener('click', () => contactar(c.pide));
  const all = s => [...el.querySelectorAll(s)], o = { c, el, h: el.querySelector('h3'), parts: [el.children[1], ...all('.incluye li'), el.querySelector('button')], pie: el.querySelector('.pie'), demo: el.querySelector('.demo'), vids: all('video'), marks: all('.semana b').map(b => ({ b, path: b.querySelector('path') })), rows: all('.entrada').map(r => ({ r, h: r.lastElementChild, tic: r.querySelector('path') })), tapas: all('.tapa'), pages: all('.pantalla'), time: 0 };
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>${c.name}</span>`; b.addEventListener('click', () => go(SERVICE(n))); $('tabs').append(b); o.tab = b;
  return o;
});
let ringTip = null, nameFrom = 0;
function layServices() { const a = filas[0].name.parentElement, r = filas[0].li; nameFrom = r.parentElement.offsetTop + r.offsetTop + a.offsetTop - services[0].h.offsetTop; for (const o of services) { o.H = o.demo.offsetHeight; if (o.tapas.length) { const w = o.demo.firstElementChild.offsetWidth; o.abre = clamp(((o.demo.offsetWidth - w) / 2 - o.H * .085) / (w * .86) * 50, 5, 24); } o.E = o.rows.length ? o.rows[0].r.offsetHeight - 1 : 0; } }

const PLAY = {
  /* El diagnóstico: la pluma recorre la lista y rodea lo que puede hacer la IA */
  ia(o, s) {
    o.demo.firstElementChild.style.transform = `translate3d(0,${(1 - s.come) * H * 1.05 - s.gone * H * 1.1}px,0) rotate(${mix(9, 1.6, s.come) - s.gone * 9}deg)`;
    let t = calm ? 99 : o.time - .95;
    for (const m of o.marks) { const d = m.path ? .62 : .3, k = clamp(t / d); m.b.style.opacity = clamp(k * 5); if (m.path) { m.path.style.strokeDashoffset = 1 - soft(k); if (k > 0 && k < 1 && !s.leave) { const p = m.path.getPointAtLength(m.path.getTotalLength() * soft(k)).matrixTransform(m.path.getScreenCTM()); ringTip = [p.x, p.y]; } } t -= d + .05; }
  },
  /* La cinta sale sola: entra algo por arriba y queda hecho */
  automatizacion(o, s) {
    const beat = 2.3, t = calm ? 0 : o.time, n = Math.floor(t / beat), ph = 2 + n + expo(clamp((t - n * beat) / .8)), top = Math.ceil(ph - 1e-4), E = o.E, drop = (1 - s.come) * -o.H * 1.02 + s.gone * o.H * 1.02;
    o.rows.forEach((r, j) => { const m = top - ((top - j) % 6 + 6) % 6, done = calm || m < 3 ? 1 : clamp((t - (m - 3) * beat - .95) / .4); r.r.style.transform = `translate3d(0,${(ph - m) * E + drop}px,0)`; r.h.style.opacity = clamp(done * 3); r.tic.style.strokeDashoffset = 1 - soft(done); });
  },
  /* El vídeo sube y reparte las portadas como cartas */
  video(o, s) {
    o.demo.firstElementChild.style.transform = `translate3d(0,${(1 - s.come) * H * .95 + s.gone * H * 1.1}px,0)`;
    o.tapas.forEach((el, i) => { const k = [-1, 1, -2, 2][i], p = (calm ? 1 : expo(span(s.l, .2 + i * .05, .56 + i * .03))) * (1 - s.leave); el.style.transform = `translate3d(${k * o.abre * p}%,${Math.abs(k) * 1.8 * p}%,0) rotate(${k * 4.4 * p}deg) scale(${mix(.86, 1, p)})`; el.style.zIndex = -Math.abs(k); });
  },
  /* Del anuncio a la web: las piezas reales entran una sobre otra */
  web(o, s) { o.pages.forEach((el, i) => { const p = calm ? 1 : expo(span(s.l, .02 + i * .1, .48 + i * .07)); el.style.transform = `translate3d(${(1 - p) * W * .6}px,${(1 - p) * H * .06}px,0) rotate(${(1 - p) * 9 + [0, 0, -4][i]}deg)`; }); }
};
function servicesAt(t, dt) {
  ringTip = null; const now = clamp(Math.round(t - .5), 0, 3); $('tabs').style.opacity = span(t, .25, .5);
  services.forEach((o, i) => {
    const l = t - i, end = i === 3, on = l > -.07 && (end || l < 1.04); show(o.el, on); o.el.style.zIndex = i === now ? 1 : 0;
    if (i === now) o.tab.setAttribute('aria-current', 'true'); else o.tab.removeAttribute('aria-current');
    for (const v of o.vids) if (!calm && on === v.paused && !v.dataset.src) on ? v.play().catch(() => {}) : v.pause();
    if (!on) { o.time = 0; return; }
    if (l > 0) o.time += dt; else o.time = 0;
    const leave = end ? 0 : span(l, .8, 1.02), off = span(leave, 0, .55), s = { l, leave, gone: leave * leave, come: calm ? 1 : expo(span(l, -.04, .5)) }, up = calm ? 0 : off * H * -.05;
    const inn = a => calm ? +(l > .1) : expo(span(l, a, a + .32));
    if (i) { o.h.style.opacity = inn(.05) * (1 - off); o.h.style.transform = `translateY(${(calm ? 0 : (1 - inn(.05)) * H * .11) + up}px)`; }
    else { o.h.style.opacity = 1 - off; o.h.style.transform = `translateY(${nameFrom * (1 - soft(span(l, calm ? -.1 : 0, calm ? -.05 : .24))) + up}px)`; }
    o.parts.forEach((p, k) => { const q = inn((i ? .13 : .2) + k * .025); p.style.opacity = q * (1 - off); p.style.transform = `translateY(${calm ? 0 : (1 - q) * 26 + up}px)`; });
    o.pie.style.opacity = inn(.24) * (1 - off); o.demo.style.opacity = calm ? inn(0) * (1 - off) : 1;
    PLAY[o.c.id](o, s, dt);
  });
}

/* ───── Cómo se empieza: la pluma une los tres pasos ───── */
const proceso = $('proceso'), hilo = $('hilo'), pasos = [...proceso.querySelectorAll('li')], titulo = proceso.querySelector('h2 span'), seguro = proceso.querySelector('.seguro');
const ONDA = x => 30 + 13 * Math.sin(x * 9.2 + .6) * (1 - x * .5) + 5 * Math.sin(x * 23);
const layHilo = () => { hilo.setAttribute('viewBox', small ? '0 0 60 1200' : '0 0 1200 60'); hilo.firstElementChild.setAttribute('d', 'M' + Array.from({ length: 121 }, (_, i) => (small ? [ONDA(i / 120), i * 10] : [i * 10, ONDA(i / 120)]).map(v => v.toFixed(1)).join(' ')).join('L')); };
function pasosAt(t) {
  const e = (a, d = .4) => calm ? +(t > AT.steps + .3) : expo(span(t, AT.steps + a, AT.steps + a + d)), line = calm ? 1 : soft(span(t, AT.steps + .36, AT.steps + .98)), off = span(t, AT.sign + .05, AT.sign + .42);
  show(proceso, off < 1); proceso.style.opacity = 1 - off; proceso.style.transform = calm ? 'none' : `translateY(${-off * 14}svh)`;
  titulo.style.transform = `translateY(${(1 - e(.24)) * 115}%)`; seguro.style.opacity = e(.5);
  hilo.style.clipPath = small ? `inset(0 -20px ${(1 - line) * 100}% -20px)` : `inset(-20px ${(1 - line) * 100}% -20px 0)`;
  pasos.forEach((li, i) => { const p = calm ? 1 : expo(clamp((line - i * .36) / .3)); li.style.opacity = clamp(p * 1.4); li.style.transform = `translateY(${(1 - p) * 34}px)`; });
  if (line > 0 && line < 1 && !small) { const b = hilo.getBoundingClientRect(); return [b.left + b.width * line, b.top + b.height * ONDA(line) / 60]; }
  return null;
}

/* ───── 4. Testimonios ───── */
const PEOPLE = [
  { id: 'gracia', name: 'Juan Gracia', cargo: 'CEO de Performanze', sig: 'Performanze', tone: 'var(--blue)', h: 57, say: '«Estratégico, capaz, creativo y con una capacidad muy alta para entender al cliente. Un perfil 360º que quieres tener siempre a tu lado.»' },
  { id: 'gonzalez', name: 'Francisco González', cargo: 'CEO de Velarque', sig: 'Velarque', tone: 'var(--ink)', h: 62, say: '«Juan nos está ayudando a montar toda la estrategia digital de muchos de nuestros clientes desde cero. Profesional, directo y resolutivo.»' },
  { id: 'collantes', name: 'Miguel Collantes', cargo: 'CEO & Project Manager de Whiteblock Agency', sig: 'Whiteblock', tone: 'var(--blue)', h: 63, say: '«Es un perfil resolutivo, metódico y con criterio. Una visión estratégica muy clara del entorno digital.»' },
  { tone: 'var(--red)', say: '', sig: '' } // la última carpeta no es un cliente: se abre y es la página siguiente
];
const dividers = $('dividers'), PERSON = ['clientes', 'c1', 'c2', 'porque']; let openAt = 0;
const folk = PEOPLE.map((p, i) => {
  const d = document.createElement('article'); d.className = 'divider'; d.style.setProperty('--tone', p.tone); d.style.setProperty('--tab', `${10 + i * 20}svh`);
  d.innerHTML = `<div class="window"></div><button class="tab" type="button" aria-label="${p.name || 'Por qué yo'}">${p.name ? p.name.split(' ').pop() : 'Por qué yo'}</button><div class="who">${p.id ? `<img style="--alto:${p.h}" data-src="${ASSET_DIR}cliente-${p.id}.webp" alt="${p.name}, ${p.cargo}">` : '<i></i>'}</div><blockquote>${p.say}${p.cargo ? `<b>${p.name}, ${p.cargo}</b>` : ''}</blockquote><div class="sig" aria-hidden="true">${p.sig}</div>`;
  d.addEventListener('click', () => go(STOP[PERSON[i]])); dividers.append(d);
  return { el: d, tab: d.children[1], win: d.children[0], img: d.querySelector('.who').firstElementChild, say: d.querySelector('blockquote'), sig: d.querySelector('.sig'), name: p.name, ink: 0, x: 0 };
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
  const e = out(span(t, AT.cases, AT.laid - .22)), off = soft(span(t, AT.steps, AT.steps + .6));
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
  hero && hero.mide(W, H, dpr); layIndice(); layServices(); layHilo(); layPad(); tear.reset();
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

const scenes = { top: $('top'), terms: $('indice'), services: $('servicios'), partners: $('partners'), leaving: $('leaving'), cases: $('proyectos'), steps: proceso, sign: $('sign') }, page2 = $('page2'), light = $('light'), nav = $('nav'), cover = $('cover'), witness = $('witness'), under = $('offyougo').parentElement, pieza = document.querySelector('#sign footer');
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
  stage(scenes.top, t < AT.terms); stage(scenes.terms, t > AT.curl - .05 && t < AT.serv - .06); stage(scenes.services, t >= AT.serv - .08 && t < AT.people); stage(scenes.partners, t > AT.close && t < AT.leave); stage(scenes.leaving, t > AT.red + .3 && t < AT.laid); stage(scenes.cases, t > AT.cases && t < AT.steps + .65); stage(scenes.steps, t > AT.steps && t < AT.sign + .45); stage(scenes.sign, t > AT.steps - .02);
  light.style.opacity = mix(.42, 1, span(t, AT.curl, AT.terms)) * (1 - .45 * span(t, AT.terms, AT.terms + .4)) * (1 - .7 * span(t, AT.flood, AT.serv)) * (1 - span(t, AT.close, AT.people)) + .5 * span(t, AT.cases + .2, AT.laid);
  const cloth0 = t > AT.cases + .52 && t < AT.steps + .32; nav.classList.toggle('on-desk', t < 1.08); nav.classList.toggle('light-text', t > AT.flood + .2 && !cloth0); nav.classList.toggle('on-card', t > AT.close + .5 && t < AT.red + .25);

  if (t < AT.terms) { portadaAt(t, dt); aim(W * (small ? 1.1 : .96), t > AT.curl + .7 ? H * .97 : H * 1.35, 1.2, 10, .62, .09); }

  if (t > AT.curl - .05 && t < AT.serv) {
    page2.style.visibility = span(t, AT.curl, AT.terms) >= (calm ? .5 : TARDE) ? 'visible' : 'hidden'; indiceAt(t);
    if (t > AT.terms) aim(W * 1.1, H * .9, 1.6, 10, .62, .08);
  }
  if (t >= AT.serv - .08 && t < AT.people) { servicesAt(Math.min((t - AT.serv) / AT.each, 3.8), dt); if (ringTip) aim(...ringTip, 0, 0, .6, .6); else aim(W * 1.06, H * .3, 1.6, 12, .6, .07); }
  else for (const o of services) for (const v of o.vids) if (!v.paused) v.pause();
  if (t > AT.close && t < AT.leave) {
    const e = span(t, AT.close, AT.people), way = span(t, STOP.clientes, AT.red) * 3, w = Math.min(2, Math.floor(way)); cover.style.transform = `translate3d(${(1 - out(clamp(e * 1.7))) * 101}%,0,0)`;
    openAt = way >= 3 ? 3 : w + soft(span(way - w, .06, .94)); peopleAt(e, openAt, span(t, AT.red, AT.full), dt);
    const p = folk.find(f => f.name && f.ink > 0 && f.ink < 1 && Math.abs(openAt - folk.indexOf(f)) < .2), k = folk[Math.round(openAt)], r = k.sig.getBoundingClientRect();
    if (t > AT.red) aim(W * 1.1, H * .2, 2, 10, .7, .08); else if (p) { const b = p.sig.getBoundingClientRect(), u = soft(p.ink); aim(b.left + b.width * u, b.top + b.height * (.52 + .13 * Math.sin(u * 38)), 0, Math.sin(u * 30) * 2, .6, .6); } else if (e > .3) aim(Math.min(r.right + W * .015, W * .9), r.top + r.height * .72, .7, 9, .6, .1);
  }
  if (t > AT.red + .3 && t < AT.laid) {
    const w = expo(span(t, AT.red + .42, AT.leave)); $('over').firstElementChild.firstElementChild.style.transform = w < 1 ? `translateY(${(1 - w) * 110}%)` : 'none'; $('tearhint').style.opacity = span(t, AT.full, AT.leave); show(under, t >= AT.leave);
    if (t >= AT.leave) tear.take(); const s = tear.at(span(t, AT.rip, AT.ripped), dt); under.style.transform = `translateY(${(1 - out(clamp((s - .15) / .85))) * 7}svh)`; if (t >= AT.leave) aim(W * 1.1, H * .1, 2, 12, .6, .08);
  }
  if (t > AT.cases && t < AT.steps + .65) { projectsAt(t); aim(W * 1.1, H * .1, 2, 12, .6, .08); }
  if (t > AT.steps) {
    const hilada = pasosAt(t);
    const e = out(span(t, AT.sign + .12, AT.end - .1)); witness.style.transform = `translateY(${(1 - e) * 104}svh)`; pieza.style.opacity = span(t, AT.sign + .35, AT.sign + .7); pieza.style.visibility = t > AT.sign + .35 ? '' : 'hidden'; contract.style.transform = `translateY(${(1 - e) * 80}svh) rotate(${mix(3, -1, e)}deg)`;
    const b = pad.getBoundingClientRect(); if (t < AT.sign + .1) { if (hilada) aim(...hilada, 0, 0, .6, .6); else aim(W * (small ? 1.2 : 1.02), H * .62, 1.4, 10, .6, .08); } else if (writing || over) aim(...over, writing ? 0 : .35, 0, .62, .85); else aim(sealed ? W * .97 : b.left + b.width * (signed ? 1.02 : .3), b.top + b.height * .7, .5, 6, .62, .1);
  }
  movePen(dt); requestAnimationFrame(frame);
}
/* Primero la portada; las imágenes de las demás escenas, en cuanto está en pantalla */
function rest() { root.classList.add('todo'); document.querySelectorAll('[data-src]').forEach(m => { m.src = m.dataset.src; m.removeAttribute('data-src'); }); Promise.all(jobs.map(o => o.img.decode().catch(() => {}))).then(() => { if (W && Math.abs(Math.max(0, inner.scrollHeight - H) - panPx) > 24) relayout(); }); }
const whenReady = () => scrollY > 40 ? rest() : setTimeout(rest, 250);
document.readyState === 'complete' ? whenReady() : addEventListener('load', whenReady); addEventListener('scroll', () => { if (!root.classList.contains('todo')) rest(); }, { once: true });
const loaded = Promise.all([document.fonts.load("500 60px 'EB Garamond'"), document.fonts.load("700 20px 'Courier Prime'"), document.fonts.load("60px 'Herr Von Muellerhoff'"), paper.decode()]).catch(() => {});
Promise.race([loaded, new Promise(r => setTimeout(r, 2500))]).then(() => {
  layout(); pen.x = W * 1.1; pen.y = H * 1.3; last = performance.now(); T = at2(); requestAnimationFrame(frame); root.dataset.intro = 'done';
  let wait; addEventListener('resize', () => { if (touch && innerWidth === W) return; // el teclado o la barra del navegador no descolocan nada
    clearTimeout(wait); wait = setTimeout(relayout, 120); });
});
})();
