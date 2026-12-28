/* Talleres Valdepelayo · home alternativa «la carta de colores»
   Un gesto por bloque, solo transform y opacity:
   portada (palabras que giran en 3D, píldoras que nacen y siguen al cursor) · quiénes somos (piezas que flotan y giran
   hacia el cursor, texto que se enciende al leer) · abanico (se abre, gira solo, se arrastra) · naves (cubo que gira)
   · aseguradoras (la muestra se abre al bajar) · contacto (campos que entran, mapa que rueda, comentario que se escribe). */
(() => {
  const d = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = d.classList.contains('quieto');
  const captura = d.classList.contains('captura');
  const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
  window.TVA = true;

  const vigila = (el, cb, rootMargin = '0px 0px -18% 0px', una = true) => {
    if (!el) return null;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { cb(true, e); if (una) io.unobserve(e.target); } else if (!una) cb(false, e);
    }), { rootMargin });
    io.observe(el);
    return io;
  };
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ── Botones: el círculo de relleno nace (y se va) por donde entra (o sale) el cursor ── */
  const origen = (b, e) => {
    const r = b.getBoundingClientRect();
    const x = limita(e.clientX - r.left, 0, r.width), y = limita(e.clientY - r.top, 0, r.height);
    b.style.setProperty('--x', x + 'px');
    b.style.setProperty('--y', y + 'px');
    b.style.setProperty('--d', (2.1 * Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y))).toFixed(1) + 'px');
  };
  document.addEventListener('pointerover', (e) => { const b = e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) origen(b, e); });
  document.addEventListener('pointerout', (e) => { const b = e.target.closest('.btn'); if (b && !b.contains(e.relatedTarget)) origen(b, e); });

  /* ── Scroll: barra del móvil, texto que se enciende, muestra de aseguradoras ── */
  const portada = $('[data-portada]');
  const barra = $('[data-barra]');
  const cookies = $('[data-cookies]');
  let enContacto = false, tick = false;
  const pasos = [];
  const alScroll = () => {
    tick = false;
    if (barra) {
      const pasado = scrollY > portada.offsetHeight * .7;
      barra.classList.toggle('ve', pasado && !enContacto && (!cookies || cookies.hidden) && !d.classList.contains('menu-abierto'));
    }
    pasos.forEach((f) => f());
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(alScroll); } }, { passive: true });
  addEventListener('resize', () => requestAnimationFrame(alScroll));

  /* ── Menú del móvil ── */
  const abrir = $('[data-abrir]');
  const menu = $('[data-menu]');
  const ponMenu = (si) => {
    abrir.setAttribute('aria-expanded', String(si));
    $('.cap__abrir-txt', abrir).textContent = si ? 'Cerrar' : 'Menú';
    d.classList.toggle('menu-abierto', si);
    if (si) {
      menu.hidden = false;
      $$('.menu__enlaces a, .menu__datos, .menu > .btn', menu).forEach((el, n) => el.style.setProperty('--t', (.04 + n * .06).toFixed(2) + 's'));
      requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('abierto')));
    } else {
      menu.classList.remove('abierto');
      menu.hidden = true;
    }
    alScroll();
  };
  if (abrir && menu) {
    abrir.addEventListener('click', () => ponMenu(abrir.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => ponMenu(false)));
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && abrir.getAttribute('aria-expanded') === 'true') { ponMenu(false); abrir.focus(); } });
    matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) ponMenu(false); });
  }

  /* ── 1 · Portada: las palabras giran hasta asentarse; las fotos de las píldoras siguen al cursor ── */
  if (portada) {
    let n = 0;
    $$('.frase .w, .frase .pildora', portada).forEach((el) => el.style.setProperty('--n', n++));
    if (!quieto) {
      let hecho = false;
      const arranca = () => { if (!hecho) { hecho = true; portada.classList.add('lista'); } };
      (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(arranca));
      setTimeout(arranca, 1400);
    }
    if (fino && !quieto) {
      const imgs = $$('.pildora img', portada);
      portada.addEventListener('pointermove', (e) => {
        const r = portada.getBoundingClientRect();
        const kx = (e.clientX - r.left) / r.width - .5, ky = (e.clientY - r.top) / r.height - .5;
        imgs.forEach((i, k) => {
          const s = k ? -1 : 1;
          i.style.setProperty('--px', (-kx * 20 * s).toFixed(1) + 'px');
          i.style.setProperty('--py', (-ky * 10).toFixed(1) + 'px');
        });
      });
      portada.addEventListener('pointerleave', () => imgs.forEach((i) => { i.style.setProperty('--px', '0px'); i.style.setProperty('--py', '0px'); }));
    }
  }

  /* ── 2 · Quiénes somos ── */
  const quienes = $('[data-quienes]');
  if (quienes) {
    if (!quieto) vigila(quienes, () => quienes.classList.add('visto'), '0px 0px -22% 0px');
    const giro = $('.piezas__giro', quienes);
    if (fino && !quieto && giro) {
      quienes.addEventListener('pointermove', (e) => {
        const r = giro.getBoundingClientRect();
        const kx = (e.clientX - (r.left + r.width / 2)) / innerWidth, ky = (e.clientY - (r.top + r.height / 2)) / innerHeight;
        giro.style.setProperty('--ry', limita(kx * 30, -14, 14).toFixed(2) + 'deg');
        giro.style.setProperty('--rx', limita(-ky * 22, -10, 10).toFixed(2) + 'deg');
      });
      quienes.addEventListener('pointerleave', () => { giro.style.setProperty('--ry', '0deg'); giro.style.setProperty('--rx', '0deg'); });
    }
    // El párrafo se enciende palabra a palabra a medida que se lee bajando (y no se apaga al subir)
    const texto = $('[data-enciende]', quienes);
    if (texto && !quieto) {
      const palabras = texto.textContent.trim().split(/\s+/);
      texto.textContent = '';
      const pals = palabras.map((p, k) => {
        const s = document.createElement('span');
        s.className = 'pal'; s.textContent = p;
        texto.append(s);
        if (k < palabras.length - 1) texto.append(' ');
        return s;
      });
      let lit = 0;
      pasos.push(() => {
        if (lit >= pals.length) return;
        const r = texto.getBoundingClientRect(), vh = innerHeight;
        const p = limita((vh * .9 - r.top) / (vh * .46), 0, 1);
        const k = Math.round(p * pals.length);
        for (; lit < k; lit++) pals[lit].classList.add('on');
      });
    }
  }

  /* ── 3 · El abanico: se abre al llegar, gira solo cada 5 s, se arrastra y cada muestra pasa al frente ── */
  const abanico = $('[data-abanico]');
  if (abanico) {
    const muestras = $$('[data-muestra]', abanico);
    const N = muestras.length;
    const PASO = 5200;
    let activa = 1;           // de inicio, al frente la de oro: metal a la izquierda, negro a la derecha
    let visible = false, sobre = false, foco = false, abierto = quieto, t = null, limpia = null;
    const posDe = (i, a = activa) => ((i - a + N + 1) % N) - 1;
    const coloca = (sale = null, rodea = null) => {
      muestras.forEach((m, i) => {
        const pos = posDe(i);
        m.style.setProperty('--pos', pos);
        m.dataset.lado = pos === 0 ? 'centro' : pos < 0 ? 'izq' : 'der';
        m.style.setProperty('--z', m === rodea ? 0 : pos === 0 ? 3 : m === sale ? 2 : 1);
        m.tabIndex = pos === 0 ? -1 : 0;
        m.setAttribute('aria-current', pos === 0 ? 'true' : 'false');
        const b = $('.btn', m); b.tabIndex = pos === 0 ? 0 : -1;
      });
      clearTimeout(limpia);
      if (sale || rodea) limpia = setTimeout(() => coloca(), 1000);
    };
    const reinicia = () => {
      clearTimeout(t); t = null;
      if (quieto || !visible || sobre || foco || arrastrando || !abierto) return;
      t = setTimeout(() => ve(1), PASO);
    };
    const ve = (dir) => {
      const antes = activa;
      activa = (activa + dir + N) % N;
      const rodea = muestras.find((m, i) => posDe(i, antes) === -dir);
      coloca(muestras[antes], rodea);
      reinicia();
    };
    coloca();
    if (!quieto) abanico.classList.add('cerrado');
    const abre = () => {
      abierto = true;
      muestras.forEach((m) => { m.style.transitionDelay = m.dataset.lado === 'centro' ? '0s' : '.12s'; });
      abanico.classList.remove('cerrado');
      setTimeout(() => muestras.forEach((m) => { m.style.transitionDelay = ''; }), 1300);
      setTimeout(reinicia, 900);
    };
    vigila(abanico, (si) => { visible = si; if (si && !abierto) abre(); else reinicia(); }, '0px 0px -22% 0px', false);

    // Pausa solo sobre el botón de la muestra del frente
    abanico.addEventListener('pointerover', (e) => { const s = !!e.target.closest('[data-lado="centro"] .btn'); if (s !== sobre) { sobre = s; reinicia(); } });
    abanico.addEventListener('pointerleave', () => { if (sobre) { sobre = false; reinicia(); } });
    // solo el foco del teclado lo detiene: un clic en una muestra no lo deja parado
    abanico.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { foco = true; reinicia(); } });
    abanico.addEventListener('focusout', (e) => { if (!abanico.contains(e.relatedTarget)) { foco = false; reinicia(); } });

    $$('[data-giro]', abanico).forEach((b) => b.addEventListener('click', () => ve(+b.dataset.giro)));
    muestras.forEach((m) => m.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && m.dataset.lado !== 'centro') {
        e.preventDefault();
        ve(m.dataset.lado === 'der' ? 1 : -1);
        $('.btn', m).focus({ preventScroll: true });
      }
    }));
    abanico.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); ve(e.key === 'ArrowRight' ? 1 : -1); }
    });

    // Arrastrar: las muestras siguen al dedo o al ratón; al soltar, gira a la siguiente o vuelve
    let arrastrando = false, movido = false, x0 = 0, y0 = 0, dx = 0, t0 = 0, idp = null;
    const angulo = () => parseFloat(getComputedStyle(abanico).getPropertyValue('--ang')) || 30;
    abanico.addEventListener('pointerdown', (e) => {
      if ((e.pointerType === 'mouse' && e.button !== 0) || e.target.closest('.giro, [data-lado="centro"] .btn')) return;
      arrastrando = true; movido = false; x0 = e.clientX; y0 = e.clientY; dx = 0; t0 = performance.now(); idp = e.pointerId;
      clearTimeout(t);
    });
    abanico.addEventListener('pointermove', (e) => {
      if (!arrastrando || e.pointerId !== idp) return;
      dx = e.clientX - x0;
      if (!movido) {
        if (Math.abs(e.clientY - y0) > 10 && Math.abs(e.clientY - y0) > Math.abs(dx)) { arrastrando = false; reinicia(); return; }
        if (Math.abs(dx) < 6) return;
        movido = true;
        abanico.classList.add('arrastra');
        try { abanico.setPointerCapture(idp); } catch (err) { /* sin captura */ }
      }
      const tira = limita(dx / 240, -1.2, 1.2) * angulo();
      muestras.forEach((m) => m.style.setProperty('--tira', tira.toFixed(2) + 'deg'));
    });
    const suelta = (e) => {
      if (!arrastrando || e.pointerId !== idp) return;
      arrastrando = false;
      if (movido) {
        abanico.classList.remove('arrastra');
        muestras.forEach((m) => m.style.removeProperty('--tira'));
        const v = dx / Math.max(1, performance.now() - t0);
        if (dx > 64 || v > .5) ve(-1);
        else if (dx < -64 || v < -.5) ve(1);
        else reinicia();
      } else {
        const m = e.target.closest('[data-muestra]');
        if (m && m.dataset.lado !== 'centro') ve(m.dataset.lado === 'der' ? 1 : -1);
        else reinicia();
      }
    };
    abanico.addEventListener('pointerup', suelta);
    abanico.addEventListener('pointercancel', suelta);
  }

  /* ── Cursor de ayuda: «Arrastra» sobre el abanico (nunca encima de un botón) ── */
  const bola = $('[data-cursor-bola]');
  if (bola && fino && !quieto) {
    const txt = $('span', bola);
    let x = -200, y = -200, tx = -200, ty = -200, s = 0, ts = 0, raf = 0;
    const paso = () => {
      x += (tx - x) * .22; y += (ty - y) * .22; s += (ts - s) * .2;
      bola.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
      raf = (Math.abs(tx - x) > .2 || Math.abs(ty - y) > .2 || Math.abs(ts - s) > .003) ? requestAnimationFrame(paso) : 0;
    };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      if (s < .02) { x = e.clientX; y = e.clientY; }
      tx = e.clientX; ty = e.clientY;
      const zona = e.target.closest('[data-cursor]');
      ts = zona && !e.target.closest('a, button, [data-lado="centro"] .muestra__pie') ? 1 : 0;
      if (zona) txt.textContent = zona.dataset.cursor;
      if (!raf) raf = requestAnimationFrame(paso);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { ts = 0; if (!raf) raf = requestAnimationFrame(paso); });
  }

  /* ── 4 · Naves: cada servicio gira la foto como una cara de cubo; pasan solos mientras se ven ── */
  const naves = $('.naves');
  if (naves && !quieto) vigila(naves, () => naves.classList.add('visto'), '0px 0px -16% 0px');
  const PASO_NAVE = 5200;
  $$('[data-nave]').forEach((nave) => {
    const botones = $$('.nave__pildoras button', nave);
    const textos = $$('.nave__textos p', nave);
    const fotos = nave.dataset.fotos.split(' ');
    const cubo = $('[data-cubo]', nave);
    const giro = $('.cubo__giro', cubo);
    const caraA = $('.cubo__cara--a img', cubo);
    const caraB = $('.cubo__cara--b img', cubo);
    const pide = $('[data-pide-nave]', nave);
    const lista = $('.nave__pildoras', nave);
    nave.style.setProperty('--paso', PASO_NAVE + 'ms');
    const mide = () => cubo.style.setProperty('--hc', cubo.offsetHeight + 'px');
    mide();
    if ('ResizeObserver' in window) new ResizeObserver(mide).observe(cubo);
    const pon = (img, f) => { img.srcset = `../assets/img/${f}-800.webp 800w, ../assets/img/${f}-1400.webp 1400w`; img.src = `../assets/img/${f}-800.webp`; };
    const listo = (img) => (img.decode ? img.decode().catch(() => {}) : Promise.resolve());
    let girando = null, turno = 0;
    const gira = (j) => {
      const yo = ++turno;
      if (quieto || !giro.animate) { pon(caraA, fotos[j]); return; }
      if (girando) girando.finish();
      pon(caraB, fotos[j]);
      listo(caraB).then(() => {
        if (yo !== turno) return;
        const h = cubo.offsetHeight / 2;
        const a = giro.animate([
          { transform: `translateZ(${-h}px) rotateX(0deg)` },
          { transform: `translateZ(${-h}px) rotateX(90deg)` },
        ], { duration: 920, easing: 'cubic-bezier(.7, 0, .2, 1)', fill: 'forwards' });
        girando = a;
        a.onfinish = () => {
          if (girando === a) girando = null;
          pon(caraA, fotos[j]);
          listo(caraA).then(() => a.cancel());
        };
      });
    };
    let i = 0, t = null, inicio = 0, resta = PASO_NAVE, visible = false, sobre = false, arrancada = false;
    const reinicia = () => {
      clearTimeout(t); t = null;
      nave.classList.remove('corre', 'pausa');
      void nave.offsetWidth; // la barra de tiempo vuelve a empezar
      resta = PASO_NAVE;
      if (quieto || !arrancada) return;
      nave.classList.add('corre');
      if (visible && !sobre) { inicio = performance.now(); t = setTimeout(() => selecciona(i + 1), PASO_NAVE); } else nave.classList.add('pausa');
    };
    const para = () => { if (!t) return; clearTimeout(t); t = null; resta -= performance.now() - inicio; nave.classList.add('pausa'); };
    const sigue = () => {
      if (quieto || !visible || sobre || !arrancada) return;
      nave.classList.remove('pausa');
      inicio = performance.now(); clearTimeout(t);
      t = setTimeout(() => selecciona(i + 1), Math.max(60, resta));
    };
    const selecciona = (j, girar = true) => {
      const antes = i;
      i = (j + botones.length) % botones.length;
      botones.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i)));
      textos.forEach((p, x) => { p.classList.toggle('es', x === i); if (x === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
      if (pide) pide.dataset.pide = botones[i].dataset.servicio;
      if (girar && antes !== i) gira(i);
      reinicia();
    };
    selecciona(0, false);
    let intento = null;
    botones.forEach((b, x) => {
      b.addEventListener('click', () => selecciona(x));
      b.addEventListener('focus', () => { if (x !== i) selecciona(x); });
      if (fino) {
        b.addEventListener('pointerenter', () => { clearTimeout(intento); intento = setTimeout(() => { if (x !== i) selecciona(x); }, 170); });
        b.addEventListener('pointerleave', () => clearTimeout(intento));
      }
    });
    lista.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { sobre = true; para(); } });
    lista.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') { sobre = false; sigue(); } });
    vigila(nave, (si) => {
      visible = si;
      if (si && !arrancada) { arrancada = true; reinicia(); }
      else if (si) sigue();
      else para();
    }, '0px 0px -15% 0px', false);
  });

  /* ── 5 · Aseguradoras: la muestra crece hasta el ancho completo al bajar (y se queda) ── */
  const seguro = $('[data-seguro]');
  if (seguro) {
    const titulo = $('[data-lineas]', seguro);
    const palabras = titulo.textContent.trim().split(/\s+/);
    titulo.textContent = '';
    palabras.forEach((p, n) => {
      const mk = document.createElement('span'); mk.className = 'mk';
      const s = document.createElement('span'); s.textContent = p; s.style.setProperty('--n', n);
      mk.append(s); titulo.append(mk);
      if (n < palabras.length - 1) titulo.append(' ');
    });
    if (!quieto) {
      vigila(seguro, () => seguro.classList.add('visto'), '0px 0px -28% 0px');
      const panel = $('[data-crece]', seguro);
      let maxP = 0;
      const crece = () => {
        if (maxP >= 1) return;
        const r = seguro.getBoundingClientRect(), vh = innerHeight;
        const p = limita((vh - r.top) / (vh * .8), 0, 1);
        if (p <= maxP) return;
        maxP = p;
        const e = 1 - Math.pow(1 - p, 3);
        panel.style.setProperty('--s', (.88 + .12 * e).toFixed(4));
      };
      panel.style.setProperty('--s', '.88');
      pasos.push(crece);
    }
  }

  /* ── 6 · Contacto ── */
  const contacto = $('[data-contacto]');
  if (contacto) {
    $$('.campo, .casilla, .btn--enviar', contacto).forEach((el, n) => el.style.setProperty('--t', (.12 + n * .07).toFixed(2) + 's'));
    if (!quieto) vigila(contacto, () => contacto.classList.add('visto'), '0px 0px -22% 0px');
    let enC = false, enP = false;
    vigila(contacto, (si) => { enC = si; enContacto = enC || enP; alScroll(); }, '0px 0px -30% 0px', false);
    vigila($('.pie'), (si) => { enP = si; enContacto = enC || enP; alScroll(); }, '0px', false);
    const mapa = $('.contacto__mapa iframe', contacto);
    const carga = () => { if (mapa.dataset.src) { mapa.src = mapa.dataset.src; delete mapa.dataset.src; } };
    if (captura) carga(); else vigila(mapa, carga, '700px');
  }

  const form = $('[data-form]');
  const comentario = $('#f-comentario');
  let autoTexto = '', escribe = null;
  function err(id, txt) {
    const e = $('#e-' + id); if (e) e.textContent = txt;
    const c = $('#f-' + id); if (c) c.setAttribute('aria-invalid', txt ? 'true' : 'false');
  }
  // «Pedir información» desde un servicio: el comentario se escribe solo (si no lo ha escrito la persona)
  $$('[data-pide]').forEach((a) => a.addEventListener('click', () => {
    const v = a.dataset.pide;
    const nuestro = !comentario.value.trim() || (autoTexto && autoTexto.startsWith(comentario.value));
    if (v && nuestro) {
      autoTexto = 'Quiero información sobre ' + v + '.';
      err('comentario', '');
      clearInterval(escribe);
      if (quieto) comentario.value = autoTexto;
      else {
        comentario.value = '';
        let k = 0;
        const texto = autoTexto;
        setTimeout(() => {
          clearInterval(escribe);
          escribe = setInterval(() => {
            if (autoTexto !== texto) { clearInterval(escribe); return; }
            k += 1; comentario.value = texto.slice(0, k);
            if (k >= texto.length) clearInterval(escribe);
          }, 26);
        }, 650);
      }
    }
    setTimeout(() => $('#f-nombre').focus({ preventScroll: true }), quieto ? 0 : 900);
  }));
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearInterval(escribe);
      if (autoTexto && autoTexto.startsWith(comentario.value) && comentario.value) comentario.value = autoTexto;
      const nombre = $('#f-nombre').value.trim();
      const email = $('#f-email').value.trim();
      err('nombre', nombre ? '' : 'Escribe tu nombre.');
      err('email', !email ? 'Escribe tu correo para poder responderte.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? '' : 'Revisa el correo: falta la @ o el dominio.'));
      err('comentario', comentario.value.trim() ? '' : 'Cuéntanos qué necesitas.');
      err('acepto', $('#f-acepto').checked ? '' : 'Marca la casilla para poder enviar el formulario.');
      const primero = $('[aria-invalid="true"]', form);
      if (primero) { primero.focus(); return; }
      $('[data-hecho-nombre]').textContent = nombre ? ', ' + nombre.split(' ')[0] : '';
      form.classList.add('enviado');
      const hecho = $('[data-hecho]'); hecho.hidden = false; hecho.focus();
    });
    ['nombre', 'email'].forEach((id) => $('#f-' + id).addEventListener('input', () => err(id, '')));
    comentario.addEventListener('input', () => { clearInterval(escribe); autoTexto = ''; err('comentario', ''); });
    $('#f-acepto').addEventListener('change', () => err('acepto', ''));
  }

  /* ── Aviso de cookies ── */
  if (cookies) {
    let guardado = null;
    try { guardado = localStorage.getItem('tv-cookies'); } catch (e) { /* sin almacenamiento */ }
    if (!guardado && !captura) cookies.hidden = false;
    $$('[data-cookie]', cookies).forEach((b) => b.addEventListener('click', () => {
      try { localStorage.setItem('tv-cookies', b.dataset.cookie); } catch (e) { /* sin almacenamiento */ }
      cookies.hidden = true;
      alScroll();
    }));
  }
  alScroll();
})();
