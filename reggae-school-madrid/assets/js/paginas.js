/* Reggae School Madrid — páginas interiores (v4.4)
   Barra fija del móvil, aviso de páginas que llegan más adelante (solo en
   el prototipo) y el canal en solo de cada curso, con el riddim real. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const captura = document.documentElement.classList.contains('ss');
  const reducido = window.matchMedia('(prefers-reduced-motion: reduce)');
  // v10.8 (3-12-2026), «menos movimiento»: los carruseles ya no pasan solos; se mueven con flechas, dedo o ratón.
  const pasanSolas = false;

  /* ---------- Aviso: «esta página llega en la semana…» ---------- */
  /* ---------- Titulares que entran palabra a palabra ----------
     Cada palabra va en su máscara y sube al verse el titular (main.js le pone .visto).
     Los que llevan eco dub se quedan enteros. */
  const partir = (h) => {
    let p = 0;
    const envolver = (nodo) => [...nodo.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((t) => {
          if (!t) return;
          if (/^\s+$/.test(t)) { frag.appendChild(document.createTextNode(t)); return; }
          const a = document.createElement('span'); a.className = 'pal';
          const b = document.createElement('span'); b.className = 'pal__i'; b.style.setProperty('--p', p++); b.textContent = t;
          a.appendChild(b); frag.appendChild(a);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1 && n.tagName !== 'BR') envolver(n);
    });
    envolver(h);
    h.classList.add('t-partido');
  };
  $$('h2.t-seccion[data-revela]').forEach((h) => { if (!h.querySelector('.eco')) partir(h); });

  /* ---------- Luz de oro que recorre el borde de las llamadas principales ---------- */
  $$('.boton--luz').forEach((b) => {
    if (!b.querySelector('.boton__luz')) b.insertAdjacentHTML('beforeend', '<span class="boton__luz" aria-hidden="true"><span></span></span>');
  });

  /* ---------- Menú: Cursos y La escuela abren su desplegable ----------
     Con el ratón, al pasar; con el dedo o el teclado, al pulsar su botón (en Cursos, el nombre; en
     La escuela, la flecha: el nombre lleva a su página). Se cierra al salir, con Escape o al pulsar fuera. */
  const desplegables = $$('[data-desplegable]');
  const abrir = (item, si) => {
    const btn = $('button[aria-controls]', item);
    const sub = $('.nav__sub', item);
    item.classList.toggle('abierto', si);
    if (btn) btn.setAttribute('aria-expanded', String(si));
    if (sub) sub.inert = !si;
    if (si) {
      $$('img[data-src]', item).forEach((img) => { img.src = img.dataset.src; img.removeAttribute('data-src'); });
      desplegables.forEach((otro) => { if (otro !== item && otro.classList.contains('abierto')) abrir(otro, false); });
    }
  };
  desplegables.forEach((item) => {
    const btn = $('button[aria-controls]', item);
    abrir(item, false);
    item.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') abrir(item, true); });
    item.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') abrir(item, false); });
    if (btn) btn.addEventListener('click', () => abrir(item, !item.classList.contains('abierto')));
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) abrir(item, false); });
    item.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && item.classList.contains('abierto')) { abrir(item, false); if (btn) btn.focus(); }
    });
  });
  document.addEventListener('click', (e) => {
    desplegables.forEach((item) => { if (item.classList.contains('abierto') && !item.contains(e.target)) abrir(item, false); });
  });
  // Menú del móvil (v10.5): la flecha de «La escuela» despliega sus apartados
  $$('[data-menu-abre]').forEach((b) => b.addEventListener('click', () => {
    const sub = document.getElementById(b.getAttribute('aria-controls'));
    if (!sub) return;
    const si = sub.hidden;
    sub.hidden = !si;
    b.setAttribute('aria-expanded', String(si));
  }));

  const aviso = $('[data-aviso-pronto]');
  let tAviso = 0;
  $$('[data-pronto]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (!aviso) return;
    aviso.textContent = a.dataset.pronto;
    aviso.classList.add('visible');
    clearTimeout(tAviso);
    tAviso = setTimeout(() => aviso.classList.remove('visible'), 3200);
  }));

  /* ---------- Páginas de cursos (v10): un curso cada vez ----------
     Las fotos de la apertura y la barra fija eligen el curso; se ve su ficha y las demás se ocultan.
     La dirección lleva el curso (#guitarra…), así que los enlaces del menú y las redirecciones de las
     direcciones antiguas abren el suyo. Sin JS, todas las fichas seguidas y los enlaces son anclas. */
  const fichas = $$('[data-ficha]');
  if (fichas.length > 1) {
    const pestanas = $$('[data-ficha-tab]');
    const cab = $('[data-cab]');
    const barra = $('.cu-selector');
    const ids = fichas.map((f) => f.id);
    const mostrar = (id, desplazar) => {
      const f = fichas.find((x) => x.id === id) || fichas[0];
      // El vídeo de un curso que se oculta deja de sonar (main.js)
      fichas.forEach((x) => { x.hidden = x !== f; if (x !== f && window.RSMVideos) window.RSMVideos.apagar(x); });
      pestanas.forEach((t) => {
        const si = t.dataset.fichaTab === f.id;
        t.setAttribute('aria-selected', String(si));
        t.tabIndex = si || !t.closest('.cu-selector') ? 0 : -1;
      });
      // La barra lleva a la vista su curso (solo de lado: la barra ya está a la vista)
      const chip = barra && $(`[data-ficha-tab="${f.id}"]`, barra);
      if (chip) {
        const lista = chip.parentElement;
        lista.scrollTo({ left: chip.offsetLeft - (lista.clientWidth - chip.offsetWidth) / 2, behavior: reducido.matches ? 'auto' : 'smooth' });
      }
      if (desplazar) {
        const arriba = (cab ? cab.offsetHeight : 64) + (barra ? barra.offsetHeight : 0) - 1;
        const y = f.getBoundingClientRect().top + window.scrollY - arriba;
        window.scrollTo({ top: Math.max(0, y), behavior: reducido.matches ? 'auto' : 'smooth' });
      }
      // La dirección cambia solo cuando la persona elige (al cargar sin #, nada: si no, otro script bajaría a la ficha)
      if (desplazar && location.hash.slice(1) !== f.id) history.replaceState(null, '', `#${f.id}`);
    };
    pestanas.forEach((t) => t.addEventListener('click', (e) => { e.preventDefault(); mostrar(t.dataset.fichaTab, true); }));
    // Flechas del teclado dentro de la barra
    if (barra) barra.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const chips = $$('[data-ficha-tab]', barra);
      const k = chips.indexOf(document.activeElement);
      if (k < 0) return;
      e.preventDefault();
      const sig = chips[(k + (e.key === 'ArrowRight' ? 1 : -1) + chips.length) % chips.length];
      mostrar(sig.dataset.fichaTab, false);
      sig.focus();
    });
    const pedido = location.hash.slice(1);
    const deEntrada = ids.includes(pedido);
    mostrar(deEntrada ? pedido : ids[0], false);
    // Con #curso en la dirección, al curso (tras pintar, que el navegador ya habrá saltado a la ficha)
    if (deEntrada) requestAnimationFrame(() => mostrar(pedido, true));
    window.addEventListener('hashchange', () => { const id = location.hash.slice(1); if (ids.includes(id)) mostrar(id, true); });
  }

  /* ---------- Barra fija del móvil: aparece al dejar atrás la cabecera de la página ---------- */
  const fija = $('[data-fija-pag]');
  const apertura = $('main > section');
  if (fija && apertura && 'IntersectionObserver' in window && !captura) {
    const pie = $('.pie');
    const reserva = $('#reserva');
    let trasApertura = false, enPie = false, enReserva = false;
    const pintar = () => {
      const visible = trasApertura && !enPie && !enReserva && !document.body.classList.contains('menu-abierto');
      fija.classList.toggle('visible', visible);
      fija.setAttribute('aria-hidden', String(!visible));
      const enlace = $('a', fija);
      if (enlace) enlace.tabIndex = visible ? 0 : -1;
    };
    new IntersectionObserver(([e]) => { trasApertura = !e.isIntersecting && e.boundingClientRect.top < 0; pintar(); }).observe(apertura);
    if (pie) new IntersectionObserver(([e]) => { enPie = e.isIntersecting; pintar(); }).observe(pie);
    if (reserva) new IntersectionObserver(([e]) => { enReserva = e.isIntersecting; pintar(); }, { rootMargin: '0px 0px -15% 0px' }).observe(reserva);
  }

  /* ---------- El canal en solo: «Escucha la guitarra», «Escucha la línea de bajo»… ----------
     Usa el mismo riddim de la home (window.Riddim). Solo suena con un clic. Cada botón
     hace sonar su canal (si suena otro, cambia a este) y mueve el vúmetro de su
     sección; se para al salir esa sección de la pantalla o al ocultar la pestaña.
     El texto del botón no cambia (no encoge bajo el cursor): cambian el icono y aria-pressed. */
  const botones = $$('[data-solo]');
  const R = window.Riddim;
  if (botones.length) {
    if (!R || !R.soportado) {
      botones.forEach((b) => { b.hidden = true; });
    } else {
      const tapas = $$('[data-vu-tapa]');
      const tapaDe = (c) => tapas.filter((t) => (t.dataset.vuTapa || botones[0].dataset.solo) === c);
      let actual = null;
      const marcar = () => botones.forEach((b) => b.setAttribute('aria-pressed', String(R.sonando && b.dataset.solo === actual)));
      const limpiar = () => tapas.forEach((t) => { t.style.transform = ''; });
      botones.forEach((b) => b.addEventListener('click', () => {
        if (R.sonando && actual === b.dataset.solo) { R.parar(); return; }
        actual = b.dataset.solo;
        limpiar();
        R.tocar(actual);
        marcar();
      }));
      R.alCambiar((suena) => { marcar(); if (!suena) limpiar(); });
      if (tapas.length) {
        R.alNivel((n) => {
          if (reducido.matches || !actual) return;
          const v = Math.min(1, .05 + (n[actual] || 0) * .92);
          tapaDe(actual).forEach((t) => { t.style.transform = `scaleY(${(1 - v).toFixed(3)})`; });
        });
      }
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver((entradas) => entradas.forEach((e) => {
          const b = $('[data-solo]', e.target);
          if (!e.isIntersecting && b && R.sonando && b.dataset.solo === actual) R.parar();
        }), { threshold: 0 });
        new Set(botones.map((b) => b.closest('section')).filter(Boolean)).forEach((s) => io.observe(s));
      }
      document.addEventListener('visibilitychange', () => { if (document.hidden && R.sonando) R.parar(); });
    }
  }

  /* ---------- Formulario de contacto: validación en línea (en WordPress lo recibe el plugin) ---------- */
  const fc = $('[data-form-contacto]');
  if (fc) {
    const ok = $('[data-form-contacto-ok]', fc);
    const reglas = {
      nombre: (el) => el.value.trim() !== '',
      email: (el) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()),
      instrumento: (el) => el.value !== '',
      rgpd: (el) => el.checked,
    };
    const revisar = (nombre) => {
      const el = fc.elements[nombre];
      const bien = reglas[nombre](el);
      el.setAttribute('aria-invalid', String(!bien));
      const err = $(`[data-error-c="${nombre}"]`, fc);
      if (err) err.hidden = bien;
      return bien;
    };
    Object.keys(reglas).forEach((n) => fc.elements[n].addEventListener('change', () => revisar(n)));
    fc.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fallos = Object.keys(reglas).filter((n) => !revisar(n));
      if (fallos.length) { fc.elements[fallos[0]].focus(); return; }
      const boton = fc.querySelector('[type="submit"]');
      const fallo = $('[data-form-fallo]', fc);
      boton.disabled = true;
      if (fc.dataset.envio) {
        try {
          const r = await fetch(fc.dataset.envio, { method: 'POST', body: new FormData(fc), credentials: 'same-origin' });
          const j = await r.json();
          if (!j.success) throw new Error('rechazado');
          if (fallo) fallo.hidden = true;
        } catch (err) {
          boton.disabled = false;
          if (fallo) { fallo.hidden = false; fallo.focus(); }
          return;
        }
      }
      if (ok) { ok.hidden = false; }
    });
  }

  /* ---------- Equipo docente: un profesor cada vez; pasa solo hasta que eliges uno ----------
     Cuatro compases (12,8 s). Se para con el ratón encima, con el foco dentro, fuera de
     pantalla y con movimiento reducido. Flechas, Inicio y Fin como en cualquier pestaña. */
  $$('[data-pestas]').forEach((lista) => {
    const tabs = $$('[role="tab"]', lista);
    const paneles = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
    let fijo = false, encima = false, visible = false;
    const elegir = (i, foco = false) => {
      tabs.forEach((t, j) => {
        const si = j === i;
        t.setAttribute('aria-selected', String(si));
        t.tabIndex = si ? 0 : -1;
        // v10.9: si el panel que se oculta tiene un vídeo sonando, se para
        if (paneles[j] && !si && !paneles[j].hidden && window.RSMVideos) window.RSMVideos.apagar(paneles[j]);
        if (paneles[j]) paneles[j].hidden = !si;
      });
      if (foco) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => {
        fijo = true; elegir(i);
        // En el móvil el panel queda debajo de los nombres: si no se ve, se trae
        const pan = paneles[i];
        if (pan && window.matchMedia('(max-width: 959px)').matches && pan.getBoundingClientRect().top > window.innerHeight * .6) pan.scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth', block: 'start' });
      });
      t.addEventListener('keydown', (e) => {
        const n = tabs.length;
        const k = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1 + n, ArrowUp: i - 1 + n, Home: 0, End: n - 1 }[e.key];
        if (k === undefined) return;
        e.preventDefault(); fijo = true; elegir(k % n, true);
      });
    });
    elegir(0);
    const zona = lista.closest('section');
    zona.addEventListener('pointerenter', () => { encima = true; });
    zona.addEventListener('pointerleave', () => { encima = false; });
    zona.addEventListener('focusin', () => { encima = true; });
    zona.addEventListener('focusout', () => { encima = false; });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .3 }).observe(zona);
    setInterval(() => {
      if (!pasanSolas) return;
      if (fijo || encima || !visible || captura || reducido.matches || document.hidden) return;
      const i = tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true');
      elegir((i + 1) % tabs.length);
    }, 12800);
  });

  /* ---------- v12 · La escuela: cada retrato abre su ficha en grande ----------
     Juan (10-12-2026): al pulsar, «la info grande (no abajo en otra sección)». La ficha de siempre (galería, cargo,
     cursos y bio literal) se abre en una ventana encima, con flechas para pasar de profe (también ← →). Esc, la X o
     pulsar fuera cierran y el foco vuelve al retrato. Los enlaces a #<profe> (la banda del hero) y entrar con ese
     ancla también la abren. Un vídeo que suena se para al cambiar de profe o al cerrar. Sin <dialog>, la ficha se ve
     debajo, como en la v11. */
  $$('[data-equipo-rt]').forEach((rt) => {
    const bs = $$('button.rt__carta', rt);
    const fichas = bs.map((b) => document.getElementById(b.getAttribute('aria-controls')));
    const caja = $('[data-ficha-d]');
    const nombre = (i) => (document.getElementById(bs[i].getAttribute('aria-labelledby')) || {}).textContent || '';
    const apagar = (el) => { if (el && window.RSMVideos) window.RSMVideos.apagar(el); };
    if (!caja || typeof caja.showModal !== 'function') {
      const elegir = (i) => fichas.forEach((f, j) => { if (f) { if (j !== i) apagar(f); f.hidden = j !== i; } });
      bs.forEach((b, i) => b.addEventListener('click', () => { elegir(i); fichas[i]?.scrollIntoView({ block: 'start' }); }));
      return;
    }
    const titulo = $('#ficha-profe-t', caja), cuerpo = $('[data-ficha-caja]', caja), cerrarB = $('[data-ficha-cerrar]', caja);
    let actual = 0;
    const poner = (i) => {
      actual = ((i % bs.length) + bs.length) % bs.length;
      fichas.forEach((f, j) => { if (!f) return; if (j !== actual && !f.hidden) apagar(f); f.hidden = j !== actual; });
      if (titulo) titulo.textContent = nombre(actual);
      if (cuerpo) cuerpo.scrollTop = 0;
    };
    const abrir = (i) => {
      poner(i);
      if (!caja.open) caja.showModal();
      document.documentElement.classList.add('con-luz');
      cerrarB.focus({ preventScroll: true });
    };
    const cerrar = () => { if (caja.open) caja.close(); };
    caja.addEventListener('close', () => {
      apagar(caja);
      document.documentElement.classList.remove('con-luz');
      bs[actual].focus({ preventScroll: true });
    });
    bs.forEach((b, i) => b.addEventListener('click', () => abrir(i)));
    $$('[data-ficha-paso]', caja).forEach((b) => b.addEventListener('click', () => poner(actual + Number(b.dataset.fichaPaso))));
    cerrarB.addEventListener('click', cerrar);
    caja.addEventListener('click', (e) => { if (e.target === caja) cerrar(); });
    caja.addEventListener('keydown', (e) => {
      if (e.target.closest('[data-gal-pista], input, textarea')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); poner(actual + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); poner(actual - 1); }
    });
    // La banda del hero y cualquier enlace a #<profe> abren su ficha
    const ids = fichas.map((f) => f && f.id);
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      const i = a ? ids.indexOf(a.getAttribute('href').slice(1)) : -1;
      if (i < 0) return;
      e.preventDefault();
      abrir(i);
    });
    const deEntrada = ids.indexOf(decodeURIComponent(location.hash.slice(1)));
    if (deEntrada >= 0) abrir(deEntrada);
  });

  /* ---------- Tiras de fotos (data-carril): avanzan solas cada dos compases ----------
     v10.4: las tiras del estudio llevan debajo dos flechas centradas, como las opiniones. Tras usarlas, la
     tira espera 12 s antes de volver a pasar sola. */
  const FLECHA = (d) => `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $$('[data-carril]').forEach((carril) => {
    if (document.body.classList.contains('inicio') && carril.closest('.profes')) return; // la home ya lo hace en secciones.js
    const pista = $('.carril__pista', carril);
    if (!pista) return;
    let parado = false, visible = false, t = 0, ultimoToque = -1e9;
    const parar = () => { parado = true; clearTimeout(t); };
    const seguir = () => { clearTimeout(t); t = setTimeout(() => { parado = false; }, 2400); };
    ['pointerenter', 'focusin', 'pointerdown', 'wheel'].forEach((ev) => carril.addEventListener(ev, parar, { passive: true }));
    ['pointerleave', 'focusout', 'pointerup'].forEach((ev) => carril.addEventListener(ev, seguir, { passive: true }));
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: .4 }).observe(carril);
    if (carril.classList.contains('tira')) {
      const mando = document.createElement('div');
      mando.className = 'envoltura voces__mando tira__mando';
      mando.innerHTML = '<div class="voces__flechas">'
        + `<button class="voces__flecha" type="button" data-tira-paso="-1" aria-label="Foto anterior">${FLECHA('M14.5 5.5L8 12l6.5 6.5')}</button>`
        + `<button class="voces__flecha" type="button" data-tira-paso="1" aria-label="Foto siguiente">${FLECHA('M9.5 5.5L16 12l-6.5 6.5')}</button></div>`;
      carril.after(mando);
      const mover = (d) => {
        const max = carril.scrollWidth - carril.clientWidth;
        if (max <= 4) return;
        const como = reducido.matches ? 'auto' : 'smooth';
        const ahora = carril.scrollLeft;
        if (d > 0 && ahora >= max - 4) { carril.scrollTo({ left: 0, behavior: como }); return; }
        if (d < 0 && ahora <= 4) { carril.scrollTo({ left: max, behavior: como }); return; }
        const base = carril.getBoundingClientRect().left + (parseFloat(getComputedStyle(carril).paddingLeft) || 0);
        const xs = [...pista.children].map((li) => ahora + li.getBoundingClientRect().left - base);
        const x = d > 0 ? xs.find((v) => v > ahora + 4) : xs.reverse().find((v) => v < ahora - 4);
        carril.scrollTo({ left: Math.max(0, Math.min(x ?? (d > 0 ? max : 0), max)), behavior: como });
      };
      mando.addEventListener('click', (e) => {
        const b = e.target.closest('[data-tira-paso]');
        if (!b) return;
        ultimoToque = performance.now();
        mover(Number(b.dataset.tiraPaso));
      });
    }
    setInterval(() => {
      if (!pasanSolas) return;
      if (parado || !visible || captura || reducido.matches || document.hidden) return;
      if (performance.now() - ultimoToque < 12000) return;
      const max = carril.scrollWidth - carril.clientWidth;
      if (max <= 4) return;
      const paso = pista.firstElementChild.offsetWidth + (parseFloat(getComputedStyle(pista).columnGap) || 0);
      if (carril.scrollLeft >= max - 4) carril.scrollTo({ left: 0, behavior: 'smooth' });
      else carril.scrollBy({ left: paso, behavior: 'smooth' });
    }, 6400);
  });

  /* ---------- Talleres y eventos (v10.6): en la cartelera, la foto de cada fila sigue al cursor ----------
     Solo con ratón y sin movimiento reducido. Se mueve con transform (rAF, con un poco de inercia y de giro);
     se enciende al pasar por una fila y se apaga al salir de la lista. Si el cursor va por la derecha, la foto
     sale a su izquierda, para no tapar la llamada. */
  const cartel = $('[data-cartel]');
  const flota = $('[data-cartel-flota]');
  if (cartel && flota && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducido.matches && !captura) {
    const caja = cartel.parentElement;
    const foto = $('img', flota);
    $$('[data-foto]', cartel).forEach((a) => { const i = new Image(); i.src = a.dataset.foto; });
    let x = 0, y = 0, tx = 0, ty = 0, giro = 0, raf = 0, encendida = false;
    const pintar = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      giro += (Math.max(-9, Math.min(9, (tx - x) * 0.05)) - giro) * 0.2;
      flota.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${giro.toFixed(2)}deg)`;
      raf = (encendida || Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) ? requestAnimationFrame(pintar) : 0;
    };
    caja.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const fila = e.target.closest('[data-foto]');
      if (!fila || !cartel.contains(fila)) { encendida = false; flota.classList.remove('ver'); return; }
      const r = caja.getBoundingClientRect();
      const cx = e.clientX - r.left, cy = e.clientY - r.top;
      tx = cx > r.width * 0.55 ? cx - flota.offsetWidth - 36 : cx + 36;
      ty = cy - flota.offsetHeight / 2;
      if (!encendida) { x = tx; y = ty; }
      if (foto.getAttribute('src') !== fila.dataset.foto) foto.src = fila.dataset.foto;
      encendida = true;
      flota.classList.add('ver');
      if (!raf) raf = requestAnimationFrame(pintar);
    });
    caja.addEventListener('pointerleave', () => { encendida = false; flota.classList.remove('ver'); });
  }

  /* ---------- La escuela (v10.6): al pulsar un retrato de la banda, se abre su trayectoria ---------- */
  $$('[data-liston]').forEach((a) => a.addEventListener('click', (e) => {
    const tab = document.getElementById(`tab-${a.dataset.liston}`);
    const zona = document.getElementById('equipo-docente');
    if (!tab || !zona) return;
    e.preventDefault();
    tab.click();
    zona.scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth', block: 'start' });
  }));

  /* ---------- La escuela (v10.6): el visor de las instalaciones ----------
     La foto en grande con el título encima; las miniaturas eligen y las flechas pasan (en la última, vuelve a la
     primera). Pasa sola cada 6,4 s mientras se ve; tras tocarla, espera 12 s. Con el dedo, se desliza de lado. */
  $$('[data-visor]').forEach((v) => {
    const fotos = $$('[data-visor-foto]', v);
    const minis = $$('[data-visor-ir]', v);
    const cuenta = $('[data-visor-n]', v);
    const n = fotos.length;
    if (n < 2) return;
    let i = 0, toque = -1e9, visible = false;
    const irA = (k) => {
      i = ((k % n) + n) % n;
      fotos.forEach((f, j) => { f.classList.toggle('activa', j === i); if (j === i) f.removeAttribute('aria-hidden'); else f.setAttribute('aria-hidden', 'true'); });
      minis.forEach((m, j) => { if (j === i) m.setAttribute('aria-current', 'true'); else m.removeAttribute('aria-current'); });
      if (cuenta) cuenta.textContent = String(i + 1);
      const sig = $('img', fotos[(i + 1) % n]);
      if (sig && sig.loading === 'lazy') sig.loading = 'eager';
    };
    const tocar = (k) => { toque = performance.now(); irA(k); };
    minis.forEach((m) => m.addEventListener('click', () => tocar(Number(m.dataset.visorIr))));
    $$('[data-visor-paso]', v).forEach((b) => b.addEventListener('click', () => tocar(i + Number(b.dataset.visorPaso))));
    const escena = $('.visor__escena', v);
    let x0 = null;
    escena.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') x0 = e.clientX; }, { passive: true });
    escena.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0; x0 = null;
      if (Math.abs(dx) > 40) tocar(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(v);
    setInterval(() => {
      if (!pasanSolas) return;
      if (!visible || captura || reducido.matches || document.hidden || performance.now() - toque < 12000) return;
      irA(i + 1);
    }, 6400);
  });

  /* ---------- Cursos (v10.8): la galería de cada curso, por profe ----------
     Un carrusel por profe (vídeo y fotos, una cada vez): flechas encima, puntos abajo, con el dedo o arrastrando con
     el ratón. Las tarjetas de los profes (al lado) cambian de carrusel. Lo que suena se para al cambiar de foto o de profe. */
  $$('[data-gal]').forEach((g) => {
    const sets = $$('[data-gal-set]', g);
    // v10.9: los que eligen el carrusel son las tarjetas de los profes, en la columna de al lado
    const profes = $$('[data-gal-profe]', g.closest('.cu-ficha__cuerpo, [data-gal-caja]') || g);
    const puntos = $('[data-gal-puntos]', g);
    const flechas = $$('[data-gal-paso]', g);
    if (!sets.length) return;
    let actual = 0;
    const pista = (s = sets[actual]) => $('[data-gal-pista]', s);
    const cuantas = () => $$('[data-gal-diapo]', sets[actual]).length;
    const indice = (p = pista()) => Math.round(p.scrollLeft / Math.max(1, p.clientWidth));
    const apagar = (s) => { if (window.RSMVideos) window.RSMVideos.apagar(s); };
    const pintar = () => {
      const n = cuantas(), i = indice();
      puntos.innerHTML = Array.from({ length: n }, (_, k) => `<i${k === i ? ' class="on"' : ''}></i>`).join('');
      puntos.hidden = n < 2;
      flechas.forEach((b) => { b.hidden = n < 2; });
    };
    const ir = (k) => {
      const p = pista(), n = cuantas();
      p.scrollTo({ left: (((k % n) + n) % n) * p.clientWidth, behavior: reducido.matches ? 'auto' : 'smooth' });
    };
    flechas.forEach((b) => b.addEventListener('click', () => ir(indice() + Number(b.dataset.galPaso))));
    sets.forEach((s) => {
      const p = pista(s);
      let t = 0, ultima = 0;
      p.addEventListener('scroll', () => {
        clearTimeout(t);
        t = setTimeout(() => { const i = indice(p); if (i !== ultima) { apagar(s); ultima = i; } if (s === sets[actual]) pintar(); }, 120);
      }, { passive: true });
      // Arrastre con el ratón (con el dedo y el trackpad ya es nativo)
      let a = null;
      p.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('button, a, iframe')) return;
        a = { x: e.clientX, s: p.scrollLeft, id: e.pointerId };
        p.classList.add('arrastrando');
      });
      window.addEventListener('pointermove', (e) => { if (a && e.pointerId === a.id) p.scrollLeft = a.s - (e.clientX - a.x); });
      window.addEventListener('pointerup', (e) => {
        if (!a) return;
        const dx = e.clientX - a.x, desde = Math.round(a.s / Math.max(1, p.clientWidth));
        a = null;
        p.classList.remove('arrastrando');
        ir(desde + (dx < -40 ? 1 : dx > 40 ? -1 : 0));
      });
    });
    profes.forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.galProfe);
      // En el móvil la galería queda encima, fuera de la vista: se trae para que se vea el cambio
      const r = g.getBoundingClientRect();
      if (r.top < 60 || r.bottom > window.innerHeight) g.scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth', block: 'center' });
      if (k === actual || !sets[k]) return;
      apagar(sets[actual]);
      sets[actual].hidden = true;
      actual = k;
      sets[k].hidden = false;
      profes.forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.galProfe) === k)));
      pista().scrollLeft = 0;
      pintar();
    }));
    pintar();
  });

  /* ---------- La escuela (v10.9): el mosaico del estudio y su visor ----------
     Al pulsar una foto se abre en grande (dialog): flechas, teclado (← → y Esc), deslizar con el dedo o arrastrar
     con el ratón; el pie es el texto de la foto. Al cerrar, el foco vuelve a la foto. */
  $$('[data-luces]').forEach((mosaico) => {
    const enlaces = $$('[data-luz]', mosaico);
    const caja = mosaico.parentElement.parentElement.querySelector('[data-luz-caja]');
    if (!enlaces.length || !caja || typeof caja.showModal !== 'function') return;
    const img = $('[data-luz-img]', caja), pie = $('[data-luz-pie]', caja), num = $('[data-luz-n]', caja);
    const fotos = enlaces.map((a) => { const i = $('img', a); return { src: a.getAttribute('href'), alt: i.getAttribute('alt'), w: i.getAttribute('width'), h: i.getAttribute('height') }; });
    let actual = 0, desde = null, t = 0;
    const pintar = (k, animar) => {
      actual = ((k % fotos.length) + fotos.length) % fotos.length;
      const f = fotos[actual];
      const poner = () => { img.src = f.src; img.alt = f.alt; img.width = f.w; img.height = f.h; pie.textContent = f.alt; num.textContent = `${actual + 1} / ${fotos.length}`; img.classList.remove('cambia'); };
      clearTimeout(t);
      if (animar && !reducido.matches) { img.classList.add('cambia'); t = setTimeout(poner, 200); } else poner();
    };
    const abrir = (k) => { pintar(k, false); caja.showModal(); document.documentElement.classList.add('con-luz'); $('[data-luz-cerrar]', caja).focus(); };
    const cerrar = () => { caja.close(); };
    caja.addEventListener('close', () => { document.documentElement.classList.remove('con-luz'); if (enlaces[actual]) enlaces[actual].focus({ preventScroll: true }); });
    enlaces.forEach((a, k) => a.addEventListener('click', (e) => { e.preventDefault(); abrir(k); }));
    $$('[data-luz-paso]', caja).forEach((b) => b.addEventListener('click', () => pintar(actual + Number(b.dataset.luzPaso), true)));
    $('[data-luz-cerrar]', caja).addEventListener('click', cerrar);
    // Pulsar fuera de la foto también cierra
    caja.addEventListener('click', (e) => { if (e.target === caja) cerrar(); });
    caja.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); pintar(actual + 1, true); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pintar(actual - 1, true); }
      if (e.key === 'Escape') { e.preventDefault(); cerrar(); }
    });
    // Deslizar con el dedo o arrastrar con el ratón sobre la foto
    const marco = $('.luz__marco', caja);
    marco.addEventListener('pointerdown', (e) => { desde = { x: e.clientX, y: e.clientY }; });
    marco.addEventListener('pointerup', (e) => {
      if (!desde) return;
      const dx = e.clientX - desde.x, dy = e.clientY - desde.y;
      desde = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) pintar(actual + (dx < 0 ? 1 : -1), true);
    });
    marco.addEventListener('pointercancel', () => { desde = null; });
    img.addEventListener('dragstart', (e) => e.preventDefault());
  });

  // Al aparecer (filtro o página nueva), las tarjetas entran escalonadas
  const entrar = (els) => {
    if (captura || reducido.matches) return;
    els.forEach((el, k) => { el.classList.remove('entra'); void el.offsetWidth; el.style.setProperty('--k', k); el.classList.add('entra'); });
  };

  /* ---------- Tienda (v10.5): las categorías filtran la rejilla ----------
     «Todo» enseña los ocho productos; cada categoría, solo los suyos (la fila incompleta queda centrada).
     Si se llega con un ancla (#vinilos-y-musica…), se abre esa categoría. */
  const filtros = $('[data-filtros]');
  const rejilla = $('[data-rejilla]');
  if (filtros && rejilla) {
    const prods = $$('[data-cat]', rejilla);
    const btns = $$('[data-filtro]', filtros);
    const elegirCat = (cat, animar) => {
      btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filtro === cat)));
      prods.forEach((p) => { p.hidden = !(cat === 'todo' || p.dataset.cat === cat); });
      if (animar) entrar(prods.filter((p) => !p.hidden));
    };
    btns.forEach((b) => b.addEventListener('click', () => elegirCat(b.dataset.filtro, true)));
    const anclas = { '#merchandising': 'merchandising', '#vinilos-y-musica': 'vinilos', '#material-didactico': 'didactico', '#tarjetas-regalo': 'regalo' };
    if (anclas[location.hash]) elegirCat(anclas[location.hash], false);
    window.addEventListener('hashchange', () => { if (anclas[location.hash]) elegirCat(anclas[location.hash], true); });
  }

  /* ---------- Noticias (v10.5): las anteriores, de tres en tres, con paginación ----------
     Flechas a los lados (las de las opiniones) y el número de cada página en medio. */
  $$('[data-paginar]').forEach((lista) => {
    const por = Number(lista.dataset.paginar) || 3;
    const items = [...lista.children];
    const total = Math.ceil(items.length / por);
    if (total < 2) return;
    const flecha = (d, nombre, trazo) => `<button class="voces__flecha paginas__flecha" type="button" data-pag-paso="${d}" aria-label="${nombre}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${trazo}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
    const nav = document.createElement('nav');
    nav.className = 'paginas';
    nav.setAttribute('aria-label', 'Páginas de noticias');
    nav.innerHTML = flecha(-1, 'Noticias más recientes', 'M14.5 5.5L8 12l6.5 6.5')
      + `<ol class="paginas__n">${items.slice(0, total).map((_, k) => `<li><button class="paginas__b" type="button" data-pag="${k}" aria-label="Página ${k + 1}">${k + 1}</button></li>`).join('')}</ol>`
      + flecha(1, 'Noticias anteriores', 'M9.5 5.5L16 12l-6.5 6.5');
    lista.after(nav);
    let actual = 0;
    const irA = (k, animar) => {
      actual = Math.max(0, Math.min(total - 1, k));
      items.forEach((it, j) => { it.hidden = Math.floor(j / por) !== actual; });
      $$('.paginas__b', nav).forEach((b, j) => { if (j === actual) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
      $$('[data-pag-paso]', nav).forEach((b) => { b.disabled = Number(b.dataset.pagPaso) < 0 ? actual === 0 : actual === total - 1; });
      if (animar) entrar(items.filter((it) => !it.hidden));
    };
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      irA(b.dataset.pag !== undefined ? Number(b.dataset.pag) : actual + Number(b.dataset.pagPaso), true);
    });
    irA(0, false);
  });

  /* ---------- Contacto: llega con el curso elegido (?instrumento=Armonía online) ---------- */
  const sel = $('#c-inst');
  const qi = new URLSearchParams(location.search).get('instrumento');
  if (sel && qi) { const o = [...sel.options].find((x) => x.text === qi); if (o) sel.value = o.value; }

  /* ---------- Aviso de cookies: aceptar y rechazar al mismo nivel; se puede cambiar después ----------
     La elección se guarda en el navegador. En WordPress, Google Analytics solo se carga si es «aceptadas». */
  const avisoC = $('[data-cookies]');
  if (avisoC) {
    const CLAVE = 'rsm-cookies';
    const leer = () => { try { return localStorage.getItem(CLAVE); } catch { return null; } };
    const estado = $$('[data-cookies-estado]');
    const pintarEstado = () => estado.forEach((e) => { e.textContent = { aceptadas: 'analíticas aceptadas', rechazadas: 'analíticas rechazadas' }[leer()] || 'sin elegir'; });
    const abrir = (si) => { avisoC.hidden = !si; document.body.classList.toggle('cookies-abierto', si); };
    /* Google Analytics 4: solo con el código puesto en «Datos de la escuela» y las analíticas aceptadas */
    const GA = (window.RSM && /^G-[A-Z0-9]+$/.test(window.RSM.ga4 || '')) ? window.RSM.ga4 : '';
    let gaCargado = false;
    const cargarGA = () => {
      if (!GA || captura) return;
      window['ga-disable-' + GA] = false;
      if (gaCargado) return;
      gaCargado = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', GA);
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
      document.head.appendChild(s);
    };
    const guardar = (v) => {
      try { localStorage.setItem(CLAVE, v); } catch { /* sin almacenamiento: no se recuerda */ }
      if (v === 'aceptadas') cargarGA(); else if (GA) window['ga-disable-' + GA] = true;
      abrir(false); pintarEstado();
    };
    if (leer() === 'aceptadas') cargarGA();
    $('[data-cookies-aceptar]', avisoC).addEventListener('click', () => guardar('aceptadas'));
    $('[data-cookies-rechazar]', avisoC).addEventListener('click', () => guardar('rechazadas'));
    $$('[data-cookies-abrir]').forEach((b) => b.addEventListener('click', () => { abrir(true); $('[data-cookies-aceptar]', avisoC).focus(); }));
    pintarEstado();
    if (!leer() && !captura) abrir(true);
  }

  /* ---------- LED de las listas: se encienden al entrar (la clase la pone main.js) ---------- */
  if (captura || reducido.matches) $$('.leds').forEach((l) => l.classList.add('visto'));
})();
