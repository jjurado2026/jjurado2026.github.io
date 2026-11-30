/* Anesco Clima & Renovables — home (v3). Todo menos el atlas (atlas.js). JavaScript puro. */
(function () {
  'use strict';
  window.ANESCO = true;
  var d = document, html = d.documentElement;
  var quieto = html.classList.contains('quieto');
  var tactil = window.matchMedia && matchMedia('(hover: none)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var IO = 'IntersectionObserver' in window;

  /* ---------- Botón «Brote» ---------- */
  $$('.zonas__lista a').forEach(function (a, i) { a.classList.add('boton'); a.setAttribute('data-boton', ''); a.parentNode.style.setProperty('--i', i); });
  $$('[data-boton]').forEach(function (b) {
    var cara = d.createElement('span');
    cara.className = 'boton__cara';
    while (b.firstChild) cara.appendChild(b.firstChild);
    b.appendChild(cara);
    var inv = cara.cloneNode(true);
    inv.className = 'boton__cara boton__cara--inv';
    inv.setAttribute('aria-hidden', 'true');
    b.appendChild(inv);
    var punto = function (e) {
      var r = b.getBoundingClientRect();
      b.style.setProperty('--x', (e.clientX - r.left) + 'px');
      b.style.setProperty('--y', (e.clientY - r.top) + 'px');
      b.style.setProperty('--d', Math.ceil(Math.hypot(r.width, r.height) * 2.1) + 'px');
    };
    b.addEventListener('pointerenter', punto);
    b.addEventListener('pointerleave', punto);
    b.addEventListener('pointerdown', punto);
  });

  /* ---------- Titulares que se revelan desde el eje ---------- */
  function partir(el, lineal) {
    var palabras = [];
    (function recorre(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (h) {
        if (h.nodeType === 3) {
          var frag = d.createDocumentFragment();
          h.textContent.split(/(\s+)/).forEach(function (t) {
            if (!t) return;
            if (/^\s+$/.test(t)) { frag.appendChild(d.createTextNode(t)); return; }
            var s = d.createElement('span'); s.className = 'p'; s.textContent = t;
            palabras.push(s); frag.appendChild(s);
          });
          n.replaceChild(frag, h);
        } else if (h.nodeType === 1) recorre(h);
      });
    })(el);
    var c = (palabras.length - 1) / 2;
    palabras.forEach(function (s, i) { s.style.setProperty('--d', lineal ? i : Math.round(Math.abs(i - c) * 10) / 10); });
  }
  $$('[data-eje]').forEach(function (t) { partir(t, t.classList.contains('titulo--izq')); });

  /* ---------- Revelados que se repiten ---------- */
  var revelables = $$('[data-revela], [data-eje], [data-giros], [data-arco]');
  if (quieto || !IO) revelables.forEach(function (el) { el.classList.add('visto'); });
  else {
    var enciende = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && !e.target.classList.contains('visto')) { e.target.classList.add('visto'); e.target.dispatchEvent(new CustomEvent('visto')); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.06 });
    var rearma = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting && e.target.classList.contains('visto')) { e.target.classList.remove('visto'); e.target.dispatchEvent(new CustomEvent('fuera')); } });
    }, { threshold: 0 });
    revelables.forEach(function (el) { enciende.observe(el); rearma.observe(el); });
  }
  // ¿Está a la vista? (para lo que pasa solo)
  function aLaVista(el, cb) {
    if (!IO) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: 0.25 }).observe(el);
  }

  /* ---------- En táctil, lo del cursor se dispara al cruzar el centro de la pantalla ---------- */
  if (tactil && !quieto && IO) {
    var centro = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('toque', e.isIntersecting); });
    }, { rootMargin: '-40% 0px -40% 0px' });
    $$('.bloque--dato, .giro').forEach(function (el) { centro.observe(el); });
  }

  /* ---------- Cabecera ---------- */
  var cab = $('[data-cab]');
  var alBajar = function () { cab.classList.toggle('baja', window.scrollY > 30); };
  alBajar();
  window.addEventListener('scroll', alBajar, { passive: true });

  var grupos = $$('[data-grupo]');
  function cerrarGrupos(excepto) {
    grupos.forEach(function (g) {
      if (g === excepto) return;
      $('.menu__flecha', g).setAttribute('aria-expanded', 'false'); $('.dd', g).classList.remove('abierto');
    });
  }
  function abrirGrupo(g) { cerrarGrupos(g); $('.menu__flecha', g).setAttribute('aria-expanded', 'true'); $('.dd', g).classList.add('abierto'); }
  grupos.forEach(function (g) {
    var b = $('.menu__flecha', g), t;
    b.addEventListener('click', function () { if (b.getAttribute('aria-expanded') === 'true') cerrarGrupos(); else abrirGrupo(g); });
    if (!tactil) {
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(t); abrirGrupo(g); } });
      g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { t = setTimeout(function () { cerrarGrupos(); }, 220); } });
    }
    g.addEventListener('focusout', function (e) { if (!g.contains(e.relatedTarget)) { b.setAttribute('aria-expanded', 'false'); $('.dd', g).classList.remove('abierto'); } });
  });
  d.addEventListener('click', function (e) { if (!e.target.closest('[data-grupo]')) cerrarGrupos(); });

  var abrir = $('[data-abrir]'), movil = $('[data-movil]');
  function cerrarMovil() {
    movil.hidden = true; abrir.setAttribute('aria-expanded', 'false'); abrir.setAttribute('aria-label', 'Abrir el menú');
    $('use', abrir).setAttribute('href', '#i-menu'); html.style.overflow = ''; cab.classList.remove('solida');
  }
  abrir.addEventListener('click', function () {
    if (movil.hidden) {
      cab.classList.add('solida');
      movil.style.top = Math.round(cab.getBoundingClientRect().bottom) + 'px';
      movil.hidden = false; abrir.setAttribute('aria-expanded', 'true'); abrir.setAttribute('aria-label', 'Cerrar el menú');
      $('use', abrir).setAttribute('href', '#i-cerrar'); html.style.overflow = 'hidden';
    } else cerrarMovil();
  });
  $$('a', movil).forEach(function (a) { a.addEventListener('click', cerrarMovil); });
  window.addEventListener('resize', function () { if (window.innerWidth >= 1100 && !movil.hidden) cerrarMovil(); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var abierto = grupos.filter(function (g) { return $('.menu__flecha', g).getAttribute('aria-expanded') === 'true'; })[0];
    cerrarGrupos();
    if (abierto) $('.menu__flecha', abierto).focus();
    if (!movil.hidden) { cerrarMovil(); abrir.focus(); }
  });

  /* ---------- «Leer más» ---------- */
  $$('[data-recorte]').forEach(function (r) {
    var b = $('[data-recorte-boton]', r), txt = $('.recorte__txt', r);
    b.addEventListener('click', function () {
      var ab = r.classList.toggle('abierto');
      b.setAttribute('aria-expanded', ab ? 'true' : 'false');
      $('span', b).textContent = ab ? 'Leer menos' : 'Leer más';
    });
    var comprobar = function () { b.hidden = !r.classList.contains('abierto') && txt.scrollHeight <= txt.clientHeight + 2; };
    comprobar(); window.addEventListener('resize', comprobar);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(comprobar);
  });

  /* ---------- Ventajas de la aerotermia: tarjetas que giran (igual que en la v2) ---------- */
  var giros = $('[data-giros]');
  if (giros) {
    $$('[data-giro]', giros).forEach(function (g) {
      g.addEventListener('click', function (e) {
        if (tactil || e.detail === 0) g.setAttribute('aria-pressed', g.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    var demo = [];
    giros.addEventListener('visto', function () {
      if (quieto || tactil) return;
      $$('.giro', giros).forEach(function (g, i) {
        demo.push(setTimeout(function () { if (!g.matches(':hover')) g.classList.add('auto'); }, 900 + i * 420));
        demo.push(setTimeout(function () { g.classList.remove('auto'); }, 2700 + i * 420));
      });
    });
    giros.addEventListener('fuera', function () { demo.forEach(clearTimeout); demo = []; $$('.giro', giros).forEach(function (g) { g.classList.remove('auto'); }); });
  }

  /* ---------- Círculo que se abre (vídeo siguiente, desde un punto) ---------- */
  function abrirCirculo(caja, entra, sale, origen, listo) {
    if (quieto) { sale.classList.remove('es-activa'); entra.classList.add('es-activa'); if (listo) listo(); return; }
    var cr = caja.getBoundingClientRect(), o = origen.getBoundingClientRect();
    var cx = o.left - cr.left + o.width / 2, cy = o.top - cr.top + o.height / 2;
    var max = Math.hypot(Math.max(cx, cr.width - cx), Math.max(cy, cr.height - cy)) + 4, t0 = null, D = 1300;
    entra.style.clipPath = 'circle(0px at ' + cx + 'px ' + cy + 'px)';
    entra.classList.add('entra');
    requestAnimationFrame(function paso(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      entra.style.clipPath = 'circle(' + (max * e).toFixed(1) + 'px at ' + cx.toFixed(1) + 'px ' + cy.toFixed(1) + 'px)';
      if (k < 1) requestAnimationFrame(paso);
      else { sale.classList.remove('es-activa'); entra.classList.add('es-activa'); entra.classList.remove('entra'); entra.style.clipPath = ''; if (listo) listo(); }
    });
  }

  /* ---------- Instalador y mantenimiento: modo calor / modo frío ---------- */
  var modo = $('[data-modo]');
  if (modo) {
    var capas = $$('[data-capa]', modo), tabs = $$('[data-modo-tab]', modo), paneles = $$('[data-modo-panel]', modo);
    var vids = capas.map(function (c) { return $('video', c); });
    var mActivo = 0, mReloj = null, mVisible = false, mEncima = false, mAbriendo = false, TM = 9000;
    modo.style.setProperty('--turno', TM + 'ms');
    $$('.fichas', modo).forEach(function (f) { $$('li', f).forEach(function (li, i) { li.style.setProperty('--i', i); }); });
    var poner = function (i, enfocar) {
      if (i === mActivo || mAbriendo) return;
      var antes = mActivo; mActivo = i; mAbriendo = true;
      modo.setAttribute('data-activo', i);
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.setAttribute('tabindex', k === i ? '0' : '-1'); });
      paneles.forEach(function (p, k) { p.classList.toggle('es-activo', k === i); if (k === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      if (enfocar) tabs[i].focus();
      var v = vids[i]; if (mVisible && !quieto) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      abrirCirculo(modo, capas[i], capas[antes], tabs[i], function () { mAbriendo = false; vids[antes].pause(); });
      reiniciaBarra();
    };
    var reiniciaBarra = function () { modo.classList.remove('corre'); void modo.offsetWidth; if (mVisible && !mEncima && !quieto) modo.classList.add('corre'); };
    var programa = function () {
      clearTimeout(mReloj);
      if (quieto || !mVisible || mEncima) { modo.classList.remove('corre'); return; }
      reiniciaBarra();
      mReloj = setTimeout(function () { poner(1 - mActivo); programa(); }, TM);
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { poner(i); programa(); });
      t.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); poner(1 - mActivo, true); programa(); } });
    });
    var zonaTexto = $('.modo__paneles', modo);
    zonaTexto.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { mEncima = true; programa(); } });
    zonaTexto.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { mEncima = false; programa(); } });
    aLaVista(modo, function (v) {
      mVisible = v;
      if (v && !quieto) { var pr = vids[mActivo].play(); if (pr && pr.catch) pr.catch(function () {}); }
      else vids.forEach(function (x) { x.pause(); });
      programa();
    });
  }

  /* ---------- Las tarjetas de «Cómo elegir» e «Innovaciones»: el texto sube al pasar ---------- */
  function medirBloques() {
    $$('.bloque--dato').forEach(function (b) { var p = $('p', b); b.style.setProperty('--h', (p.offsetHeight + 14) + 'px'); });
  }

  /* ---------- Energía renovable: el sol recorre el arco por los cuatro pasos ---------- */
  var arco = $('[data-arco]');
  if (arco) {
    var pasos = $$('[data-paso]', arco), textos = $$('.arco__texto', arco), brazo = $('.arco__brazo', arco);
    var aActivo = 0, aReloj = null, aVisible = false, aEncima = false, TA = 5500;
    var elegir = function (i, enfocar) {
      aActivo = i;
      pasos.forEach(function (p, k) { p.classList.toggle('es-activo', k === i); p.setAttribute('aria-selected', k === i ? 'true' : 'false'); p.setAttribute('tabindex', k === i ? '0' : '-1'); });
      textos.forEach(function (t, k) { t.classList.toggle('es-activo', k === i); if (k === i) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true'); });
      brazo.style.setProperty('--ang', getComputedStyle(pasos[i]).getPropertyValue('--a').trim());
      if (enfocar) pasos[i].focus();
    };
    var sigueArco = function () {
      clearTimeout(aReloj);
      if (quieto || !aVisible || aEncima) return;
      aReloj = setTimeout(function () { elegir((aActivo + 1) % pasos.length); sigueArco(); }, TA);
    };
    pasos.forEach(function (p, i) {
      p.addEventListener('click', function () { elegir(i); sigueArco(); });
      p.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); elegir((aActivo + 1) % pasos.length, true); sigueArco(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); elegir((aActivo + pasos.length - 1) % pasos.length, true); sigueArco(); }
      });
    });
    arco.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { aEncima = true; sigueArco(); } });
    arco.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { aEncima = false; sigueArco(); } });
    arco.addEventListener('visto', function () { aVisible = true; elegir(0); sigueArco(); });
    arco.addEventListener('fuera', function () { aVisible = false; clearTimeout(aReloj); });
    elegir(0);
  }

  /* ---------- Opiniones: la cara elegida trae su cita al centro ---------- */
  var conste = $('[data-conste]');
  if (conste) {
    var caras = $$('[data-cara]', conste), citas = $$('.cita', conste), oActiva = 0, oReloj = null, oVisible = false;
    var ponerCita = function (i, enfocar) {
      oActiva = i;
      caras.forEach(function (c, k) { c.classList.toggle('es-activa', k === i); c.setAttribute('aria-selected', k === i ? 'true' : 'false'); c.setAttribute('tabindex', k === i ? '0' : '-1'); });
      citas.forEach(function (c, k) { c.classList.toggle('es-activa', k === i); if (k === i) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true'); });
      if (enfocar) caras[i].focus();
    };
    var sigueCita = function () {
      clearTimeout(oReloj);
      if (quieto || !oVisible || conste.matches(':hover')) return;
      oReloj = setTimeout(function () { ponerCita((oActiva + 1) % caras.length); sigueCita(); }, 6500);
    };
    caras.forEach(function (c, i) {
      c.addEventListener('click', function () { ponerCita(i); sigueCita(); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); ponerCita((oActiva + 1) % caras.length, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); ponerCita((oActiva + caras.length - 1) % caras.length, true); }
      });
    });
    conste.addEventListener('pointerleave', sigueCita);
    aLaVista(conste, function (v) { oVisible = v; sigueCita(); });
  }

  /* ---------- Preguntas frecuentes: el mazo ---------- */
  var mazo = $('[data-mazo]');
  if (mazo) {
    var cartas = $$('.carta', mazo), indice = $$('[data-ir]'), orden = cartas.map(function (c, i) { return i; });
    var bGirar = $('[data-girar]', mazo), bSig = $('[data-siguiente]', mazo), ocupado = false;
    var colocar = function () {
      orden.forEach(function (ci, pos) {
        var c = cartas[ci];
        c.setAttribute('data-pos', pos);
        if (pos === 0) c.removeAttribute('aria-hidden'); else { c.setAttribute('aria-hidden', 'true'); c.classList.remove('girada'); }
      });
      var arriba = orden[0];
      indice.forEach(function (b, k) { b.setAttribute('aria-selected', k === arriba ? 'true' : 'false'); b.setAttribute('tabindex', k === arriba ? '0' : '-1'); });
      textoGirar();
    };
    var textoGirar = function () {
      var g = cartas[orden[0]].classList.contains('girada');
      $$('.boton__cara span', bGirar).forEach(function (s) { s.textContent = g ? 'Ver pregunta' : 'Ver respuesta'; });
    };
    var girar = function () { cartas[orden[0]].classList.toggle('girada'); textoGirar(); };
    var siguiente = function () {
      if (ocupado) return;
      var c = cartas[orden[0]];
      if (quieto) { orden.push(orden.shift()); colocar(); return; }
      ocupado = true;
      c.classList.add('sale');
      setTimeout(function () {
        c.classList.remove('sale', 'girada');
        orden.push(orden.shift());
        colocar(); ocupado = false;
      }, 620);
    };
    var irA = function (k) { if (orden[0] === k) return; orden = orden.filter(function (x) { return x !== k; }); orden.unshift(k); colocar(); };
    cartas.forEach(function (c) { $('.carta__cara--frente', c).addEventListener('click', function () { if (c.getAttribute('data-pos') === '0') girar(); }); });
    bGirar.addEventListener('click', girar);
    bSig.addEventListener('click', siguiente);
    indice.forEach(function (b, k) {
      b.addEventListener('click', function () { irA(k); });
      b.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); irA((k + 1) % indice.length); indice[(k + 1) % indice.length].focus(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); irA((k + indice.length - 1) % indice.length); indice[(k + indice.length - 1) % indice.length].focus(); }
      });
    });
    // Deslizar la tarjeta con el dedo pasa a la siguiente
    var x0 = null;
    mazo.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    mazo.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) siguiente(); }, { passive: true });
    colocar();
  }

  /* ---------- Zonas: los puntos del radar, en su posición real desde la sede ---------- */
  var radar = $('.radar'), zonas = $('[data-zonas]');
  if (radar && zonas) {
    var ESC = 280 / 22 / 600 * 100; // 22 km = el aro exterior (280 de 600)
    $$('li', zonas).forEach(function (li) {
      var x = parseFloat(li.getAttribute('data-x')), y = parseFloat(li.getAttribute('data-y'));
      var p = d.createElement('span'); p.className = 'radar__punto' + (x > 12 ? ' izq' : '');
      p.style.left = (50 + x * ESC) + '%'; p.style.top = (50 - y * ESC) + '%';
      var ang = (Math.atan2(x, y) * 180 / Math.PI + 360) % 360;
      p.style.setProperty('--retraso', (ang / 360 * 6).toFixed(2) + 's');
      var b = d.createElement('b'); b.textContent = $('a', li).textContent;
      p.appendChild(d.createElement('i')); p.appendChild(b);
      radar.appendChild(p);
      var a = $('a', li);
      ['pointerenter', 'focus'].forEach(function (ev) { a.addEventListener(ev, function () { p.classList.add('activo'); }); });
      ['pointerleave', 'blur'].forEach(function (ev) { a.addEventListener(ev, function () { p.classList.remove('activo'); }); });
    });
  }

  /* ---------- Formulario: solo sus campos ---------- */
  var form = $('[data-form]');
  if (form) {
    var err = $('[data-error]', form), ok = $('[data-ok]', form);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = form.nombre, t = form.telefono, p = form.privacidad, fallos = [];
      $$('.mal', form).forEach(function (x) { x.classList.remove('mal'); });
      if (!n.value.trim()) { fallos.push('tu nombre'); n.parentNode.classList.add('mal'); }
      if (!/^[0-9 +()-]{9,}$/.test(t.value.trim())) { fallos.push('un teléfono válido'); t.parentNode.classList.add('mal'); }
      if (!p.checked) { fallos.push('aceptar la política de privacidad'); p.closest('.casilla').classList.add('mal'); }
      if (fallos.length) {
        err.textContent = 'Falta ' + fallos.join(', ').replace(/, ([^,]*)$/, ' y $1') + '.';
        var primero = $('.mal input', form); if (primero) primero.focus();
        return;
      }
      err.textContent = '';
      $('[data-ok-nombre]', ok).textContent = n.value.trim().split(/\s+/)[0];
      ok.hidden = false; ok.focus();
    });
  }

  /* ---------- Cookies (su aviso) ---------- */
  var cookies = $('[data-cookies]'), guardada = null;
  try { guardada = localStorage.getItem('anesco-cookies'); } catch (e) {}
  if (!guardada && !html.classList.contains('captura')) cookies.hidden = false;
  $$('[data-cookie]', cookies).forEach(function (b) {
    b.addEventListener('click', function () {
      try { localStorage.setItem('anesco-cookies', b.getAttribute('data-cookie')); } catch (e) {}
      cookies.classList.add('se-va');
      setTimeout(function () { cookies.hidden = true; }, quieto ? 0 : 450);
    });
  });

  /* ---------- Medidas tras cargar las fuentes ---------- */
  medirBloques();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(medirBloques);
  var anchoPrevio = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== anchoPrevio) { anchoPrevio = window.innerWidth; medirBloques(); } });
})();
