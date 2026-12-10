/* =====================================================================
   WEB DE PRUEBAS (9-12-2026) · panel de opciones y las opciones nuevas de la home.
   Va antes que main.js: deja el id bueno (#cursos, #con-quien, #profesorado) en la opción que se ve.
   ===================================================================== */
(() => {
  const d = document.documentElement;
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  // 10-12-2026: el hero vuelve a ser el de la web buena («déjalo igual que estaba»); cursos (C mejorada), artistas (H · Red)
  // y los retratos del equipo (en La escuela) ya están en la web buena. Quedan las demás opciones de artistas para comparar.
  const GRUPOS = {
    secciones: ['Presentación, jam y método', 'nuevo', [['actual', 'Actual'], ['nuevo', 'Nuevas']]],
    artistas: ['Artistas', 'actual', [['actual', 'H · Red (la de la web)'], ['c', 'C · Créditos'], ['d', 'D · Pases'], ['e', 'E · Paneles'], ['f', 'F · Gigante'], ['g', 'G · Carteles']]],
    retratos: ['Retratos de La escuela', 'bn', [['bn', 'Blanco y negro'], ['color', 'Color']]],
    mov: ['Movimiento', 'nuevo', [['actual', 'Actual'], ['nuevo', 'Nuevo']]],
  };
  const valido = (g, v) => GRUPOS[g][2].some(o => o[0] === v);

  const fijarIds = () => $$('[data-variante]').forEach(s => {
    const ve = d.getAttribute('data-p-' + s.dataset.variante) === s.dataset.op;
    s.id = ve ? s.dataset.id : `${s.dataset.id}--${s.dataset.op}`;
  });

  let panel = null;
  const pintar = () => panel && $$('.pp__op', panel).forEach(b => b.setAttribute('aria-pressed', String(d.getAttribute('data-p-' + b.dataset.g) === b.dataset.v)));

  const elegir = (g, v, ir) => {
    if (!valido(g, v)) v = GRUPOS[g][1];
    d.setAttribute('data-p-' + g, v);
    try { localStorage.setItem('rsm-p-' + g, v); } catch (e) { /* sin almacenamiento */ }
    const q = new URLSearchParams(location.search);
    q.set(g, v);
    history.replaceState(null, '', `${location.pathname}?${q}${location.hash}`);
    // El hero cambia la página entera (main.js y secciones.js toman el primero que encuentran): se recarga
    if (g === 'hero' && ir) { location.reload(); return; }
    fijarIds();
    pintar();
    window.dispatchEvent(new Event('resize'));
    if (ir && g !== 'mov') {
      const s = document.querySelector(`[data-variante="${g}"][data-op="${v}"]`);
      if (!s) return;
      d.classList.add('cv-fuera');
      s.querySelectorAll('[data-revela]').forEach(el => el.classList.add('visto'));
      requestAnimationFrame(() => {
        const cab = parseFloat(getComputedStyle(d).scrollPaddingTop) || 76;
        window.scrollTo({ top: s.getBoundingClientRect().top + scrollY - cab + 2, behavior: 'instant' });
      });
    }
  };
  Object.keys(GRUPOS).forEach(g => { if (!valido(g, d.getAttribute('data-p-' + g))) elegir(g, GRUPOS[g][1]); });
  // El hero que no se ve sale del documento: main.js busca el primer .hero y secciones.js el primer [data-historia]
  $$('[data-variante="hero"]').forEach(s => { if (s.dataset.op !== d.getAttribute('data-p-hero')) s.parentNode.removeChild(s); });
  fijarIds();

  // ---------- Panel «Opciones» ----------
  const grupos = Object.keys(GRUPOS).filter(g => g === 'mov' || (g === 'retratos' ? !!document.querySelector('[data-equipo-rt]') : !!document.querySelector(`[data-variante="${g}"]`)));
  panel = document.createElement('div');
  panel.className = 'pp';
  panel.innerHTML = `<button class="pp__abre" type="button" aria-expanded="false" aria-controls="pp-caja" aria-label="Opciones de la web de pruebas" title="Opciones"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="16" cy="7" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="10" cy="17" r="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/></svg></button>
    <div class="pp__caja" id="pp-caja" hidden><p class="pp__t">Web de pruebas</p>${grupos.map(g => `<fieldset class="pp__g"><legend>${GRUPOS[g][0]}</legend><div class="pp__ops">${GRUPOS[g][2].map(([v, t]) => `<button class="pp__op" type="button" data-g="${g}" data-v="${v}" aria-pressed="false">${t}</button>`).join('')}</div></fieldset>`).join('')}
    <p class="pp__nota">Solo para comparar: la web buena no cambia. Lo que elijas se queda guardado en este navegador.</p></div>`;
  document.body.append(panel);
  const abre = panel.querySelector('.pp__abre'), caja = panel.querySelector('.pp__caja');
  const mostrarPanel = (si) => { caja.hidden = !si; abre.setAttribute('aria-expanded', String(si)); };
  abre.addEventListener('click', () => mostrarPanel(caja.hidden));
  panel.addEventListener('click', (e) => { const b = e.target.closest('.pp__op'); if (b) elegir(b.dataset.g, b.dataset.v, true); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !caja.hidden) { mostrarPanel(false); abre.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (!caja.hidden && !panel.contains(e.target)) mostrarPanel(false); });
  pintar();

  // ---------- Arrastrar con el ratón una fila que se desliza (el dedo y el trackpad ya lo hacen solos) ----------
  const arrastrar = (el) => {
    let id = null, x0 = 0, s0 = 0, mov = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button || el.scrollWidth <= el.clientWidth + 2) return;
      id = e.pointerId; x0 = e.clientX; s0 = el.scrollLeft; mov = false;
    });
    el.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - x0;
      if (!mov && Math.abs(dx) > 6) { mov = true; el.setPointerCapture(id); el.classList.add('arrastra'); }
      if (mov) el.scrollLeft = s0 - dx;
    });
    const fin = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      if (!mov) return;
      el.classList.remove('arrastra');
      const tragar = (ev) => { ev.preventDefault(); ev.stopPropagation(); };
      el.addEventListener('click', tragar, { capture: true, once: true });
      setTimeout(() => el.removeEventListener('click', tragar, true), 60);
    };
    el.addEventListener('pointerup', fin);
    el.addEventListener('pointercancel', fin);
  };

  // En pantallas táctiles, lo que con ratón pasa al pasar el cursor pasa al llegar al centro
  const enFoco = (els, fila, media) => {
    if (fino.matches || reducido.matches || !('IntersectionObserver' in window)) return;
    const enFila = () => matchMedia(media).matches;
    const io = new IntersectionObserver((es) => es.forEach(e => e.target.classList.toggle('en-foco', e.isIntersecting)),
      enFila() ? { root: fila, rootMargin: '0px -32% 0px -32%' } : { rootMargin: '-38% 0px -38% 0px' });
    els.forEach(el => io.observe(el));
  };

  // ---------- CURSOS A · Índice ----------
  $$('[data-indice]').forEach(ix => {
    const filas = $$('.ix__fila', ix);
    const fl = ix.querySelector('.ix__flota'), fotos = fl ? [...fl.children] : [];
    const poner = (f, si) => {
      f.classList.toggle('abierta', si);
      f.querySelector('.ix__boton').setAttribute('aria-expanded', String(si));
      f.querySelector('.ix__panel').inert = !si;
    };
    filas.forEach(f => {
      poner(f, false);
      f.querySelector('.ix__boton').addEventListener('click', () => {
        const si = !f.classList.contains('abierta');
        filas.forEach(o => o !== f && poner(o, false));
        poner(f, si);
        if (fl) fl.classList.remove('ve');
        if (si) setTimeout(() => {
          const r = f.getBoundingClientRect(), cab = (parseFloat(getComputedStyle(d).scrollPaddingTop) || 80) + 8;
          if (r.top < cab || r.top > innerHeight * .55) window.scrollTo({ top: scrollY + r.top - cab, behavior: reducido.matches ? 'auto' : 'smooth' });
        }, 600);
      });
    });
    if (!fl || !fino.matches) return;
    let x = 0, y = 0, tx = 0, ty = 0, raf = 0, act = -1;
    const paso = () => {
      const k = reducido.matches ? 1 : .2;
      x += (tx - x) * k; y += (ty - y) * k;
      fl.style.translate = `${x}px ${y}px`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > .4 ? requestAnimationFrame(paso) : 0;
    };
    ix.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const b = e.target.closest('.ix__boton'), f = b && b.closest('.ix__fila');
      if (!f || f.classList.contains('abierta')) { fl.classList.remove('ve'); return; }
      const i = filas.indexOf(f);
      if (i !== act) { fotos.forEach((p, k) => p.classList.toggle('ve', k === i)); act = i; }
      const r = ix.getBoundingClientRect(), w = fl.offsetWidth, h = fl.offsetHeight;
      let px = e.clientX - r.left + 44;
      if (px + w > r.width) px = e.clientX - r.left - 44 - w;
      tx = px; ty = e.clientY - r.top - h / 2;
      if (!fl.classList.contains('ve')) { x = tx; y = ty; fl.style.translate = `${x}px ${y}px`; }
      fl.classList.add('ve');
      if (!raf) raf = requestAnimationFrame(paso);
    });
    ix.addEventListener('pointerleave', () => fl.classList.remove('ve'));
  });

  // ---------- CURSOS B · Discos ----------
  $$('[data-discos]').forEach(ul => {
    const items = $$('[data-disco]', ul);
    const girar = (it, si) => {
      it.classList.toggle('girado', si);
      const cara = it.querySelector('.dc__cara');
      cara.setAttribute('aria-expanded', String(si));
      cara.tabIndex = si ? -1 : 0;
      it.querySelector('.dc__dorso').inert = !si;
    };
    items.forEach(it => {
      girar(it, false);
      it.querySelector('.dc__cara').addEventListener('click', () => {
        items.forEach(o => o !== it && o.classList.contains('girado') && girar(o, false));
        girar(it, true);
        setTimeout(() => it.querySelector('.dc__volver').focus({ preventScroll: true }), 320);
      });
      it.querySelector('.dc__volver').addEventListener('click', () => { girar(it, false); it.querySelector('.dc__cara').focus({ preventScroll: true }); });
    });
    enFoco(items, ul, '(max-width: 1099px)');
    arrastrar(ul);
  });

  // ---------- CURSOS C · Curva ----------
  $$('[data-curva]').forEach(cv => {
    const esc = cv.querySelector('.cv__escena'), paneles = $$('.cv__panel', cv), tabs = $$('.cv__tab', cv), fichas = $$('.cv__ficha', cv);
    const N = paneles.length, PASO = 30, T = N * PASO;
    let giro = 0, obj = 0, raf = 0, W = 0, R = 0, act = 0, arr = false;
    const medir = () => { W = paneles[0].offsetWidth; R = (W * 1.05) / (PASO * Math.PI / 180); };
    const norm = (a) => ((a % T) + T * 1.5) % T - T / 2;
    const dibujar = () => paneles.forEach((p, i) => {
      const dd = norm(i * PASO - giro), ab = Math.abs(dd);
      const op = ab <= 48 ? 1 : Math.max(0, 1 - (ab - 48) / 26);
      p.style.transform = `translateZ(${R}px) rotateY(${-dd}deg) translateZ(${-R}px)`;
      p.style.opacity = op;
      p.style.visibility = op > 0 ? 'visible' : 'hidden';
      p.style.setProperty('--osc', (Math.min(ab / PASO, 1) * .5).toFixed(3));
    });
    const bucle = () => {
      if (!arr) { giro += (obj - giro) * (reducido.matches ? 1 : .13); if (Math.abs(obj - giro) < .03) giro = obj; }
      dibujar();
      raf = (arr || giro !== obj) ? requestAnimationFrame(bucle) : 0;
    };
    const marchar = () => { if (!raf) raf = requestAnimationFrame(bucle); };
    const activar = (i, enfocar) => {
      act = i;
      tabs.forEach((t, k) => { const s = k === i; t.setAttribute('aria-selected', String(s)); t.tabIndex = s ? 0 : -1; });
      fichas.forEach((f, k) => { f.classList.toggle('activa', k === i); f.inert = k !== i; });
      const t = tabs[i], fila = t.parentElement;
      if (fila.scrollWidth > fila.clientWidth) fila.scrollTo({ left: t.offsetLeft - (fila.clientWidth - t.offsetWidth) / 2, behavior: reducido.matches ? 'auto' : 'smooth' });
      if (enfocar) t.focus({ preventScroll: true });
    };
    const ir = (ranura, enfocar) => {
      const base = Math.round(obj / PASO);
      let delta = (((ranura - base) % N) + N) % N;
      if (delta > N / 2) delta -= N;
      obj = (base + delta) * PASO;
      activar((((base + delta) % N) + N) % N, enfocar);
      marchar();
    };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => ir(Math.round(obj / PASO) + (k - act)));
      t.addEventListener('keydown', (e) => {
        const m = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (m) { e.preventDefault(); ir(Math.round(obj / PASO) + m, true); }
        if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); ir(Math.round(obj / PASO) + ((e.key === 'Home' ? 0 : N - 1) - act), true); }
      });
    });
    $$('.cv__flecha', cv).forEach(b => b.addEventListener('click', () => ir(Math.round(obj / PASO) + Number(b.dataset.paso))));
    let x0 = 0, g0 = 0, lx = 0, lt = 0, v = 0, movido = false;
    esc.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      arr = true; movido = false; x0 = lx = e.clientX; lt = performance.now(); g0 = giro; v = 0;
      esc.setPointerCapture(e.pointerId);
      marchar();
    });
    esc.addEventListener('pointermove', (e) => {
      if (!arr) return;
      const dx = e.clientX - x0;
      if (!movido && Math.abs(dx) > 5) { movido = true; esc.classList.add('arrastra'); }
      giro = g0 - dx / (W * 1.05) * PASO; obj = giro;
      const t = performance.now(); v = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t;
    });
    esc.addEventListener('pointerup', (e) => {
      if (!arr) return;
      arr = false; esc.classList.remove('arrastra');
      if (!movido) {
        const p = document.elementsFromPoint(e.clientX, e.clientY).find(el => el.classList && el.classList.contains('cv__panel'));
        const k = p ? Number(p.dataset.i) : act;
        ir(Math.round(obj / PASO) + Math.round(norm(k * PASO - obj) / PASO));
        return;
      }
      const extra = Math.max(-PASO, Math.min(PASO, -v * 150 / (W * 1.05) * PASO)); // la inercia empuja como mucho un curso más
      ir(Math.round((giro + extra) / PASO));
    });
    esc.addEventListener('pointercancel', () => { if (!arr) return; arr = false; esc.classList.remove('arrastra'); ir(Math.round(giro / PASO)); });
    window.addEventListener('resize', () => { medir(); dibujar(); });
    medir(); activar(0); dibujar();
  });

  // ---------- CURSOS D · Baraja ----------
  $$('[data-baraja]').forEach(bj => {
    const mazo = bj.querySelector('.bj__mazo'), cartas = $$('.bj__carta', bj), fichas = $$('.bj__ficha', bj), n = bj.querySelector('[data-bj-n]');
    const N = cartas.length, orden = cartas.map((_, i) => i);
    const poner = (i, k) => {
      const c = cartas[i];
      c.style.zIndex = String(20 - k);
      c.style.transform = `translate3d(${k * 16}px, ${-k * 12}px, 0) rotate(${k * 3.2}deg) scale(${(1 - k * .035).toFixed(3)})`;
      c.style.opacity = k < 4 ? '1' : '0';
      c.style.setProperty('--osc', Math.min(k * .22, .66).toFixed(2));
    };
    const colocar = () => orden.forEach((i, k) => poner(i, k));
    const mostrar = () => {
      const i = orden[0];
      fichas.forEach((f, k) => { f.classList.toggle('activa', k === i); f.inert = k !== i; });
      n.textContent = String(i + 1);
    };
    const siguiente = (dir = 1) => {
      const fuera = orden.shift();
      orden.push(fuera);
      const c = cartas[fuera];
      c.classList.add('vuela');
      c.style.zIndex = '30';
      c.style.transform = `translate3d(${dir * 115}%, 24px, 0) rotate(${dir * 12}deg)`;
      c.style.opacity = '0';
      orden.slice(0, -1).forEach((i, k) => poner(i, k));
      mostrar();
      setTimeout(() => {
        c.classList.remove('vuela');
        c.style.transition = 'none';
        poner(fuera, N - 1);
        void c.offsetWidth;
        c.style.transition = '';
      }, 500);
    };
    const anterior = () => {
      const vuelve = orden.pop();
      orden.unshift(vuelve);
      const c = cartas[vuelve];
      c.style.transition = 'none';
      c.style.zIndex = '30';
      c.style.transform = 'translate3d(-115%, 24px, 0) rotate(-12deg)';
      c.style.opacity = '0';
      void c.offsetWidth;
      c.style.transition = '';
      colocar();
      mostrar();
    };
    $$('.bj__flecha', bj).forEach(b => b.addEventListener('click', () => (Number(b.dataset.paso) > 0 ? siguiente(1) : anterior())));
    let id = null, x0 = 0, y0 = 0, dx = 0, v = 0, lx = 0, lt = 0, mov = false;
    mazo.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      id = e.pointerId; x0 = lx = e.clientX; y0 = e.clientY; dx = 0; v = 0; lt = performance.now(); mov = false;
      mazo.setPointerCapture(id);
    });
    mazo.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      dx = e.clientX - x0;
      if (!mov && Math.abs(dx) > 6) { mov = true; cartas[orden[0]].classList.add('arrastra'); }
      if (!mov) return;
      const t = performance.now(); v = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t;
      cartas[orden[0]].style.transform = `translate3d(${dx}px, ${(e.clientY - y0) * .15}px, 0) rotate(${dx * .05}deg)`;
    });
    const fin = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      cartas[orden[0]].classList.remove('arrastra');
      if (!mov) { if (e.type === 'pointerup') siguiente(1); return; }
      if (Math.abs(dx) > mazo.offsetWidth * .28 || Math.abs(v) > .55) siguiente(Math.sign(dx || v)); else colocar();
    };
    mazo.addEventListener('pointerup', fin);
    mazo.addEventListener('pointercancel', fin);
    colocar(); mostrar();
  });

  // ---------- ARTISTAS A · Conexiones ----------
  $$('[data-conexiones]').forEach(cx => {
    const profes = $$('.cx__profe', cx), arts = $$('.cx__a', cx);
    let fijo = null;
    const encender = (k) => {
      if (k) cx.dataset.activo = k; else delete cx.dataset.activo;
      arts.forEach(a => a.classList.toggle('lit', !!k && a.dataset.profes.split(' ').includes(k)));
      profes.forEach(p => p.classList.toggle('lit', p.dataset.profe === k));
    };
    profes.forEach(p => {
      p.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse' && !fijo) encender(p.dataset.profe); });
      p.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !fijo) encender(null); });
      p.addEventListener('focus', () => { if (!fijo) encender(p.dataset.profe); });
      p.addEventListener('blur', () => { if (!fijo) encender(null); });
      p.addEventListener('click', () => {
        fijo = fijo === p.dataset.profe ? null : p.dataset.profe;
        profes.forEach(o => o.setAttribute('aria-pressed', String(o.dataset.profe === fijo)));
        encender(fijo);
      });
    });
    arts.forEach(a => {
      a.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || fijo) return; const ks = a.dataset.profes.split(' '); profes.forEach(p => p.classList.toggle('lit', ks.includes(p.dataset.profe))); });
      a.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'mouse' || fijo) return; profes.forEach(p => p.classList.remove('lit')); });
    });
  });

  // ---------- ARTISTAS B · Muro ----------
  $$('[data-muro]').forEach(mu => {
    const as = $$('.mu__a', mu);
    const tocar = (a) => {
      const si = a.getAttribute('aria-pressed') !== 'true';
      as.forEach(o => o.setAttribute('aria-pressed', 'false'));
      a.setAttribute('aria-pressed', String(si));
    };
    as.forEach(a => {
      a.addEventListener('click', () => tocar(a));
      a.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tocar(a); } });
    });
    document.addEventListener('pointerdown', (e) => { if (!mu.contains(e.target)) as.forEach(o => o.setAttribute('aria-pressed', 'false')); });
  });

  // ---------- PROFESORES A · Retratos ----------
  $$('[data-retratos]').forEach(rt => {
    const cs = $$('button.rt__carta', rt);
    cs.forEach(b => b.addEventListener('click', () => {
      const si = b.getAttribute('aria-pressed') !== 'true';
      cs.forEach(o => o.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(si));
    }));
    enFoco(cs, rt, '(max-width: 899px)');
    arrastrar(rt);
  });
})();

/* =====================================================================
   RONDA 2 (10-12-2026): hero «Ventana», frase que se enciende, método en cuatro tiempos y artistas C-H.
   Brief en _interno/pruebas/BRIEF.md. Con «reducir movimiento» (o en captura) nada se fija ni se mueve:
   todo queda a la vista y en su sitio.
   ===================================================================== */
(() => {
  const d = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches || d.classList.contains('ss');
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  if (!quieto()) d.classList.add('p-mueve');

  // ---------- Un solo bucle para todo lo que va con el scroll ----------
  const tareas = [];
  const progreso = (el) => {
    const r = el.getBoundingClientRect(), h = el.offsetHeight - innerHeight;
    return h > 0 ? clamp(-r.top / h, 0, 1) : 0;
  };
  let pendiente = false;
  const pintar = () => {
    pendiente = false;
    tareas.forEach(t => { if (t.el.getClientRects().length) t.fn(progreso(t.el)); });
  };
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(pintar); } };
  const medirTodo = () => { tareas.forEach(t => t.medir && t.el.getClientRects().length && t.medir()); pedir(); };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', medirTodo);
  if (document.fonts) document.fonts.ready.then(medirTodo);
  addEventListener('load', medirTodo);
  const enScroll = (el, fn, medir) => {
    if (quieto()) return false;
    tareas.push({ el, fn, medir });
    if (medir && el.getClientRects().length) medir();
    pedir();
    return true;
  };

  // ---------- HERO · Ventana ----------
  $$('[data-ventana]').forEach(esc => {
    const sec = esc.closest('section');
    const palabras = $$('.hv__palabra', esc);
    const origen = $('[data-hv-origen]', esc);
    const texto = $('.hv__texto', esc);
    const pie = $('.hv__pie', esc);
    let tope = 60;
    const medir = () => {
      esc.style.setProperty('--hv-e', 1);
      esc.style.setProperty('--hv-bajo', `${pie.offsetHeight + 12}px`);
      const pr = palabras[0].getBoundingClientRect(), r = origen.getBoundingClientRect();
      const ox = r.left - pr.left + r.width / 2, oy = r.top - pr.top + r.height * .56;
      palabras.forEach(p => { p.style.setProperty('--hv-ox', `${ox}px`); p.style.setProperty('--hv-oy', `${oy}px`); });
      const fs = parseFloat(getComputedStyle(palabras[0]).fontSize);
      tope = Math.max(innerWidth, innerHeight) / (fs * .12) * 2.4; // el palo de la I tiene que tapar la pantalla
    };
    const fn = (p) => {
      esc.style.setProperty('--hv-e', (1 + (tope - 1) * Math.pow(p, 2.4)).toFixed(3));
      esc.style.setProperty('--hv-t', clamp(1 - p / .16, 0, 1).toFixed(3));
      esc.style.setProperty('--hv-s', clamp(1 - p / .3, 0, 1).toFixed(3));
      esc.style.setProperty('--hv-m', clamp(1 - (p - .7) / .2, 0, 1).toFixed(3));
      texto.toggleAttribute('inert', p > .12);
    };
    if (!enScroll(sec, fn, medir)) {
      medir();
      addEventListener('resize', medir);
      if (document.fonts) document.fonts.ready.then(medir);
    }
  });

  // ---------- PRESENTACIÓN · la frase se enciende al leerla (y se queda encendida) ----------
  $$('[data-frase]').forEach(fr => {
    const textos = [];
    const w = document.createTreeWalker(fr, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) textos.push(w.currentNode);
    textos.forEach(n => {
      const f = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach(t => {
        if (!t) return;
        if (/^\s+$/.test(t)) { f.append(t); return; }
        const s = document.createElement('span');
        s.className = 'pw';
        s.textContent = t;
        f.append(s);
      });
      n.replaceWith(f);
    });
    const ps = $$('.pw', fr);
    enScroll(fr, () => {
      const lim = innerHeight * .7;
      ps.forEach(s => { if (!s.classList.contains('on') && s.getBoundingClientRect().top < lim) s.classList.add('on'); });
    });
  });

  // ---------- MÉTODO · cuatro tiempos ----------
  $$('[data-compas]').forEach(cp => {
    const pasos = $$('.cmp__paso', cp), tiempos = $$('.cmp__tiempo', cp), compas = $('.cmp__compas', cp);
    const fija = matchMedia('(min-width: 900px) and (min-height: 700px)');
    let k = -1;
    enScroll(cp, (p) => {
      if (!fija.matches) {
        const r = cp.getBoundingClientRect();
        p = clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .2), 0, 1);
      }
      cp.style.setProperty('--cmp-x', `${(p * (compas.clientWidth - 2)).toFixed(1)}px`);
      const nk = Math.min(pasos.length - 1, Math.floor(p * pasos.length));
      if (nk === k) return;
      k = nk;
      cp.style.setProperty('--cmp-k', k);
      pasos.forEach((li, i) => li.classList.toggle('activo', i === k));
      tiempos.forEach((t, i) => t.classList.toggle('on', i === k));
    });
  });

  // ---------- ARTISTAS C · Créditos ----------
  $$('[data-creditos]').forEach(cr => {
    const filas = $$('.cr__fila', cr), lista = $('.cr__lista', cr), ventana = $('.cr__ventana', cr);
    const fotos = $$('.cr__foto', cr);
    let centros = [], act = -1;
    const medir = () => { centros = filas.map(f => f.offsetTop + f.offsetHeight / 2); };
    const fn = (p) => {
      if (!centros.length || !centros[centros.length - 1]) medir();
      const t = p * (filas.length - 1), i = Math.min(Math.floor(t), filas.length - 2), fr = t - i;
      const c = centros[i] + (centros[i + 1] - centros[i]) * fr;
      lista.style.setProperty('--cr-y', `${(ventana.clientHeight / 2 - c).toFixed(1)}px`);
      const a = Math.round(t);
      if (a === act) return;
      act = a;
      filas.forEach((f, j) => f.classList.toggle('activa', j === a));
      const ks = filas[a].dataset.profes.split(' ');
      fotos.forEach(f => {
        f.classList.toggle('on', f.dataset.k === ks[0]);
        f.classList.toggle('dos', ks.length > 1 && f.dataset.k === ks[1]);
      });
    };
    if (enScroll(cr, fn, medir)) cr.classList.add('vivo');
  });

  // ---------- ARTISTAS D · Pases: se balancean al pasar el cursor o al tocarlos ----------
  $$('[data-pases]').forEach(ul => {
    if (quieto()) return;
    const ps = $$('[data-pase]', ul).map(el => ({ el, a: 0, v: 0 }));
    let vivo = false;
    const paso = () => {
      let mueve = false;
      ps.forEach(o => {
        o.v += -.022 * o.a - .05 * o.v;
        o.a = clamp(o.a + o.v, -18, 18);
        if (Math.abs(o.a) > .03 || Math.abs(o.v) > .03) mueve = true; else { o.a = 0; o.v = 0; }
        o.el.style.setProperty('--ps-r', `${o.a.toFixed(2)}deg`);
      });
      vivo = mueve;
      if (mueve) requestAnimationFrame(paso);
    };
    const empujar = (o, f) => { o.v = clamp(o.v + f, -3, 3); if (!vivo) { vivo = true; requestAnimationFrame(paso); } };
    ps.forEach((o, i) => {
      o.el.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') empujar(o, e.movementX * .045); });
      o.el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') empujar(o, (i % 2 ? -1 : 1) * 2.2); });
    });
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      ps.forEach((o, i) => setTimeout(() => empujar(o, (i % 2 ? -1 : 1) * (1.1 + (i % 3) * .35)), 70 * i));
    }, { threshold: .3 });
    io.observe(ul);
  });

  // ---------- ARTISTAS E · Paneles ----------
  $$('[data-paneles]').forEach(pn => {
    const items = $$('[data-panel]', pn), n = items.length;
    const movil = matchMedia('(max-width: 699px)');
    let act = 0;
    const colocar = () => {
      if (!pn.getClientRects().length) return;
      const g = 10, m = movil.matches;
      const c = m ? 64 : clamp(pn.clientWidth * .085, 64, 112);
      const A = m ? 380 : pn.clientWidth - (n - 1) * (c + g);
      if (m) pn.style.setProperty('--pn-alto', `${A + (n - 1) * (c + g)}px`); else pn.style.removeProperty('--pn-alto');
      pn.style.setProperty('--pn-a', `${A}px`);
      pn.style.setProperty('--pn-c', `${c}px`);
      let x = 0;
      items.forEach((it, i) => {
        const tam = i === act ? A : c;
        it.style.setProperty('--pn-x', `${x}px`);
        it.style.setProperty('--pn-r', `${A - tam}px`);
        x += tam + g;
      });
      pn.classList.add('listo');
    };
    const elegir = (i) => {
      if (i === act && pn.classList.contains('listo')) return;
      act = i;
      items.forEach((it, j) => { it.classList.toggle('activo', j === i); $('.pn__boton', it).setAttribute('aria-expanded', String(j === i)); });
      colocar();
      bloqueo = performance.now() + 680;
    };
    items.forEach((it, i) => {
      const b = $('.pn__boton', it);
      b.addEventListener('click', () => elegir(i));
      b.addEventListener('focus', () => elegir(i));
    });
    // Con el ratón: mientras los paneles se recolocan, otro panel puede pasar por debajo del cursor quieto.
    // Se espera a que terminen y se abre el que de verdad queda bajo el cursor (nada se encadena).
    let bloqueo = 0, ultimo = null, espera = 0;
    const bajoCursor = () => {
      if (!ultimo) return;
      const el = document.elementFromPoint(ultimo[0], ultimo[1]), it = el && el.closest('[data-panel]');
      if (it && pn.contains(it)) elegir(items.indexOf(it));
    };
    pn.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      ultimo = [e.clientX, e.clientY];
      clearTimeout(espera);
      const falta = bloqueo - performance.now();
      if (falta > 0) espera = setTimeout(bajoCursor, falta + 30); else bajoCursor();
    });
    pn.addEventListener('pointerleave', () => { ultimo = null; clearTimeout(espera); });
    colocar();
    addEventListener('resize', colocar);
  });

  // ---------- ARTISTAS F · Gigante ----------
  $$('[data-gigante]').forEach(gg => {
    const riel = $('.gg__riel', gg), items = $$('.gg__item', gg);
    let total = 0, act = -1;
    // Recorrido: del primer nombre en su sitio al último centrado en la pantalla
    const medir = () => {
      riel.style.setProperty('--gg-x', '0px');
      const r = $('.gg__a', items[items.length - 1]).getBoundingClientRect();
      const borde = parseFloat(getComputedStyle(riel).paddingLeft) || 20;
      // si el nombre no cabe en la pantalla (móvil), termina con su inicio en el margen para que se lea
      total = Math.max(0, r.width > innerWidth - 2 * borde ? r.left - borde : r.left + r.width / 2 - innerWidth / 2);
    };
    enScroll(gg, (p) => {
      if (!total) medir();
      riel.style.setProperty('--gg-x', `${(-p * total).toFixed(1)}px`);
      const cx = innerWidth / 2;
      let mejor = 0, dist = Infinity;
      items.forEach((it, i) => { const r = it.getBoundingClientRect(), dd = Math.abs(r.left + r.width / 3 - cx); if (dd < dist) { dist = dd; mejor = i; } });
      if (mejor === act) return;
      act = mejor;
      items.forEach((it, i) => it.classList.toggle('activo', i === mejor));
    }, medir);
  });

  // ---------- ARTISTAS H · Red ----------
  $$('[data-red]').forEach(rd => {
    const svg = $('.rd__lineas', rd);
    const arts = $$('.rd__a', rd);
    const profes = Object.fromEntries($$('.rd__p', rd).map(p => [p.dataset.k, p]));
    let lineas = [], fijo = null;
    const dibujar = () => {
      if (!rd.getClientRects().length) return;
      const R = rd.getBoundingClientRect();
      let html = '', i = 0;
      arts.forEach((a, ia) => {
        const b = $('.rd__ab', a).getBoundingClientRect();
        a.dataset.profes.split(' ').forEach(k => {
          const p = profes[k];
          if (!p) return;
          const f = $('img, .flow__ini', p).getBoundingClientRect();
          const izq = b.left + b.width / 2 < f.left + f.width / 2;
          const x1 = (izq ? b.right + 12 : b.left - 12) - R.left, y1 = b.top + b.height / 2 - R.top;
          const x2 = (izq ? f.left - 8 : f.right + 8) - R.left, y2 = f.top + f.height / 2 - R.top;
          const mx = (x1 + x2) / 2;
          html += `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${mx.toFixed(1)} ${y1.toFixed(1)} ${mx.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" style="--i:${i++}" data-a="${ia}" data-k="${k}"/>`;
        });
      });
      svg.setAttribute('viewBox', `0 0 ${R.width.toFixed(1)} ${R.height.toFixed(1)}`);
      svg.innerHTML = html;
      lineas = $$('path', svg);
      encender(fijo);
    };
    const encender = (sel) => {
      rd.classList.toggle('foco', !!sel);
      const ks = new Set(), as = new Set();
      if (sel && sel.a != null) { as.add(sel.a); arts[sel.a].dataset.profes.split(' ').forEach(k => ks.add(k)); }
      if (sel && sel.k) { ks.add(sel.k); arts.forEach((a, i) => { if (a.dataset.profes.split(' ').includes(sel.k)) as.add(i); }); }
      arts.forEach((a, i) => a.classList.toggle('on', as.has(i)));
      Object.entries(profes).forEach(([k, p]) => p.classList.toggle('on', ks.has(k)));
      lineas.forEach(l => l.classList.toggle('on', !!sel && (sel.a != null ? +l.dataset.a === sel.a : l.dataset.k === sel.k)));
    };
    const atar = (b, sel, igual) => {
      b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') encender(sel); });
      b.addEventListener('pointerleave', () => encender(fijo));
      b.addEventListener('focus', () => encender(sel));
      b.addEventListener('blur', () => encender(fijo));
      b.addEventListener('click', () => { fijo = fijo && igual(fijo) ? null : sel; encender(fijo); });
    };
    arts.forEach((a, i) => atar($('.rd__ab', a), { a: i }, f => f.a === i));
    Object.entries(profes).forEach(([k, p]) => atar($('.rd__pb', p), { k }, f => f.k === k));
    document.addEventListener('pointerdown', e => { if (fijo && !rd.contains(e.target)) { fijo = null; encender(null); } });
    dibujar();
    addEventListener('resize', dibujar);
    if (document.fonts) document.fonts.ready.then(dibujar);
    addEventListener('load', dibujar);
    if (quieto() || !('IntersectionObserver' in window)) { rd.classList.add('visto'); return; }
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { dibujar(); rd.classList.add('visto'); io.disconnect(); } }, { threshold: .25 });
    io.observe(rd);
  });
})();
