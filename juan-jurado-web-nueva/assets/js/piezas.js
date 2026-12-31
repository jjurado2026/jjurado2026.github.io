/* «Si algo de esto te pasa»: treinta piezas que enseñan cada problema roto y se recolocan para resolverlo.
   Cada escena devuelve dónde va cada pieza en su versión rota (false) y en la resuelta (true). Unidades propias, centro en 0,0 */
(() => {
  const zona = document.querySelector('#piezas');
  if (!zona) return;
  const mesa = zona.querySelector('.piezas__mesa'), lienzo = zona.querySelector('canvas'), c = lienzo.getContext('2d');
  const pasos = [...zona.querySelectorAll('.males>li')];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const N = 30, AZUL = '#0d63dd', NOCHE = '#0a4fb4', CIELO = '#6aadff', PALE = '#cfe1fb', TINTA = '#0b0f18', NEGRO = '#0a0a0a', BLANCO = '#fbfdff', GRIS = '#a9b6c8';
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let semilla = 7;
  const azar = (a = 0, b = 1) => { semilla = (semilla * 16807) % 2147483647; return a + (b - a) * semilla / 2147483647; };
  const pz = (x, y, w, h, color, mas = {}) => ({ x, y, w, h, rot: 0, rad: 10, a: 1, g: '', ...mas, color: rgb(color) });
  const nada = (x, y) => pz(x, y, 12, 12, PALE, { a: 0 });
  /* Gira y mueve un grupo entero, como un trozo suelto */
  const grupo = (p, ox, oy, rot, dx, dy) => { const s = Math.sin(rot), k = Math.cos(rot), x = p.x - ox, y = p.y - oy; return { ...p, x: x * k - y * s + ox + dx, y: x * s + y * k + oy + dy, rot: p.rot + rot }; };
  let HX = 340, HY = 320;

  const T = 96;
  const escenas = [
    /* Nadie tiene la foto completa: cuatro trozos, cada uno por su lado */
    bien => Array.from({ length: N }, (_, i) => {
      const f = Math.floor(i / 5), k = i % 5;
      const p = pz((k - 2) * T, (f - 2.5) * T, T, T, AZUL, { g: 'foto', rad: 1 });
      if (bien) return p;
      const der = k > (f < 3 ? 2 : 1), aba = f > (der ? 1 : 2);
      const [ox, oy] = [der ? 110 : -110, aba ? 140 : -140];
      const [dx, dy, r] = der ? (aba ? [HX * .2, HY * .07, .15] : [HX * .2, -HY * .05, -.14]) : (aba ? [-HX * .24, HY * .08, -.11] : [-HX * .22, -HY * .04, .13]);
      return grupo(p, ox, oy, r, dx, dy);
    }),

    /* Una web con años: todo apretado, torcido y la gente se va. Después, una web de las suyas y la gente se queda */
    bien => {
      const l = [];
      if (bien) {
        l.push(pz(0, -44, 624, 444, BLANCO, { rad: 18, sombra: 1 }));
        for (let i = 0; i < 3; i++) l.push(pz(-286 + i * 18, -243, 10, 10, [AZUL, CIELO, PALE][i], { rad: 5 }));
        l.push(pz(-260, -204, 60, 14, TINTA, { rad: 7 }));
        for (let i = 0; i < 3; i++) l.push(pz(48 + i * 66, -204, 46, 8, '#b9c6d8', { rad: 4 }));
        l.push(pz(259, -204, 70, 28, AZUL, { rad: 8 }));
        l.push(pz(146, -58, 296, 236, PALE, { rad: 14, g: 'lit' }));
        l.push(pz(-155, -134, 270, 50, TINTA, { a: 0, g: 'nombre' }));
        [[242, -84], [212, -62], [180, -40]].forEach(([w, y]) => l.push(pz(-290 + w / 2, y, w, 10, '#c9d5e4', { rad: 5 })));
        l.push(pz(-217, 22, 146, 48, AZUL, { rad: 12 }));
        for (let i = 0; i < 3; i++) l.push(pz(-198 + i * 198, 120, 190, 76, [PALE, CIELO, '#dfeafb'][i], { rad: 12 }));
        for (let i = 0; i < 3; i++) l.push(pz(-228 + i * 198, 120, 96, 10, [NOCHE, NOCHE, NOCHE][i], { rad: 5 }));
        for (let i = 0; i < 7; i++) l.push(pz((i - 3) * 86, 236, 66, 66, AZUL, { rad: 33, g: 'persona' }));
      } else {
        const viejo = ['#8d9bb0', '#b4c0cf', '#7e8da3', '#d5dce6', '#9fadbf'], g = p => grupo(p, 0, -30, -.075, 0, 0);
        l.push(g(pz(0, -30, 540, 430, '#c3cddb', { rad: 4 })));
        for (let i = 1; i < 21; i++) {
          const n = i - 1, col = n % 4, fil = Math.floor(n / 4);
          l.push(g(pz((col - 1.5) * 126 + azar(-16, 16), -196 + fil * 82 + azar(-12, 12), azar(62, 138), azar(18, 74), viejo[i % 5], { rad: 2, rot: azar(-.09, .09), g: i === 9 ? 'lit' : '' })));
        }
        for (let i = 0; i < 7; i++) { const an = -.5 + i * .72; l.push(pz(Math.cos(an) * HX * .9, Math.sin(an) * HY * .8 + 10, 48, 48, GRIS, { rad: 24, g: 'persona' })); }
      }
      while (l.length < N) l.push(nada(-217, 22));
      return l;
    },

    /* Dinero sin saber adónde va. Después, cada cliente con lo que ha costado */
    bien => Array.from({ length: N }, (_, i) => {
      const k = i % 5, f = Math.floor(i / 5), x = (k - 2) * 118, cliente = f === 5;
      if (bien) return cliente ? pz(x, -238, 106, 106, AZUL, { rad: 53, g: 'persona' }) : pz(x, -122 + f * 94, 82, 82, CIELO, { rad: 41, g: 'euro' });
      const s = (i * 7 + 3) % N, px = (s % 6 - 2.5) / 3 * HX * .93 + azar(-.07, .07) * HX, py = (Math.floor(s / 6) - 2) / 2.5 * HY * .95 + azar(-.07, .07) * HY, d = cliente ? 98 : azar(54, 90);
      return pz(px, py, d, d, cliente ? GRIS : CIELO, { rad: d / 2, g: cliente ? 'duda' : 'euro', rot: azar(-.8, .8) * (cliente ? .4 : 1) });
    }),

    /* Analytics, CRM y hojas de cálculo por separado. Después, una fila por cliente con todo dentro */
    bien => {
      const l = [], y = f => (f - 2) * 110, nom = [132, 100, 146, 116, 88], barra = [148, 96, 172, 124, 70];
      if (bien) {
        for (let f = 0; f < 5; f++) l.push(pz(0, y(f), 630, 94, BLANCO, { rad: 16, sombra: 1 }));
        for (let f = 0; f < 5; f++) l.push(pz(-260, y(f), 62, 62, TINTA, { rad: 31, g: 'persona' }));
        for (let f = 0; f < 5; f++) l.push(pz(-208 + nom[f] / 2, y(f), nom[f], 16, TINTA, { rad: 8 }));
        for (let f = 0; f < 5; f++) l.push(pz(-34 + barra[f] / 2, y(f), barra[f], 34, AZUL, { rad: 9 }));
        for (let i = 0; i < 10; i++) l.push(pz(i % 2 ? 276 : 214, y(Math.floor(i / 2)), 54, 54, [CIELO, PALE, PALE, CIELO, CIELO][Math.floor(i / 2)], { rad: 10 }));
        return l;
      }
      const A = [-HX * .5, -HY * .42, -.13], B = [HX * .5, -HY * .34, .11], D = [-HX * .04, HY * .52, .05];
      const en = ([gx, gy, r], p) => grupo(p, 0, 0, r, gx, gy);
      l.push(en(A, pz(0, 0, 262, 270, BLANCO, { rad: 16, g: 'r:CRM', sombra: 1 })), en(B, pz(0, 0, 262, 250, BLANCO, { rad: 16, g: 'r:Analytics', sombra: 1 })), en(D, pz(0, 0, 350, 206, BLANCO, { rad: 16, g: 'r:Hojas de cálculo', sombra: 1 })), nada(D[0], D[1]), nada(D[0], D[1]));
      for (let f = 0; f < 5; f++) l.push(en(A, pz(-88, -58 + f * 40, 32, 32, TINTA, { rad: 16, g: 'persona' })));
      for (let f = 0; f < 5; f++) l.push(en(A, pz(-56 + nom[f] / 2, -58 + f * 40, nom[f], 12, TINTA, { rad: 6 })));
      for (let f = 0; f < 5; f++) l.push(en(B, pz(-86 + f * 43, 104 - barra[f] * .43, 32, barra[f] * .86, AZUL, { rad: 6 })));
      for (let i = 0; i < 10; i++) l.push(en(D, pz((i % 5 - 2) * 62, 5 + Math.floor(i / 5) * 54, 56, 48, i % 3 ? PALE : CIELO, { rad: 4 })));
      return l;
    },

    /* SEO: un resultado sube al primer puesto. Email: los correos salen uno detrás de otro */
    bien => {
      const l = [], y = f => -186 + f * 70, sitio = f => bien ? f : (f + 3) % 4, an = [250, 210, 268, 190];
      l.push(pz(0, -108, 630, 370, BLANCO, { rad: 18, sombra: 1 }), pz(0, -256, 582, 46, '#e3ecf8', { rad: 23, g: 'lupa' }));
      l.push(pz(0, y(sitio(0)), 582, 62, AZUL, { rad: 12 }));
      for (let f = 0; f < 4; f++) l.push(pz(-256, y(sitio(f)), 30, 30, f ? PALE : BLANCO, { rad: 15 }));
      for (let f = 0; f < 4; f++) l.push(pz(-226 + an[f] / 2, y(sitio(f)) - 9, an[f], 13, f ? '#8d9bb0' : BLANCO, { rad: 6 }));
      for (let f = 0; f < 4; f++) l.push(pz(-226 + 180, y(sitio(f)) + 12, 360, 8, f ? '#d5dfec' : '#8fbdfb', { rad: 4 }));
      for (let i = 0; i < 3; i++) l.push(bien ? pz(-252 + i * 172, 196, 112, 80, [TINTA, NOCHE, AZUL][i], { rad: 12, g: 'sobre' }) : pz(-HX * .5 + i * 26, 196 + i * 10, 112, 80, [TINTA, NOCHE, AZUL][i], { rad: 12, g: 'sobre', rot: [-.42, .12, .5][i] }));
      l.push(pz(262, 196, 92, 92, bien ? CIELO : GRIS, { rad: 46, g: 'persona' }));
      for (let i = 0; i < 9; i++) l.push(bien ? pz(-252 + 86 + Math.floor(i / 3) * 172 + (i % 3 - 1) * 17 - (i > 5 ? 2 : 0), 196, 9, 9, CIELO, { rad: 5 }) : pz(azar(-.3, .5) * HX, azar(130, 262), 9, 9, GRIS, { rad: 5 }));
      while (l.length < N) l.push(nada(0, 196));
      return l;
    }
  ];

  /* Fotos: la suya en trozos y un proyecto suyo como web nueva */
  const foto = document.createElement('canvas'); foto.width = 960; foto.height = 1152;
  let hayFoto = false, lit = null;
  /* Se dibujan una vez antes de que el bloque se vea, para que no haya tirón al llegar */
  const calentar = () => { if (visible) return despertar(); if (!W) medir(); c.setTransform(1, 0, 0, 1, 0, 0); if (hayFoto) c.drawImage(foto, 0, 0, 480, 576); if (lit) c.drawImage(lit, 0, 0); };
  const cargar = () => {
    const j = new Image();
    j.onload = () => { const x = foto.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1152); g.addColorStop(0, '#2b86f7'); g.addColorStop(1, AZUL); x.fillStyle = g; x.fillRect(0, 0, 960, 1152); const w = 900, k = w / j.naturalWidth; x.drawImage(j, 62, 70, w, j.naturalHeight * k); hayFoto = true; calentar(); };
    j.src = zona.dataset.juan;
    /* La foto de Lit se deja ya a su tamaño: reducirla en cada fotograma pesaba */
    const o = new Image(); o.onload = () => { const m = document.createElement('canvas'); m.width = 592; m.height = 472; m.getContext('2d').drawImage(o, 0, 440 - 281, 706, 563, 0, 0, 592, 472); lit = m; calentar(); }; o.src = zona.dataset.lit;
    document.fonts?.load('700 40px Madefor').then(() => despertar());
  };

  let W = 0, H = 0, k = 1, cx = 0, cy = 0, dpr = 1;
  const piezas = Array.from({ length: N }, (_, i) => ({ i, x: 0, y: 0, vx: 0, vy: 0, vr: 0, w: 40, h: 40, rot: 0, rad: 10, a: 0, color: rgb(PALE), sombra: 0, gs: {}, meta: null, sale: 0, k: 1 }));
  let actual = -1, resuelto = false, esperando = false, entera = 0, reloj = 0, anda = false, visible = false, antes = 0, raton = null;

  const medir = () => {
    const r = mesa.getBoundingClientRect(), ancho = document.documentElement.clientWidth, movil = innerWidth <= 860;
    const izq = movil ? 0 : Math.max(0, r.left - r.width * .14);
    W = ancho - izq; H = r.height; dpr = Math.min(devicePixelRatio || 1, 2); dpr = Math.min(dpr, Math.max(1, Math.sqrt(1.9e6 / (W * H))));
    lienzo.style.left = izq - r.left + 'px'; lienzo.style.width = W + 'px';
    const lw = Math.round(W * dpr), lh = Math.round(H * dpr); if (lienzo.width !== lw || lienzo.height !== lh) { lienzo.width = lw; lienzo.height = lh; }
    cx = r.left - izq + r.width / 2; cy = movil ? H / 2 : (H + 72) / 2;
    k = Math.min((movil ? ancho - 28 : r.width) / 640, (movil ? H - 16 : H - 72 - 40) / 650, 1.15);
    HX = Math.min(r.width * (movil ? .5 : .56), W - cx) / k; HY = Math.min(cy - (movil ? 0 : 72), H - cy) / k;
    if (actual >= 0) poner(actual, resuelto, true);
  };
  const poner = (n, bien, deGolpe) => {
    semilla = 7 + n * 131;
    const l = escenas[n](bien), t = performance.now();
    l.forEach((m, i) => { const p = piezas[i]; m.sale = deGolpe ? 0 : t + (bien ? (i * 7 % N) * 13 : (i * 11 % N) * 7); p.sig = m; if (deGolpe && quieto) Object.assign(p, { x: m.x, y: m.y, rot: m.rot }); });
    despertar();
  };

  const cuadro = t => {
    const dt = Math.min(.032, (t - antes) / 1000 || .016); antes = t;
    let mueve = false, lejos = 0;
    for (const p of piezas) {
      if (p.sig && t >= p.sig.sale) { p.meta = p.sig; p.sig = null; if (p.meta.g) p.gs[p.meta.g] ??= 0; }
      if (p.sig) mueve = true;
      const m = p.meta; if (!m) continue;
      const K = 105 + p.i % 6 * 11, D = 2 * Math.sqrt(K) * .74;
      let ax = (m.x - p.x) * K - p.vx * D, ay = (m.y - p.y) * K - p.vy * D, ar = (m.rot - p.rot) * K - p.vr * D;
      /* La cara de Juan no se abre al pasar por encima: esa foto solo se rompe al pulsar */
      if (raton && !(actual === 0 && resuelto)) {
        const dx = p.x - raton[0], dy = p.y - raton[1], d = Math.hypot(dx, dy) || 1, R = 135;
        if (d < R) { const f = (1 - d / R) * 7500 * Math.min(1, 100 / Math.max(p.w, p.h)); ax += dx / d * f; ay += dy / d * f; ar += dx / d * f * .004; }
      }
      const n = 2, s = dt / n;
      for (let j = 0; j < n; j++) { p.vx += ax * s; p.vy += ay * s; p.vr += ar * s; p.x += p.vx * s; p.y += p.vy * s; p.rot += p.vr * s; if (!j) { ax = ax - p.vx * D * s; ay = ay - p.vy * D * s; ar = ar - p.vr * D * s; } }
      const q = quieto ? 1 : 1 - Math.exp(-dt * 8.5);
      for (const z of ['w', 'h', 'rad', 'a']) p[z] += (m[z] - p[z]) * q;
      p.sombra += ((m.sombra || 0) - p.sombra) * q;
      for (let z = 0; z < 3; z++) p.color[z] += (m.color[z] - p.color[z]) * q;
      for (const z in p.gs) { p.gs[z] += ((m.g === z ? 1 : 0) - p.gs[z]) * q; if (p.gs[z] < .004 && m.g !== z) delete p.gs[z]; }
      const e = Math.hypot(m.x - p.x, m.y - p.y); lejos = Math.max(lejos, e);
      if (quieto) { p.x = m.x; p.y = m.y; p.rot = m.rot; p.vx = p.vy = p.vr = 0; }
      if (e > .15 && (!raton || actual === 0) || Math.abs(p.vx) + Math.abs(p.vy) > 1.2 || Math.abs(m.w - p.w) > .3 || Math.abs(m.a - p.a) > .01) mueve = true;
    }
    const cerrada = actual === 0 && resuelto && hayFoto && lejos < 1.6 && !piezas[0].sig ? 1 : 0;
    entera += (cerrada - entera) * (quieto ? 1 : 1 - Math.exp(-dt * (cerrada ? 7 : 30)));
    if (Math.abs(cerrada - entera) > .01) mueve = true; else entera = cerrada;
    pintar();
    if (mueve && visible) requestAnimationFrame(cuadro); else anda = false;
  };
  const despertar = () => { if (anda || !visible) return; anda = true; antes = performance.now(); requestAnimationFrame(cuadro); };

  const persona = h => { c.beginPath(); c.arc(0, -h * .13, h * .165, 0, 7); c.fill(); c.beginPath(); c.ellipse(0, h * .34, h * .27, h * .23, 0, Math.PI, 0); c.closePath(); c.fill(); };
  const glifo = (g, p) => {
    const { w, h } = p;
    if (g === 'foto') { if (hayFoto) { const f = Math.floor(p.i / 5), q = p.i % 5; c.drawImage(foto, q * 192, f * 192, 192, 192, -w / 2 - .7, -h / 2 - .7, w + 1.4, h + 1.4); } return; }
    if (g === 'lit') { if (lit) { const s = w / h, an = Math.min(592, 472 * s), alto = an / s; c.save(); c.clip(); c.drawImage(lit, (592 - an) / 2, (472 - alto) / 2, an, alto, -w / 2, -h / 2, w, h); c.restore(); } return; }
    if (g === 'euro') { c.fillStyle = TINTA; c.font = `700 ${h * .54}px Madefor,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 0, h * .035); return; }
    if (g === 'duda') { c.fillStyle = TINTA; c.font = `700 ${h * .56}px Madefor,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, h * .04); return; }
    if (g === 'persona') { c.fillStyle = p.color[0] + p.color[1] + p.color[2] > 390 ? TINTA : BLANCO; persona(h); return; }
    if (g === 'sobre') { c.strokeStyle = BLANCO; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-w * .33, -h * .22); c.lineTo(0, h * .1); c.lineTo(w * .33, -h * .22); c.stroke(); return; }
    if (g === 'lupa') { c.strokeStyle = NOCHE; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.arc(-w / 2 + 30, -2, 8, 0, 7); c.moveTo(-w / 2 + 36.5, 4.5); c.lineTo(-w / 2 + 43, 11); c.stroke(); return; }
    if (g === 'nombre') { c.fillStyle = TINTA; c.font = '700 41px Madefor,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('Lit Hydration', -w / 2, 0); return; }
    if (g.startsWith('r:')) { c.fillStyle = TINTA; c.font = '700 26px Madefor,sans-serif'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText(g.slice(2), -w / 2 + 22, -h / 2 + 32); }
  };
  /* Sombra suave sin desenfocar en cada fotograma: capas finas, cada una un poco mayor */
  const sombra = p => {
    const f = c.fillStyle; c.fillStyle = `rgba(10,79,180,${.02 * p.sombra})`;
    for (let i = 1; i <= 5; i++) { c.beginPath(); c.roundRect(-p.w / 2 - i * 3 + 6, -p.h / 2 + 10 - i * 2, p.w + i * 6 - 12, p.h + i * 5 - 4, p.rad + i * 3); c.fill(); }
    c.fillStyle = f; c.beginPath(); c.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, Math.min(p.rad, p.w / 2, p.h / 2));
  };
  const pintar = () => {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H);
    c.translate(cx, cy); c.scale(k, k);
    if (entera < .995) for (const p of piezas) {
      if (p.w < 1 || p.h < 1) continue;
      c.save(); c.translate(p.x, p.y); c.rotate(p.rot);
      const j = p.gs.foto ? .7 : 0; c.beginPath(); c.roundRect(-p.w / 2 - j, -p.h / 2 - j, p.w + j * 2, p.h + j * 2, Math.max(0, Math.min(p.rad, p.w / 2, p.h / 2)));
      if (p.a > .01) {
        c.globalAlpha = p.a; c.fillStyle = `rgb(${p.color.map(Math.round)})`;
        if (p.sombra > .05) sombra(p);
        c.fill();
      }
      for (const g in p.gs) { if (p.gs[g] < .02) continue; c.globalAlpha = p.gs[g]; glifo(g, p); }
      c.restore();
    }
    /* Cuando el último trozo encaja, las juntas desaparecen y queda la foto entera */
    if (entera > .01) { c.save(); c.globalAlpha = entera; c.beginPath(); c.roundRect(-T * 2.5, -T * 3, T * 5, T * 6, 14); c.clip(); c.drawImage(foto, -T * 2.5, -T * 3, T * 5, T * 6); c.restore(); }
  };

  const resolver = n => { resuelto = true; poner(n, true); pasos[n].classList.add('arreglado'); };
  const ir = n => {
    if (n === actual) return;
    clearTimeout(reloj); esperando = false;
    pasos.forEach((x, i) => { x.classList.toggle('activo', i === n); if (i !== n) x.classList.remove('arreglado'); });
    const nueva = actual < 0; actual = n;
    if (n < 0) return;
    if (quieto) return resolver(n);
    resuelto = false; poner(n, false);
    if (nueva) piezas.forEach(p => { const m = p.sig || p.meta, an = p.i * 2.4; Object.assign(p, { x: m.x + Math.cos(an) * 260, y: m.y + Math.sin(an) * 260 + 120, rot: m.rot + (p.i % 2 ? 1 : -1) * .9, vx: 0, vy: 0, w: m.w, h: m.h, a: 0 }); });
    if (n) reloj = setTimeout(() => resolver(n), 1500); else esperando = true;
  };

  if (!('IntersectionObserver' in window) || !c?.roundRect) { zona.classList.add('sin-mesa'); return; }
  const mirar = () => {
    if (!visible) return;
    const linea = innerHeight * (innerWidth <= 860 ? .8 : .52);
    let n = -1; pasos.forEach((x, i) => { if (x.getBoundingClientRect().top <= linea) n = i; });
    /* Al entrar por arriba, la primera escena empieza en cuanto se ve media mesa */
    if (n < 0 && mesa.getBoundingClientRect().top < innerHeight * .55) n = 0;
    if (n >= 0) ir(n);
    /* La primera foto espera rota hasta que la mesa está arriba: así se ve cómo encaja */
    if (esperando && mesa.getBoundingClientRect().top < innerHeight * .2) { esperando = false; reloj = setTimeout(() => resolver(0), 800); }
  };
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { o.disconnect(); cargar(); } }, { rootMargin: '250% 0px' }).observe(zona);
  new IntersectionObserver(xs => { visible = xs.at(-1).isIntersecting; if (visible) { medir(); mirar(); despertar(); } else { clearTimeout(reloj); ir(-1); } }).observe(zona);
  addEventListener('scroll', mirar, { passive: true });
  let an = innerWidth, al = innerHeight;
  addEventListener('resize', () => { if (innerWidth === an && Math.abs(innerHeight - al) < 120) return; an = innerWidth; al = innerHeight; medir(); });

  /* Las piezas se apartan del cursor; con el dedo, un toque las desordena y vuelven solas */
  if (!quieto) {
    const donde = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left - cx) / k, (e.clientY - r.top - cy) / k]; };
    zona.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { raton = donde(e); despertar(); } }, { passive: true });
    zona.addEventListener('pointerleave', () => { raton = null; despertar(); });
    mesa.addEventListener('click', e => {
      const [x, y] = donde(e);
      piezas.forEach(p => { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1, f = 2600 / (1 + d / 170); p.vx += dx / d * f; p.vy += dy / d * f; p.vr += (p.i % 2 ? 1 : -1) * f * .005; });
      despertar();
    });
  }
})();
