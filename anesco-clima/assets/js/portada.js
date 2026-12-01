/* =====================================================================
   Anesco Clima — hero (v11): su propuesta de valor, sobre sus vídeos de fondo.
   Sus dos titulares del slider («El calor de tu hogar…» | «Aire fresco…»)
   con su texto y su vídeo. Pasa solo de uno a otro cuando la barra del
   interruptor se llena (8 s); se para con el cursor sobre las llamadas o el
   interruptor, con el foco dentro o fuera de pantalla. Con «reducir
   movimiento», quieto y sin vídeo en marcha.
   ===================================================================== */
(function () {
  'use strict';
  var hero = document.querySelector('[data-hero]');
  if (!hero) return;
  var d = document, html = d.documentElement;
  var quieto = html.classList.contains('quieto');
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var bs = $$('[data-modo-b]', hero), vids = $$('[data-modo-v]', hero);
  var modo = hero.getAttribute('data-modo') || 'calor', visible = true;

  // Titulares: cada palabra entra por separado
  $$('.portada__t', hero).forEach(function (t) {
    var n = 0;
    $$('.linea', t).forEach(function (l) {
      var palabras = l.textContent.trim().split(/\s+/);
      l.textContent = '';
      palabras.forEach(function (w, k) {
        var s = d.createElement('span'); s.className = 'p'; s.style.setProperty('--i', n++); s.textContent = w; l.appendChild(s);
        if (k < palabras.length - 1) l.appendChild(d.createTextNode(' '));
      });
    });
  });

  // Titular en dos líneas exactas, el mayor tamaño posible y el mismo en calor y en frío.
  // Ordenador: cada frase en su línea; móvil: las dos frases seguidas, repartidas en dos líneas.
  var titulos = $$('.portada__t', hero);
  var ajustar = function () {
    var movil = window.matchMedia('(max-width: 759px)').matches;
    var cabe = function (px) {
      return titulos.every(function (t) {
        t.style.fontSize = px + 'px';
        var lh = parseFloat(getComputedStyle(t).lineHeight) || px * 1.05;
        if (t.offsetHeight > lh * 2 + 2) return false;
        return $$('.linea', t).every(function (l) { return movil || l.scrollWidth <= l.clientWidth + 1; });
      });
    };
    var lo = 16, hi = movil ? 46 : 80;
    if (cabe(hi)) lo = hi;
    else for (var k = 0; k < 14; k++) { var m = (lo + hi) / 2; if (cabe(m)) lo = m; else hi = m; }
    titulos.forEach(function (t) { t.style.fontSize = Math.floor(lo * 10) / 10 + 'px'; });
  };
  ajustar();
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(ajustar);
  var anchoAntes = window.innerWidth;
  window.addEventListener('resize', function () { if (window.innerWidth !== anchoAntes) { anchoAntes = window.innerWidth; ajustar(); } });

  var reproducir = function () {
    vids.forEach(function (v) {
      if (!quieto && visible && v.getAttribute('data-modo-v') === modo) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
      else if (v.getAttribute('data-modo-v') !== modo) setTimeout(function () { if (v.getAttribute('data-modo-v') !== modo) v.pause(); }, 1100);
      else v.pause();
    });
  };
  var poner = function (m, enfocar) {
    if (m === modo) return;
    modo = m;
    hero.setAttribute('data-modo', m);
    bs.forEach(function (b) {
      var on = b.getAttribute('data-modo-b') === m;
      b.classList.toggle('es-activo', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.setAttribute('tabindex', on ? '0' : '-1');
      if (on && enfocar) b.focus();
    });
    ['calor', 'frio'].forEach(function (k) {
      var panel = d.getElementById('mp-' + k), on = k === m;
      panel.classList.toggle('es-activo', on);
      if (on) panel.removeAttribute('aria-hidden'); else panel.setAttribute('aria-hidden', 'true');
    });
    vids.forEach(function (v) { v.classList.toggle('es-activo', v.getAttribute('data-modo-v') === m); });
    reproducir();
  };
  var otro = function () { return modo === 'calor' ? 'frio' : 'calor'; };

  bs.forEach(function (b) {
    b.addEventListener('click', function () { poner(b.getAttribute('data-modo-b')); });
    b.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); poner(otro(), true); }
    });
    // Cuando la barra del activo se llena, pasa al otro
    var barra = b.querySelector('.modo__barra');
    if (barra) barra.addEventListener('animationend', function () { if (b.classList.contains('es-activo')) poner(otro()); });
  });

  // Se para mientras se va a pulsar algo del hero (o con el foco dentro)
  var pausar = function (si) { hero.classList.toggle('pausa', si); };
  $$('.portada__ctas, .modo', hero).forEach(function (z) {
    z.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') pausar(true); });
    z.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') pausar(false); });
  });
  hero.addEventListener('focusin', function () { if (hero.querySelector(':focus-visible')) pausar(true); });
  hero.addEventListener('focusout', function () { setTimeout(function () { if (!hero.contains(d.activeElement)) pausar(false); }, 0); });

  // Deslizar con el dedo sobre el hero también cambia
  var x0 = null, y0 = 0;
  hero.addEventListener('touchstart', function (e) { if (e.target.closest('a, button')) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) poner(otro());
  }, { passive: true });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { visible = e.isIntersecting; hero.classList.toggle('fuera', !visible); reproducir(); });
    }, { threshold: 0.15 }).observe(hero);
  }
  d.addEventListener('visibilitychange', function () { hero.classList.toggle('fuera', d.hidden || !visible); if (!d.hidden) reproducir(); });

  reproducir();
  requestAnimationFrame(function () { requestAnimationFrame(function () { hero.classList.add('lista'); }); });
})();
