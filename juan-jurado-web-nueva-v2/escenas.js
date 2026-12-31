// jjurado.
(() => {
const $ = id => document.getElementById(id), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const span = (t, a, b) => clamp((t - a) / (b - a)), soft = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 3;
const random = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;
const show = (el, on) => { el.style.visibility = on ? 'visible' : 'hidden'; };
const stage = (scene, on) => scene.classList.toggle('off', !on); // hides the scene and everything in it, whatever its children say
const image = src => { const i = new Image(); i.src = src; return i; }; // CORS-clean, so WebGL and canvas can read it from a CDN
const css = name => getComputedStyle(root).getPropertyValue(name).trim();
let W, H, dpr, T = 0, small = false;

/* Timeline, in screens of scroll */
const AT = { tail: .85, curl: 1.15, terms: 2, fall: 2.62, plain: 2.85, next: 4.05, step: .9, close: 6.75, people: 7.5, red: 9.5, cases: 10.2, each: .8, leave: 13.4, rip: 13.85, ripped: 14.8, sign: 15.6, end: 16.7 };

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

/* ───── 1. Signature ───── */
const sheet = $('sheet'), ink = $('ink'), g = ink.getContext('2d');
const strokes = window.SIGNATURE.map(s => { const a = []; for (let i = 0; i < s.length; i += 3) a.push([s[i], s[i + 1], s[i + 2]]); return a; });
const path = []; strokes.forEach((s, n) => s.forEach((p, i) => path.push([...p, i === 0])));
const SIGNED = path.length;
{ // the last stroke keeps going: a flourish that runs off the page
  const z = path[path.length - 1], c = [[-51, 25], [0, 0], [169, -107], [359, -67], [319, 133], [89, 233], [-101, 333], [59, 523], [239, 773]].map(p => [z[0] + p[0], z[1] + p[1]]);
  for (let i = 1; i < c.length - 2; i++) for (let k = 1; k <= 34; k++) { const t = k / 34, q = j => .5 * (2 * c[i][j] + (c[i + 1][j] - c[i - 1][j]) * t + (2 * c[i - 1][j] - 5 * c[i][j] + 4 * c[i + 1][j] - c[i + 2][j]) * t * t + (3 * c[i][j] - c[i - 1][j] - 3 * c[i + 1][j] + c[i + 2][j]) * t ** 3); path.push([q(0), q(1), 5 + 4 * Math.sin((i + t) * 1.1) ** 2, false]); }
}
let sig = { k: 1, x: 0, y: 0 }, drawn = 0, at = 0, wish = 0, held = 0;
const dots = (ctx, a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 2.5)); for (let i = 0; i <= n; i++) { const t = i / n; ctx.beginPath(); ctx.arc(mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t), 0, 7); ctx.fill(); } };
function layHero() {
  const w = sheet.offsetWidth, h = sheet.offsetHeight;
  ink.width = w * dpr; ink.height = h * dpr;
  const line = $('line').offsetTop, width = small ? w * .9 : Math.min(w * .62, H * .9);
  sig = { k: width / 2289, x: small ? w * .04 : w * .1, y: line - 600 * width / 2289 };
  drawn = 0;
}
function drawInk(n) {
  n = Math.floor(n);
  if (n < drawn) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, ink.width, ink.height); drawn = 0; }
  if (n === drawn) return;
  g.setTransform(dpr * sig.k, 0, 0, dpr * sig.k, dpr * sig.x, dpr * sig.y); g.fillStyle = css('--pen-ink');
  for (let i = Math.max(1, drawn); i < n; i++) if (!path[i][3]) dots(g, path[i - 1], path[i]);
  drawn = n;
}
const TILT = -2 * Math.PI / 180;
function toScreen(x, y) { // sheet coordinates → screen (the sheet is rotated around its centre)
  const w = sheet.offsetWidth, h = sheet.offsetHeight, cx = sheet.offsetLeft + w / 2, cy = sheet.offsetTop + h / 2, dx = x - w / 2, dy = y - h / 2;
  return [cx + dx * Math.cos(TILT) - dy * Math.sin(TILT), cy + dx * Math.sin(TILT) + dy * Math.cos(TILT)];
}
const tip = i => { const p = path[clamp(Math.floor(i), 0, path.length - 1)]; return toScreen(sig.x + p[0] * sig.k, sig.y + p[1] * sig.k); };
const signTo = e => { const [a] = toScreen(sig.x, 0), b = a + 2289 * sig.k; wish = Math.max(wish, SIGNED * clamp((e.clientX - a) / (b - a) * 1.04)); };
sheet.addEventListener('pointerdown', e => { if (e.target.id === 'hint') return; held = 1; sheet.setPointerCapture(e.pointerId); signTo(e); });
sheet.addEventListener('pointermove', e => { if (held) signTo(e); });
for (const n of ['pointerup', 'pointercancel']) sheet.addEventListener(n, () => { held = 0; });
$('hint').addEventListener('click', () => { if (at > SIGNED - 5) go(3.75); else if (!held) wish = SIGNED; });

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
const ASSET_DIR = 'media/';
const paper = image('data:image/webp;base64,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');
function paperFill(ctx, w, h, tint) { const p = ctx.createPattern(paper, 'repeat'); ctx.fillStyle = p; ctx.fillRect(0, 0, w, h); if (tint) { ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = tint; ctx.fillRect(0, 0, w, h); ctx.globalCompositeOperation = 'source-over'; } }

/* ───── Page curl (WebGL): the signed page rolls up around a cylinder ───── */
const curl = (() => {
  const cv = $('curl'), gl = cv.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const M = 'const vec2 m=vec2(.42,.9075);';
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); return p; };
  const page = prog(`attribute vec2 a;uniform vec2 size,view,org;uniform float c,R,tilt;varying vec2 uv;varying float s;${M}
    void main(){vec2 p=a*size;uv=a;s=dot(p,m)-c;float z=0.,n=s;if(s>0.){float t=s/R;if(t<3.14159){n=R*sin(t);z=R*(1.-cos(t));}else{n=-(s-3.14159*R);z=2.*R;}}
    p+=m*(n-s);p-=size*.5;p=vec2(p.x*cos(tilt)-p.y*sin(tilt),p.x*sin(tilt)+p.y*cos(tilt))+org;p=(p-view*.5)*(1.+z/2600.)+view*.5;
    gl_Position=vec4(p.x/view.x*2.-1.,1.-p.y/view.y*2.,-z/4000.,1.);}`,
    `precision highp float;varying vec2 uv;varying float s;uniform sampler2D tex;uniform float R;
    void main(){vec3 t=texture2D(tex,uv).rgb;float a=s/R;vec3 col=t;if(a>0.){if(a<1.5708)col=t*(1.-.34*sin(a)*sin(a));else{float b=min(a,3.14159);float light=.80+.26*smoothstep(1.5708,2.5,b)-.10*smoothstep(2.5,3.14159,b);vec3 pap=vec3(.925,.918,.902);col=mix(pap,t*pap*1.1,.10)*light;}}
    else col*=1.-.10*exp(s/(R*.5));gl_FragColor=vec4(col,1.);}`);
  const shade = prog('attribute vec2 a;varying vec2 q;void main(){q=a;gl_Position=vec4(a.x*2.-1.,1.-a.y*2.,.9,1.);}',
    `precision highp float;varying vec2 q;uniform vec2 size,view,org;uniform float c,R,tilt,k;${M}
    void main(){vec2 p=q*view-org;p=vec2(p.x*cos(tilt)+p.y*sin(tilt),-p.x*sin(tilt)+p.y*cos(tilt))+size*.5;float s=dot(p,m)-c;vec2 e=smoothstep(vec2(-60.),vec2(40.),p)*smoothstep(vec2(-60.),vec2(40.),size-p);gl_FragColor=vec4(0.,0.,0.,s>0.?.62*exp(-s/(R*1.15))*e.x*e.y*k:0.);}`);
  const N = 110, v = [], ix = []; for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) v.push(x / N, y / N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * (N + 1) + x; ix.push(i, i + 1, i + N + 1, i + 1, i + N + 2, i + N + 1); }
  const grid = gl.createBuffer(), idx = gl.createBuffer(), quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idx); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const tex = gl.createTexture(); let ready = false;
  const set = (p, c, R, k) => { gl.useProgram(p); const u = n => gl.getUniformLocation(p, n), w = sheet.offsetWidth, h = sheet.offsetHeight; gl.uniform2f(u('size'), w, h); gl.uniform2f(u('view'), W, H); gl.uniform2f(u('org'), sheet.offsetLeft + w / 2, sheet.offsetTop + h / 2); gl.uniform1f(u('c'), c); gl.uniform1f(u('R'), R); gl.uniform1f(u('tilt'), TILT); gl.uniform1f(u('k'), k); };
  return {
    reset() { ready = false; cv.width = W * dpr; cv.height = H * dpr; },
    take() { if (ready) return; const w = sheet.offsetWidth, h = sheet.offsetHeight, o = document.createElement('canvas'), x = o.getContext('2d'); o.width = w * dpr; o.height = h * dpr; x.scale(dpr, dpr); paperFill(x, w, h); paintText(sheet, x); x.fillStyle = css('--ink'); const l = $('line'); for (let i = 0; i < l.offsetWidth; i += 6) { x.beginPath(); x.arc(l.offsetLeft + i + 1.5, l.offsetTop + 1.5, 1.5, 0, 7); x.fill(); } x.globalCompositeOperation = 'multiply'; x.drawImage(ink, 0, 0, w, h);
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, o); for (const p of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, p, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); ready = true; },
    draw(t) { const w = sheet.offsetWidth, h = sheet.offsetHeight, R = Math.min(W, H) * .13, far = w * .42 + h * .9075, c = mix(far + 10, -far * .62, t);
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enableVertexAttribArray(0);
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); set(shade, c, R, 1 - span(t, .8, 1)); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); set(page, c, R, 1); gl.bindBuffer(gl.ARRAY_BUFFER, grid); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.drawElements(gl.TRIANGLES, ix.length, gl.UNSIGNED_SHORT, 0); }
  };
})();

/* ───── 2. Clauses: [kept words] make the plain sentence, the rest is struck out and falls ───── */
const CLAUSES = [
  { tab: 'IA en tu negocio', k: .8, fee: 'Miro cómo trabaja tu empresa, te digo dónde la IA te ahorra tiempo o dinero y dónde no, y la dejo funcionando con tu equipo.', text: 'Como partner estratégico 360 de referencia, [Hago] converger sinergias disruptivas para [que la IA] generativa, multiagente y multimodal [funcione] como palanca de innovación end-to-end sobre una única fuente [de verdad] corporativa, orquestando [en] tiempo real [tu] roadmap de adopción, tu gobernanza del dato y el core del [negocio.] Todo ello con un enfoque data-driven, holístico, omnicanal y best-in-class que garantiza un time-to-value sin precedentes en el nuevo paradigma.' },
  { tab: 'Automatización', k: .92, fee: 'Conecto las herramientas que ya usas: mensajes contestados al momento, citas y pedidos apuntados, facturas guardadas e informes que llegan hechos.', text: 'En el marco de un programa transversal de hiperautomatización inteligente, [El] framework propietario de RPA cognitivo audita el [trabajo] as-is y to-be, mapea cada workflow [repetido] sobre una capa de middleware agnóstica, escalable y cloud-native, y prioriza los quick wins, de modo que el valor [sale] del silo, fluye hacia un data lake unificado y se democratiza [solo.] La hoja de ruta contempla un piloto, un MVP, un segundo piloto y su correspondiente comité de seguimiento.' },
  { tab: 'Vídeo y contenido', k: .8, fee: 'Vídeos, anuncios y publicaciones con el estilo de tu marca, hechos con IA: guion, imagen, voz y montaje.', text: 'A través de nuestra suite de storytelling inmersivo y branded content snackable, [Publicas] assets multiformato optimizados [a menudo] por un motor de insights que maximiza el engagement, el share of voice y el top of mind [sin] fricciones en el funnel, lo que permite [organizar] un ecosistema de touchpoints phygital, alinear a los stakeholders y activar [un] content hub always-on que acompaña al usuario antes, durante y después del [rodaje.] Los entregables se iterarán en sprints de cocreación.' },
  { tab: 'Web y marketing', k: .92, fee: 'Webs, campañas en Google, Meta y LinkedIn, estrategia, CRM, SEO y analítica. El marketing que hago desde hace más de seis años, ahora con la IA dentro.', text: 'Partiendo de un assessment holístico del customer journey, alineamos [Tu] north star metric con una [web] composable, headless y mobile-first que [convierte] los learnings en growth loops, monetiza las [visitas] cualificadas mediante un approach full-funnel y consolida [en] un único dashboard ejecutivo el lifetime value de los [clientes.] Todo ello bajo metodologías agile, con un mindset customer-centric y una propuesta de valor diferencial, escalable y accionable.' }
];
const legal = $('legal'), plain = $('plain'), fee = $('fee'), tabs = $('tabs'); let words = [], kept = [], clause = 0, replay = null;
CLAUSES.forEach((c, i) => { const b = document.createElement('button'); b.type = 'button'; b.role = 'tab'; b.textContent = c.tab; b.setAttribute('aria-selected', i === 0); b.onclick = () => { if (i === clause && replay === null && T < AT.close) { return; } T = i ? AT.next + (i - .22) * AT.step : 3.75; scrollTo(0, T * H); setClause(i); replay = calm ? null : 0; }; tabs.append(b); });
function setClause(i) { if (i === clause) return; clause = i; [...tabs.children].forEach((t, n) => t.setAttribute('aria-selected', n === i)); layClause(); }
function layClause() {
  const c = CLAUSES[clause], rnd = random(11 + clause * 7); legal.textContent = ''; plain.textContent = ''; words = []; kept = []; fee.textContent = c.fee; plain.style.setProperty('--k', c.k);
  for (const raw of c.text.match(/\[[^\]]+\]|\S+/g)) {
    const keep = raw[0] === '[', s = document.createElement('span'); s.textContent = keep ? raw.slice(1, -1) : raw; legal.append(s, ' ');
    if (keep) { s.className = 'keep'; const p = document.createElement('span'); p.textContent = s.textContent; plain.append(p, ' '); kept.push({ from: s, el: p }); }
    else { const bar = document.createElement('i'); s.append(bar); words.push({ el: s, bar }); }
  }
  const L = legal.offsetLeft, Y = legal.offsetTop, floor = new Float32Array(Math.ceil(W / 16) + 2);
  for (const o of words) { o.x = L + o.el.offsetLeft; o.y = Y + o.el.offsetTop; o.w = o.el.offsetWidth; o.h = o.el.offsetHeight; }
  const rowH = words[0].h, first = words[0].y, rows = Math.max(...words.map(o => o.y)) - first || 1, left = legal.offsetLeft, width = legal.offsetWidth;
  for (const o of words) o.t = (o.y - first) / (rows + rowH) * .92 + (o.x - left) / width * .08;
  const size = parseFloat(getComputedStyle(legal).fontSize);
  for (const o of [...words].sort((a, b) => b.y - a.y || rnd() - .5)) { // the pile on the floor of the page
    let tx = 0, top = 1e9, a = 0, b = 0;
    for (let n = 0; n < 14; n++) { const x = clamp(o.x + (rnd() - .5) * W * .7, 6, W - o.w - 10), f = Math.floor(x / 16), g = Math.min(floor.length - 1, Math.ceil((x + o.w) / 16)); let t = 0; for (let i = f; i <= g; i++) t = Math.max(t, floor[i]); if (t < top) [tx, top, a, b] = [x, t, f, g]; }
    o.rot = (rnd() - .5) * 22; const up = size * .6 + Math.abs(Math.sin(o.rot * .0174)) * o.w * .12; for (let i = a; i <= b; i++) floor[i] = top + up;
    o.dx = tx - o.x; o.dy = H - top - size * 1.5 - o.y; o.when = rnd() * .42 + (1 - o.t) * .12; o.spin = (rnd() - .5) * 300;
  }
  const px = plain.offsetLeft, py = plain.offsetTop, big = parseFloat(getComputedStyle(plain).fontSize);
  kept.forEach((k, i) => { k.s = size * 1.25 / big; k.dx = L + k.from.offsetLeft - px - k.el.offsetLeft; k.dy = Y + k.from.offsetTop - py - k.el.offsetTop + size * .3; k.when = i / kept.length * .45; });
}
const drop = t => t < .72 ? (t / .72) ** 2 : 1 - .07 * Math.sin((t - .72) / .28 * Math.PI) * (1 - t) / .28;
let strikeHead = null;
function clauseAt(strike, fall, join) {
  strikeHead = null;
  for (const o of words) {
    const k = clamp((strike * 1.02 - o.t) / .045), f = clamp((fall - o.when) / .46), d = f ? drop(f) : 0;
    o.bar.style.transform = `scaleX(${k})`; if (k > 0 && k < 1) strikeHead = [o.x + o.w * k, o.y + o.h * .5];
    o.el.style.transform = f ? `translate3d(${o.dx * f}px,${o.dy * d}px,0) perspective(600px) rotateX(${o.spin * Math.sin(f * Math.PI)}deg) rotate(${o.rot * f}deg)` : 'none';
  }
  for (const k of kept) { const t = clamp((join - k.when) / .5), e = soft(t); k.el.style.transform = `translate3d(${k.dx * (1 - e)}px,${k.dy * (1 - e) - Math.sin(e * Math.PI) * H * .06}px,0) scale(${mix(k.s, 1, e)})`; k.el.style.opacity = clamp(t * 6); k.from.style.opacity = 1 - clamp(t * 6); }
  const f = span(join, .8, 1); fee.style.opacity = f; fee.style.transform = `translateY(${(1 - f) * 20}px)`;
}

/* ───── 3. Partners ───── */
const PEOPLE = [
  { id: 'gracia', name: 'Juan Gracia', cargo: 'CEO de Performanze', sig: 'Performanze', tone: 'var(--blue)', h: 57, say: '«Estratégico, capaz, creativo y con una capacidad muy alta para entender al cliente. Un perfil 360º que quieres tener siempre a tu lado.»' },
  { id: 'gonzalez', name: 'Francisco González', cargo: 'CEO de Velarque', sig: 'Velarque', tone: 'var(--ink)', h: 62, say: '«Juan nos está ayudando a montar toda la estrategia digital de muchos de nuestros clientes desde cero. Profesional, directo y resolutivo.»' },
  { id: 'collantes', name: 'Miguel Collantes', cargo: 'CEO & Project Manager de Whiteblock Agency', sig: 'Whiteblock', tone: 'var(--blue)', h: 68, say: '«Es un perfil resolutivo, metódico y con criterio. Una visión estratégica muy clara del entorno digital.»' },
  { id: 'jurado', name: 'Juan Jurado', cargo: '', sig: 'J Jurado', tone: 'var(--red)', h: 68, say: 'Cada proveedor ve solo su parte. Yo veo todas las piezas del tablero. Y la IA que te propongo ya la uso en mis proyectos.' }
];
const dividers = $('dividers'); let openAt = 0, picked = null;
const folk = PEOPLE.map((p, i) => {
  const d = document.createElement('article'); d.className = 'divider'; d.style.setProperty('--tone', p.tone); d.style.setProperty('--tab', `${10 + i * 20}vh`);
  d.innerHTML = `<div class="window"></div><button class="tab" type="button" aria-label="${p.name}">${p.name.split(' ').pop()}</button><div class="who"><img style="--alto:${p.h}" src="${ASSET_DIR}cliente-${p.id}.webp" alt="${p.name}${p.cargo ? ', ' + p.cargo : ''}"></div><blockquote>${p.say}${p.cargo ? `<b>${p.name}, ${p.cargo}</b>` : ''}</blockquote><div class="sig" aria-hidden="true">${p.sig}</div>`;
  d.addEventListener('click', () => { picked = i; pickedT = T; }); dividers.append(d);
  return { el: d, tab: d.children[1], win: d.children[0], img: d.querySelector('img'), say: d.querySelector('blockquote'), sig: d.querySelector('.sig'), ink: 0, x: 0 };
});
let pickedT = 0;
function peopleAt(enter, o, red, dt) {
  const base = small ? W * .13 : W * .31, shut = small ? W * .1 : W * .095, wide = W - base - shut * 3; let x = base;
  folk.forEach((p, i) => {
    const near = clamp(1 - Math.abs(i - o)), come = out(clamp(enter * 1.9 - .25 - i * .22)); p.x = x;
    let px = x + (1 - come) * W * 1.1, wid = wide + W * .06;
    if (i === 3 && red) { const r = soft(red); px = mix(px, -70, r); p.el.style.width = mix(wid, W + 90, r) + 'px'; p.win.style.inset = `${mix(9.5, 0, r)}vh 0 ${mix(4, 0, r)}vh ${mix(2, 0, r)}vw`; p.tab.style.opacity = 1 - r; p.img.style.opacity = p.say.style.opacity = p.sig.style.opacity = 1 - span(red, .35, .75); p.img.style.transform = `translateX(${-r * W * .16}px)`; }
    else { p.el.style.width = wid + 'px'; if (i === 3) { p.win.style.inset = p.tab.style.opacity = ''; p.img.style.opacity = p.sig.style.opacity = 1; } p.img.style.transform = `translateX(${(1 - near) * (small ? -22 : -15) * W / 100}px) scale(${mix(.94, 1, near)})`; p.say.style.opacity = span(near, .75, 1); }
    p.el.style.transform = `translate3d(${px}px,0,0)`;
    const on = near > .86 && enter > .97; p.ink = calm ? +on : clamp(p.ink + (on ? dt / .85 : -dt / .25)); p.sig.style.clipPath = `inset(0 ${100 - soft(p.ink) * 100}% 0 0)`;
    x += mix(shut, wide, near);
  });
}

/* ───── 4. Exhibits: every dispute starts in two halves ───── */
const CASES = [
  { id: 'vaso', ev: [['video', 5, 37, 54, -6], ['guion', 2, 8, 24, 7], ['pib', 86, 10, 30, 6], ['voz', 61, 85, 16, -4], ['basket', 85, 72, 42, -7]], a: 'Un|café,', b: 'ocho|noticias.', h: 80, r: 640 / 1256, gap: [23, 24], out: [27, 61], cut: [46, 55], text: '<a href="https://www.youtube.com/@noticiasparallevar_es" target="_blank" rel="noopener">Noticias para llevar</a> es un proyecto mío: las noticias de España en unos cinco minutos. Está escrito, dibujado y locutado con IA.' },
  { id: 'plato', ev: [['pedido', 3, 41, 48, -6], ['macarrones', 16, 70, 30, 8], ['chilindron', 84, 10, 27, 7], ['curry', 72, 86, 30, -8]], a: 'Cada|cliente,', b: 'su|plato.', h: 62, r: 1, gap: [32, 33], out: [38, 60], cut: [46, 54], text: '<a href="https://artema.club" target="_blank" rel="noopener">Artema</a>, comida a domicilio en Madrid. Con cada menú nuevo, el sistema elige los platos del siguiente pedido, descarta los que llevan alérgenos de ese cliente y le avisa por email.' },
  { id: 'caja', ev: [['oro', 2, 42, 44, -7], ['agua', 15, 68, 36, 6], ['sobre', 78, 9, 17, 14], ['padel', 90, 9, 27, 7], ['rio', 87, 62, 40, -6]], a: 'Una|caja,', b: 'muchos|anuncios.', h: 49, r: 1300 / 1099, gap: [30, 30], out: [12, 81], cut: [45, 54], text: '<a href="https://litsalt.com" target="_blank" rel="noopener">LIT Hydration</a>, electrolitos en polvo y sin azúcar. Emails que salen solos según lo que hace cada cliente, e imágenes y vídeos para anuncios creados con IA.' },
  { id: 'guitarra', ev: [['cartel', 3, 46, 42, -6], ['tape-reel', 17, 78, 17, -12], ['sticky-notes', 80, 8, 18, 8], ['mano', 80, 80, 36, 6]], a: 'Una|guitarra,', b: 'todo un|circuito.', h: 68, r: 880 / 1062, gap: [29, 30], out: [33, 64], cut: [56, 43], text: 'Nauw Urban, circuito de eventos de música urbana. Web y estrategia 360°.' }
];
const exhibits = CASES.map((c, n) => {
  const el = document.createElement('article'); el.className = 'exhibit'; el.style.cssText = `--h:${c.h}vh;--r:${c.r};--gapa:${c.gap[0]}vh;--gapb:${c.gap[1]}vh;--outx:${c.out[0]}vh;--outy:${c.out[1]}vh`;
  const rnd = random(31 + n), edge = []; for (let i = 0; i <= 22; i++) edge.push([mix(c.cut[0], c.cut[1], i / 22) + (rnd() - .5) * 2.6, -8 + i / 22 * 116]);
  const L = `polygon(-30% -8%,${edge.map(p => `${p[0]}% ${p[1]}%`).join()},-30% 108%)`, R = `polygon(130% -8%,${edge.map(p => `${p[0]}% ${p[1]}%`).join()},130% 108%)`;
  const half = clip => `<div class="half"><img style="clip-path:${clip}" src="${ASSET_DIR}${c.id}.webp" alt="${(c.a + " " + c.b).replaceAll("|", " ")}" draggable="false"></div>`;
  el.innerHTML = `${c.ev.map(([f, x, y, h, r]) => f === 'video' ? `<video class="ev" src="${ASSET_DIR}npl.mp4" poster="${ASSET_DIR}npl-poster.webp" muted loop playsinline preload="none" style="left:${x}vw;top:${y}vh;height:${h}vh;--r:${r}deg"></video>` : `<img class="ev" src="${ASSET_DIR}ev-${f}.webp" alt="" style="left:${x}vw;top:${y}vh;height:${h}vh;--r:${r}deg" draggable="false">`).join('')}<h2><span class="a">${c.a.replace("|", "<br>")}</span> <span class="b">${c.b.replace("|", "<br>")}</span></h2>${half(L)}${half(R)}<svg class="ring" aria-hidden="true"><path pathLength="1"/></svg><p class="outcome">${c.text}</p>`;
  $('exhibits').append(el);
  const [x, y] = el.querySelectorAll('.half'), o = { el, x, y, ev: [...el.querySelectorAll('.ev')].map((im, k) => ({ im, k, side: c.ev[k][1] < 50 ? -1 : 1, r: c.ev[k][4] })), a: el.querySelector('.a'), b: el.querySelector('.b'), ring: el.querySelector('path'), box: el.querySelector('svg'), text: el.querySelector('.outcome'), vid: el.querySelector('video'), pull: 0, ink: 0 };
  for (const [side, dir] of [[x, 1], [y, -1]]) { let s = null; side.addEventListener('pointerdown', e => { s = e.clientX; side.setPointerCapture(e.pointerId); }); side.addEventListener('pointermove', e => { if (s !== null) { o.pull = clamp(o.pull + (e.clientX - s) * dir / (W * .12)); s = e.clientX; } }); for (const k of ['pointerup', 'pointercancel']) side.addEventListener(k, () => { s = null; if (o.pull > .55) o.pull = 1; }); }
  return o;
});
const RING = [22, 8, 60, -10, 101, 14, 100, 52, 99, 92, 70, 103, 44, 100, 8, 96, -3, 66, 1, 42, 5, 14, 34, -4, 70, 4];
const layRings = () => exhibits.forEach(o => { const b = getComputedStyle(o.box), w = parseFloat(b.width), h = parseFloat(b.height), n = RING.map((v, i) => (v / 100 * (i % 2 ? h : w)).toFixed(1)); o.ring.setAttribute('d', `M${n[0]} ${n[1]}C${n.slice(2).join(' ')}`); });
let ringTip = null;
function casesAt(t, dt) {
  ringTip = null;
  exhibits.forEach((o, i) => {
    const l = t - i, on = l > (i ? -.14 : -.1) && l < 1.03; show(o.el, on); if (o.vid && !calm && on === o.vid.paused) on ? o.vid.play().catch(() => {}) : o.vid.pause(); if (!on) { o.pull = 0; o.ink = 0; return; }
    const come = i ? span(l, -.14, .1) : span(l, 0, .14), j = Math.max(soft(span(l, .14, .42)), o.pull), leave = span(l, .8, 1), gone = leave * leave;
    const open = (1 - j) * (small ? W * .1 : W * .105) + (1 - out(come)) * W * .75 + gone * W * .9, snap = j >= 1 ? 0 : (1 - j);
    const set = (el, d) => { el.style.transform = `translate(-50%,-50%) translate3d(${d * open}px,${d * snap * H * .05}px,0) rotate(${d * (snap * 7 + gone * 16)}deg)`; };
    for (const e of o.ev) if (!small || e.im === o.vid) { const side = small ? 1 : e.side, turn = small ? 6 : e.r, c = out(span(come, e.k * .09, .55 + e.k * .09)), d = (1 - c) * W * .55 + gone * W * .7; e.im.style.transform = `translate3d(${side * d}px,${(1 - c) * H * .12 - j * H * .008}px,0) rotate(${turn + side * ((1 - c) * 24 + gone * 30)}deg)`; }
    set(o.x, -1); set(o.y, 1); o.a.style.transform = `translateX(${-(come < 1 || gone ? open * 1.3 : open * .25)}px)`; o.b.style.transform = `translateX(${come < 1 || gone ? open * 1.3 : open * .25}px)`;
    const won = j > .995 && leave < .05; o.ink = calm ? +won : clamp(o.ink + (won ? dt / .7 : -dt / .2)); o.ring.style.strokeDashoffset = 1 - soft(o.ink); o.box.style.opacity = +(o.ink > 0);
    const s = span(o.ink, .35, .9); o.text.style.opacity = s; o.text.style.visibility = s > .05 ? '' : 'hidden'; o.text.style.transform = `translateY(${(1 - s) * 22}px)`;
    if (won && o.ink < 1) { const b = o.box.getBoundingClientRect(), p = o.ring.getPointAtLength(o.ring.getTotalLength() * soft(o.ink)); ringTip = [b.left + p.x, b.top + p.y]; }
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
  const pull = e => { own = Math.max(own, clamp(e.clientX / W * 1.06)); }; let down = false;
  cv.addEventListener('pointerdown', e => { down = true; cv.setPointerCapture(e.pointerId); pull(e); }); cv.addEventListener('pointermove', e => { if (down) pull(e); }); for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, () => { down = false; });
  let shown = 0, drop = 0;
  return {
    reset() { ready = false; cv.width = W * dpr; cv.height = H * dpr; }, take,
    at(rip, dt) {
      if (T < AT.leave - .1) own = 0;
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

/* ───── Conductor ───── */
function layout() { W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 1.75); small = W <= 820; layHero(); layClause(); layPad(); layRings(); curl && curl.reset(); tear.reset(); }
document.querySelector('.skip').addEventListener('click', e => { e.preventDefault(); scrollTo(0, AT.end * H); setTimeout(() => contract.elements.name.focus({ preventScroll: true }), calm ? 80 : 900); });
const go = t => scrollTo({ top: t * H, behavior: calm ? 'auto' : 'smooth' });
document.querySelectorAll('[data-to]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); go(+a.dataset.to); }));
document.addEventListener('focusin', e => { const s = e.target.closest('.scene'); if (!s || !e.target.matches(':focus-visible')) return; const t = { terms: 3.75, partners: AT.people, sign: AT.end, top: 0 }[s.id]; if (t !== undefined && Math.abs(T - t) > 1) scrollTo(0, t * H); });

const scenes = { top: $('top'), terms: $('terms'), partners: $('partners'), cases: $('cases'), leaving: $('leaving'), sign: $('sign') }, page2 = $('page2'), light = $('light'), nav = $('nav'), cover = $('cover'), witness = $('witness');
let last = 0, born = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const goal = scrollY / H; T = calm || Math.abs(goal - T) > 3 ? goal : T + (goal - T) * (1 - Math.exp(-dt * 10)); if (Math.abs(goal - T) < .0005) T = goal;
  const t = T;
  stage(scenes.top, t < AT.terms); stage(scenes.terms, t > AT.curl - .05 && t < AT.people); stage(scenes.partners, t > AT.close && t < AT.cases); stage(scenes.cases, t >= AT.cases - .02 && t < AT.leave); stage(scenes.leaving, t >= AT.leave && t < AT.sign + .75); stage(scenes.sign, t > AT.sign);
  light.style.opacity = (1 - .45 * span(t, AT.terms, AT.terms + .4)) * (1 - span(t, AT.close, AT.close + .5)) + span(t, AT.sign + .2, AT.end) * .55;
  nav.classList.toggle('on-desk', !small && t < AT.curl + .4); nav.classList.toggle('light-text', t > AT.close + .45); nav.classList.toggle('on-card', t > AT.close + .5 && t < AT.red + .25); nav.style.opacity = t > AT.ripped - .2 && t < AT.sign - .1 ? 0 : 1;

  if (t < AT.terms) {
    const age = (now - born) / 1000; if (wish < 300 && !held) wish = Math.max(wish, calm ? SIGNED : 300 * span(age, .55, 1.45)); wish = Math.max(wish, SIGNED * span(t, .05, .72));
    at += clamp(wish - at, -1e4, calm ? 1e4 : (held ? 1000 : 640) * dt * (wish - at > 600 ? 1.6 : 1));
    const tail = at >= SIGNED - 1 ? (path.length - SIGNED) * span(t, AT.tail, AT.curl) : 0, i = at + tail; drawInk(i);
    const full = at >= SIGNED - 1, label = full ? 'Firmado. Pasa la página' : 'Arrastra la pluma para firmar'; if ($('hint').textContent !== label) $('hint').textContent = label;
    const c = span(t, AT.curl, AT.terms), p = tip(i), busy = wish - at > 2 || tail > 0;
    if (c > 0 && curl && !calm) { curl.take(); curl.draw(soft(c) * .55 + c * .45); show($('curl'), true); show(sheet, false); } else { show($('curl'), false); show(sheet, t < AT.terms && !(calm && c > .5)); }
    if (c > .02) aim(mix(p[0], W * .16, c), mix(p[1], H * .2, c), Math.sin(c * Math.PI) * 2.4, -12 * Math.sin(c * Math.PI), .8, .12); else if (full && !tail) aim(p[0] + W * .035, p[1] + H * .02, .5, 5, 1, .12); else aim(p[0], p[1], busy ? 0 : .12, busy ? Math.sin(i * .05) * 2.2 : Math.sin(now / 900) * .8, 1, busy ? .75 : .2);
  }
  else { show(sheet, false); show($('curl'), false); }
  if (t > AT.curl - .05 && t < AT.people) {
    const e = soft(small ? span(t, AT.terms - .25, AT.terms + .25) : span(t, AT.curl + .1, AT.terms + .15)); $('legal').style.opacity = small ? 1 : span(e, .7, 1); const [l0, r0, t0, h0] = small ? [3, 3, -8, 118] : [28.5, 15.5, 12, 74]; page2.style.cssText = `left:${mix(l0, -2, e)}vw;right:${mix(r0, -2, e)}vw;top:${mix(t0, -2, e)}vh;height:${mix(h0, 104, e)}vh;transform:rotate(${mix(-2, 0, e)}deg)`;
    tabs.style.transform = `translateX(${(1 - out(span(t, AT.terms - .1, AT.terms + .3))) * 80}px)`;
    if (replay !== null) { replay += dt; clauseAt(clamp(replay / .95), clamp((replay - .65) / 1.25), clamp((replay - .9) / 1.1)); if (replay > 2.3) replay = null; } else {
      const n = t < AT.next ? 0 : Math.min(3, 1 + Math.floor((t - AT.next) / AT.step)), u = n ? (t - AT.next) / AT.step - (n - 1) : 1; setClause(n);
      if (calm || (!n && t > 3.6)) clauseAt(1, 1, 1); else if (!n) clauseAt(span(t, AT.terms, 2.72), span(t, AT.fall, 3.45), span(t, AT.plain, 3.5)); else clauseAt(span(u, .04, .34), span(u, .24, .66), span(u, .34, .7));
    }
    { const n = clause, a = n ? AT.next + (n - 1) * AT.step : AT.terms, b = AT.next + n * AT.step, e2 = replay !== null || calm ? 1 : (n ? span(t, a, a + .05) : 1) * (n < 3 ? 1 - span(t, b - .06, b) : 1); plain.style.opacity = e2; $('legal').style.opacity = Math.min(+$('legal').style.opacity, e2); fee.style.opacity = Math.min(+fee.style.opacity, e2); }
    if (t > AT.terms) { if (strikeHead) aim(...strikeHead, 0, 0, .62, .5); else if (t < AT.close) aim(W * (small ? .7 : .9), H * .97, .8, 10, .62, .09); }
  }
  if (t > AT.close && t < AT.cases) {
    const e = span(t, AT.close, AT.people); cover.style.transform = `translate3d(${(1 - out(clamp(e * 1.7))) * 101}%,0,0)`;
    const want = span(t, AT.people + .25, AT.red - .15) * 3, snapTo = Math.round(want); if (picked !== null && Math.abs(t - pickedT) > .12) picked = null;
    const aimAt = picked ?? (e < 1 ? 0 : snapTo); openAt = calm ? aimAt : openAt + (aimAt - openAt) * (1 - Math.exp(-dt * 7)); if (Math.abs(aimAt - openAt) < .004) openAt = aimAt; if (t > AT.red) openAt = 3;
    peopleAt(e, openAt, span(t, AT.red, AT.cases), dt);
    const p = folk.find(f => f.ink > 0 && f.ink < 1 && Math.abs(openAt - folk.indexOf(f)) < .2), k = folk[Math.round(openAt)], r = k.sig.getBoundingClientRect();
    if (t > AT.red) aim(W * 1.1, H * .2, 2, 10, .7, .08); else if (p) { const b = p.sig.getBoundingClientRect(), u = soft(p.ink); aim(b.left + b.width * u, b.top + b.height * (.52 + .13 * Math.sin(u * 38)), 0, Math.sin(u * 30) * 2, .6, .6); } else if (e > .3) aim(Math.min(r.right + W * .015, W * .9), r.top + r.height * .72, .7, 9, .6, .1);
  }
  if (t < AT.cases - .02 || t >= AT.leave) for (const o of exhibits) if (o.vid && !o.vid.paused) o.vid.pause();
  if (t >= AT.cases - .02 && t < AT.leave) { casesAt(Math.min((t - AT.cases) / AT.each, 3.999), dt); if (ringTip) aim(...ringTip, 0, 0, .6, .7); else aim(W * 1.02, H * .24, 1.6, 12, .6, .07); }
  if (t >= AT.leave && t < AT.sign + .75) { tear.take(); const s = tear.at(span(t, AT.rip, AT.ripped), dt); $('offyougo').parentElement.style.transform = `translateY(${(1 - out(clamp((s - .15) / .85))) * 7 - span(t, AT.sign - .1, AT.sign + .6) * 12}vh)`; aim(W * 1.1, H * .1, 2, 12, .6, .08); }
  if (t > AT.sign) {
    const e = out(span(t, AT.sign, AT.end - .15)); scenes.sign.style.opacity = span(t, AT.sign, AT.sign + .3); witness.style.transform = `translateY(${(1 - e) * 90}vh)`; contract.style.transform = `translateY(${(1 - e) * 80}vh) rotate(${mix(3, -1, e)}deg)`;
    const b = pad.getBoundingClientRect(); if (writing || over) aim(...over, writing ? 0 : .35, 0, .62, .85); else aim(sealed ? W * .97 : b.left + b.width * (signed ? 1.02 : .3), b.top + b.height * .7, .5, 6, .62, .1);
  }
  movePen(dt); requestAnimationFrame(frame);
}
const loaded = Promise.all([document.fonts.load("500 60px 'EB Garamond'"), document.fonts.load("700 20px 'Courier Prime'"), document.fonts.load("60px 'Herr Von Muellerhoff'"), paper.decode()]).catch(() => {});
Promise.race([loaded, new Promise(r => setTimeout(r, 2500))]).then(() => {
  layout(); pen.x = W * .9; pen.y = -H * .1; born = performance.now(); last = born; T = scrollY / H; requestAnimationFrame(frame);
  setTimeout(() => { root.dataset.intro = 'done'; }, calm ? 0 : 1700);
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(layout, 120); });
});
})();
