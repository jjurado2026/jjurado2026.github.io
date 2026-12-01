/* Anesco Clima & Renovables — home (v8). Todo menos el atlas (atlas.js). JavaScript puro. */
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
  $$('.zonas__lista li').forEach(function (li, i) { li.style.setProperty('--i', i); });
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
  var revelables = $$('[data-revela], [data-eje], [data-giros], [data-arco], [data-espejo]');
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
      es.forEach(function (e) { e.target.classList.toggle('toque', e.isIntersecting); if (!e.isIntersecting) { var b = e.target.querySelector('[data-giro]'); if (b) b.setAttribute('aria-pressed', 'false'); } });
    }, { rootMargin: '-40% 0px -40% 0px' });
    $$('.bloque, .giro, .lado, .reno__foto, .datos a, .datos__f').forEach(function (el) { centro.observe(el); });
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
      g.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(function () { abrirGrupo(g); }, 140); } });
      g.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(function () { cerrarGrupos(); }, 200); } });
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

  /* ---------- Ventajas de la aerotermia: tarjetas que giran.
     Al llegar, cada una enseña su información y vuelve al logo (demostración);
     mientras dura, el cursor y los toques no la interrumpen. Después, el cursor
     (o, en el móvil, cruzar el centro de la pantalla) enseña la información. ---------- */
  var giros = $('[data-giros]');
  if (giros) {
    var cartas = $$('.giro', giros);
    $$('[data-giro]', giros).forEach(function (g) {
      g.addEventListener('click', function (e) {
        if (giros.classList.contains('demo')) return;
        if (tactil || e.detail === 0) g.setAttribute('aria-pressed', g.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      });
    });
    var demo = [];
    var paraDemo = function () { demo.forEach(clearTimeout); demo = []; giros.classList.remove('demo'); cartas.forEach(function (g) { g.classList.remove('auto'); }); };
    giros.addEventListener('visto', function () {
      if (quieto) return;
      paraDemo();
      giros.classList.add('demo');
      cartas.forEach(function (g, i) {
        $('[data-giro]', g).setAttribute('aria-pressed', 'false');
        demo.push(setTimeout(function () { g.classList.add('auto'); }, 700 + i * 450));
        demo.push(setTimeout(function () { g.classList.remove('auto'); }, 700 + i * 450 + 1900));
      });
      demo.push(setTimeout(function () { giros.classList.remove('demo'); }, 700 + (cartas.length - 1) * 450 + 1900 + 1000));
    });
    giros.addEventListener('fuera', paraDemo);
  }

    /* ---------- Instalador y mantenimiento: sus dos vídeos, en espejo ---------- */
  var espejo = $('[data-espejo]');
  if (espejo) {
    var vEsp = $$('video', espejo), eje = $('.espejo__eje', espejo);
    var medirEje = function () { if (eje) eje.style.setProperty('--alto-eje', Math.max(0, eje.offsetHeight - 12) + 'px'); };
    medirEje(); window.addEventListener('resize', medirEje);
    aLaVista(espejo, function (v) {
      vEsp.forEach(function (x) { if (v && !quieto) { var pr = x.play(); if (pr && pr.catch) pr.catch(function () {}); } else x.pause(); });
    });
  }

  /* ---------- Mosaico: el título en el centro; al pasar, sube y aparece el texto ---------- */
  function medirBloques() {
    $$('.bloque--dato').forEach(function (b) {
      var p = $('p', b), inn = $('.bloque__in', b);
      var gap = inn ? parseFloat(getComputedStyle(inn).rowGap) || 0 : 0;
      b.style.setProperty('--h', (p.offsetHeight + gap) + 'px');
    });
  }

  /* ---------- Energía renovable: el sol recorre el arco; flechas y contador ---------- */
  var arco = $('[data-arco]');
  if (arco) {
    var pasos = $$('[data-paso]', arco), textos = $$('.arco__texto', arco), brazo = $('.arco__brazo', arco), aN = $('[data-arco-n]', arco);
    var aActivo = 0, aReloj = null, aVisible = false, aEncima = false, TA = 6500, NP = pasos.length;
    var elegir = function (i, enfocar) {
      aActivo = (i + NP) % NP;
      pasos.forEach(function (p, k) {
        p.classList.toggle('es-activo', k === aActivo);
        p.classList.toggle('siguiente', k === (aActivo + 1) % NP);
        p.setAttribute('aria-selected', k === aActivo ? 'true' : 'false'); p.setAttribute('tabindex', k === aActivo ? '0' : '-1');
      });
      textos.forEach(function (t, k) { t.classList.toggle('es-activo', k === aActivo); if (k === aActivo) t.removeAttribute('aria-hidden'); else t.setAttribute('aria-hidden', 'true'); });
      brazo.style.setProperty('--ang', getComputedStyle(pasos[aActivo]).getPropertyValue('--a').trim());
      if (aN) aN.textContent = aActivo + 1;
      if (enfocar) pasos[aActivo].focus();
    };
    var sigueArco = function () {
      clearTimeout(aReloj);
      if (quieto || !aVisible || aEncima) return;
      aReloj = setTimeout(function () { elegir(aActivo + 1); sigueArco(); }, TA);
    };
    pasos.forEach(function (p, i) {
      p.addEventListener('click', function () { elegir(i); sigueArco(); });
      p.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); elegir(aActivo + 1, true); sigueArco(); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); elegir(aActivo - 1, true); sigueArco(); }
      });
    });
    var aPrev = $('[data-arco-prev]', arco), aNext = $('[data-arco-next]', arco);
    if (aPrev) aPrev.addEventListener('click', function () { elegir(aActivo - 1); sigueArco(); });
    if (aNext) aNext.addEventListener('click', function () { elegir(aActivo + 1); sigueArco(); });
    // Deslizar con el dedo también pasa de paso
    var ax0 = null, ay0 = 0;
    arco.addEventListener('touchstart', function (e) { ax0 = e.touches[0].clientX; ay0 = e.touches[0].clientY; }, { passive: true });
    arco.addEventListener('touchend', function (e) {
      if (ax0 === null) return;
      var dx = e.changedTouches[0].clientX - ax0, dy = e.changedTouches[0].clientY - ay0; ax0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { elegir(aActivo + (dx < 0 ? 1 : -1)); sigueArco(); }
    }, { passive: true });
    arco.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { aEncima = true; sigueArco(); } });
    arco.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { aEncima = false; sigueArco(); } });
    arco.addEventListener('visto', function () { aVisible = true; elegir(0); sigueArco(); });
    arco.addEventListener('fuera', function () { aVisible = false; clearTimeout(aReloj); });
    elegir(0);
  }

  /* ---------- Opiniones: caras con su nombre; flechas y contador ---------- */
  var conste = $('[data-conste]');
  if (conste) {
    var caras = $$('[data-cara]', conste), citas = $$('.cita', conste), oN = $('[data-op-n]', conste), oActiva = 0, oReloj = null, oVisible = false, NC = caras.length;
    var ponerCita = function (i, enfocar) {
      oActiva = (i + NC) % NC;
      caras.forEach(function (c, k) { c.classList.toggle('es-activa', k === oActiva); c.setAttribute('aria-selected', k === oActiva ? 'true' : 'false'); c.setAttribute('tabindex', k === oActiva ? '0' : '-1'); });
      citas.forEach(function (c, k) { c.classList.toggle('es-activa', k === oActiva); if (k === oActiva) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true'); });
      if (oN) oN.textContent = oActiva + 1;
      if (enfocar) caras[oActiva].focus();
    };
    var sigueCita = function () {
      clearTimeout(oReloj);
      if (quieto || !oVisible || conste.matches(':hover')) return;
      oReloj = setTimeout(function () { ponerCita(oActiva + 1); sigueCita(); }, 7000);
    };
    caras.forEach(function (c, i) {
      c.addEventListener('click', function () { ponerCita(i); sigueCita(); });
      c.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); ponerCita(oActiva + 1, true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); ponerCita(oActiva - 1, true); }
      });
    });
    var oPrev = $('[data-op-prev]', conste), oNext = $('[data-op-next]', conste);
    if (oPrev) oPrev.addEventListener('click', function () { ponerCita(oActiva - 1); sigueCita(); });
    if (oNext) oNext.addEventListener('click', function () { ponerCita(oActiva + 1); sigueCita(); });
    var ox0 = null, oy0 = 0;
    conste.addEventListener('touchstart', function (e) { ox0 = e.touches[0].clientX; oy0 = e.touches[0].clientY; }, { passive: true });
    conste.addEventListener('touchend', function (e) {
      if (ox0 === null) return;
      var dx = e.changedTouches[0].clientX - ox0, dy = e.changedTouches[0].clientY - oy0; ox0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { ponerCita(oActiva + (dx < 0 ? 1 : -1)); sigueCita(); }
    }, { passive: true });
    conste.addEventListener('pointerleave', sigueCita);
    aLaVista(conste, function (v) { oVisible = v; sigueCita(); });
  }

  /* ---------- Preguntas frecuentes: conversación tipo WhatsApp ---------- */
  var chat = $('[data-chat]');
  if (chat) {
    var ps = $$('.pregunta', chat), hilo = $('.chat__hilo', chat), est = $('[data-chat-estado]', chat), conv = $('.chat', chat);
    var VISTOS = '<svg aria-hidden="true"><use href="#i-vistos"/></svg>';
    var hora = function () { var t = new Date(); return ('0' + t.getHours()).slice(-2) + ':' + ('0' + t.getMinutes()).slice(-2); };
    var esperar = function (ms) { return new Promise(function (r) { setTimeout(r, quieto ? 0 : ms); }); };
    var desborda = function () { hilo.classList.toggle('desborda', hilo.scrollHeight > hilo.clientHeight + 2); };
    var bajar = function (el) { hilo.scrollTo({ top: el ? el.offsetTop - 14 : hilo.scrollHeight, behavior: quieto ? 'auto' : 'smooth' }); };
    var siguiente = function () {
      var sig = ps.filter(function (x) { return !x.classList.contains('enviada'); })[0];
      ps.forEach(function (x) { x.classList.toggle('siguiente', x === sig); });
    };
    var burbuja = function (clase, contenido) { var b = d.createElement('div'); b.className = clase; b.innerHTML = contenido; hilo.appendChild(b); desborda(); return b; };
    var hechas = {}, cola = Promise.resolve();
    var preguntar = function (k) {
      var p = ps[k];
      ps.forEach(function (x) { x.classList.toggle('activa', x === p); });
      // Si ya se preguntó, se vuelve a ella en la conversación
      if (hechas[k]) { bajar(hechas[k]); hechas[k].classList.remove('resalta'); void hechas[k].offsetWidth; hechas[k].classList.add('resalta'); return Promise.resolve(); }
      var q = $('.pregunta__t', p).textContent, r = p.parentNode.querySelector('.chat__r').innerHTML, h = hora();
      var yo = burbuja('burbuja burbuja--yo', '<p></p><span class="burbuja__pie"><time>' + h + '</time>' + VISTOS + '</span>');
      $('p', yo).textContent = q;
      hechas[k] = yo;
      p.classList.add('enviada'); siguiente();
      bajar();
      return esperar(500).then(function () {
        yo.classList.add('leida');
        est.textContent = 'escribiendo…';
        var e = burbuja('escribe', '<i></i><i></i><i></i>'); e.setAttribute('aria-hidden', 'true');
        bajar();
        return esperar(Math.min(1600, 700 + r.length * 1.4));
      }).then(function () {
        var e = $('.escribe', hilo); if (e) e.remove();
        burbuja('burbuja burbuja--ellos', '<p>' + r + '</p><span class="burbuja__pie"><time>' + hora() + '</time></span>');
        est.textContent = 'en línea';
        bajar(yo);
      });
    };
    var pedir = function (k) { cola = cola.then(function () { return preguntar(k); }); return cola; };
    ps.forEach(function (p, k) {
      p.addEventListener('click', function () {
        pedir(k);
        // En el móvil la conversación va encima de las preguntas: que se vea al preguntar
        if (window.matchMedia('(max-width: 899px)').matches) {
          var r = conv.getBoundingClientRect(), arriba = parseFloat(getComputedStyle(html).scrollPaddingTop) || 80;
          if (r.top < arriba - 2 || r.bottom > innerHeight + 2) window.scrollTo({ top: window.scrollY + r.top - arriba, behavior: quieto ? 'auto' : 'smooth' });
        }
      });
    });
    siguiente();
    // La primera pregunta se responde sola al llegar al chat, para que se entienda cómo funciona
    var empezada = false;
    if (IO) new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) { if (e.isIntersecting && !empezada) { empezada = true; ob.disconnect(); setTimeout(function () { pedir(0); }, quieto ? 0 : 600); } });
    }, { threshold: 0.4 }).observe(chat);
    else pedir(0);
    window.addEventListener('resize', desborda);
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
      $('a', li).style.setProperty('--retraso', (ang / 360 * 6).toFixed(2) + 's');
      var b = d.createElement('b'); b.textContent = $('a', li).textContent.trim();
      p.appendChild(d.createElement('i')); p.appendChild(b);
      radar.appendChild(p);
      var a = $('a', li);
      ['pointerenter', 'focus'].forEach(function (ev) { a.addEventListener(ev, function () { p.classList.add('activo'); }); });
      ['pointerleave', 'blur'].forEach(function (ev) { a.addEventListener(ev, function () { p.classList.remove('activo'); }); });
    });
  }

  /* ---------- Zonas: el contorno exacto de cada botón, para que su luz lo recorra a velocidad constante ---------- */
  function rutasZonas() {
    $$('.zona').forEach(function (z) {
      var w = z.offsetWidth, h = z.offsetHeight; if (!w || !h) return;
      var r = Math.min(w, h) / 2 - 1, x0 = 1, y0 = 1, x1 = w - 1, y1 = h - 1, f = function (n) { return Math.round(n * 10) / 10; };
      var p = 'M ' + f(w / 2) + ' ' + y0 + ' H ' + f(x1 - r) + ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + x1 + ' ' + f(y0 + r) + ' V ' + f(y1 - r) +
        ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(x1 - r) + ' ' + y1 + ' H ' + f(x0 + r) + ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + x0 + ' ' + f(y1 - r) +
        ' V ' + f(y0 + r) + ' A ' + f(r) + ' ' + f(r) + ' 0 0 1 ' + f(x0 + r) + ' ' + y0 + ' Z';
      z.style.setProperty('--ruta', 'path("' + p + '")');
    });
  }
  rutasZonas();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(rutasZonas);
  window.addEventListener('resize', rutasZonas);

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
