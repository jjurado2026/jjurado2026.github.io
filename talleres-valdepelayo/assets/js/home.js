/* Talleres Valdepelayo · home
   Un gesto por bloque, todo una sola vez y solo con transform/opacity:
   hero (revelado + líneas) · quiénes somos (lámpara de inspección) · cabina (tubos que se encienden + pasada de pintura)
   · naves (elevador + selector) · aseguradoras (piezas que encajan) · contacto (título pintado + líneas).
   Siempre en marcha, a velocidad constante: la cinta de servicios, la luz de los botones principales y la del foco. */
(() => {
  const d = document.documentElement;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = d.classList.contains('quieto');
  const captura = d.classList.contains('captura');
  const tactil = matchMedia('(hover: none)').matches;
  window.TV = true;

  const vigila = (el, cb, rootMargin = '0px 0px -18% 0px', una = true) => {
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { cb(true, e); if (una) io.unobserve(e.target); } else if (!una) cb(false, e);
    }), { rootMargin });
    io.observe(el);
    return io;
  };

  /* ── Cabecera: fondo sólido al dejar el borde de arriba ── */
  const cab = $('[data-cab]');
  const hero = $('[data-hero]');
  const barra = $('[data-barra]');
  const cookies = $('[data-cookies]');
  let enContacto = false;
  let tick = false;
  const alScroll = () => {
    tick = false;
    const y = scrollY;
    cab.classList.toggle('cab--solida', y > 24);
    if (barra) {
      const pasado = y > hero.offsetHeight * .8;
      const ve = pasado && !enContacto && (!cookies || cookies.hidden) && !d.classList.contains('menu-abierto');
      barra.classList.toggle('ve', ve);
    }
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(alScroll); } }, { passive: true });
  alScroll();

  /* ── Menú del móvil ── */
  const abrir = $('[data-abrir]');
  const movil = $('[data-movil]');
  const txtAbrir = $('.cab__abrir-txt');
  const menu = (si) => {
    movil.hidden = !si;
    abrir.setAttribute('aria-expanded', String(si));
    txtAbrir.textContent = si ? 'Cerrar' : 'Menú';
    d.classList.toggle('menu-abierto', si);
    d.style.overflow = si ? 'hidden' : '';
    alScroll();
  };
  abrir.addEventListener('click', () => menu(movil.hidden));
  $$('a', movil).forEach((a) => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !movil.hidden) { menu(false); abrir.focus(); } });
  matchMedia('(min-width: 1241px)').addEventListener('change', (m) => { if (m.matches) menu(false); });

  /* ── Luz que recorre el borde de las llamadas principales: ruta medida, velocidad constante ── */
  const luces = $$('.btn--luz');
  const trazaLuces = () => luces.forEach((b) => {
    const w = b.clientWidth, h = b.clientHeight, e = -.75, r = 4;
    const L = e, T = e, R = w - e, B = h - e;
    const ruta = `M ${L + r} ${T} H ${R - r} A ${r} ${r} 0 0 1 ${R} ${T + r} V ${B - r} A ${r} ${r} 0 0 1 ${R - r} ${B} H ${L + r} A ${r} ${r} 0 0 1 ${L} ${B - r} V ${T + r} A ${r} ${r} 0 0 1 ${L + r} ${T} Z`;
    b.style.setProperty('--ruta', `path("${ruta}")`);
    b.style.setProperty('--vuelta', ((2 * (w + h)) / 115).toFixed(2) + 's');
  });
  if (!quieto) {
    luces.forEach((b) => {
      const caja = $('.btn__luz', b);
      for (let k = 0; k < 12; k++) { const i = document.createElement('i'); i.style.setProperty('--k', k); caja.append(i); }
    });
    trazaLuces();
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(trazaLuces, 150); });
    if (document.fonts) document.fonts.ready.then(trazaLuces);
  }
  const cinta = $('[data-cinta]');
  if (cinta && !quieto) {
    const ritmo = () => cinta.style.setProperty('--cinta', ($('.cinta__grupo', cinta).offsetWidth / 62).toFixed(1) + 's');
    ritmo();
    if (document.fonts) document.fonts.ready.then(ritmo);
    // fuera de la vista no gasta; con el dedo, un toque la para y otro la sigue
    vigila(cinta, (si) => cinta.classList.toggle('lejos', !si), '0px', false);
    cinta.addEventListener('click', () => cinta.classList.toggle('parada'));
  }

  /* ── 1 · Hero ── */
  $$('.hero .linea').forEach((l, n) => l.style.setProperty('--n', n));
  if (!quieto) {
    const img = $('.hero__foto img');
    const lista = () => requestAnimationFrame(() => hero.classList.add('lista'));
    let hecho = false;
    const una = () => { if (!hecho) { hecho = true; lista(); } };
    if (img.complete) una(); else { img.addEventListener('load', una, { once: true }); img.addEventListener('error', una, { once: true }); }
    setTimeout(una, 1200);
  }

  /* ── 2 · Lámpara de inspección: recorre el texto; el titular sube palabra a palabra ── */
  const taller = $('[data-lampara]');
  const h1 = $('[data-palabras]');
  if (h1 && !quieto) {
    const palabras = h1.textContent.trim().split(/\s+/);
    h1.textContent = '';
    palabras.forEach((p, n) => {
      const w = document.createElement('span'); w.className = 'w';
      const i = document.createElement('span'); i.textContent = p; i.style.setProperty('--n', n);
      w.append(i); h1.append(w);
      if (n < palabras.length - 1) h1.append(' ');
    });
  }
  /* El foco: la lámpara pasa una vez por las piezas al llegar; luego sigue al cursor (en el móvil, al tocar) */
  const foco = $('[data-foco]');
  if (foco && !quieto) {
    const img = $('.foco__img', foco), lamp = $('.foco__lampara', foco), disco = $('.foco__disco', foco);
    const barrido = () => {
      const W = disco.offsetWidth;
      lamp.animate([
        { opacity: 0, transform: `translate(${-W * .42}px, ${W * .08}px)` },
        { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 },
        { opacity: 0, transform: `translate(${W * .42}px, ${-W * .06}px)` },
      ], { duration: 1900, easing: 'cubic-bezier(.45, 0, .25, 1)' });
    };
    vigila(foco, () => setTimeout(barrido, 1100), '0px 0px -30% 0px');
    if (!tactil) {
      let ox = 0, oy = 0, tx = 0, ty = 0, dentro = false, corre = 0;
      const paso = () => {
        ox += (tx - ox) * .12; oy += (ty - oy) * .12;
        img.style.transform = `translate3d(${(-ox * 10).toFixed(2)}px, ${(-oy * 10).toFixed(2)}px, 0)`;
        lamp.style.transform = `translate(${(ox * disco.offsetWidth * .36).toFixed(1)}px, ${(oy * disco.offsetWidth * .36).toFixed(1)}px)`;
        if (dentro || Math.abs(tx - ox) + Math.abs(ty - oy) > .002) corre = requestAnimationFrame(paso); else corre = 0;
      };
      foco.addEventListener('pointermove', (e) => {
        const b = disco.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - b.left) / b.width * 2 - 1));
        ty = Math.max(-1, Math.min(1, (e.clientY - b.top) / b.height * 2 - 1));
        if (!corre) corre = requestAnimationFrame(paso);
      });
      foco.addEventListener('pointerenter', () => { dentro = true; lamp.style.transition = 'opacity .4s ease'; lamp.style.opacity = '1'; });
      foco.addEventListener('pointerleave', () => { dentro = false; tx = 0; ty = 0; lamp.style.opacity = '0'; if (!corre) corre = requestAnimationFrame(paso); });
    } else {
      foco.addEventListener('click', barrido);
    }
  }
  if (taller && !quieto) {
    vigila(taller, () => {
      const col = $('.taller__texto', taller);
      const lamp = $('.lampara', col);
      const H = col.offsetHeight;
      const T = 1500;
      $$('[data-l]', col).forEach((el) => {
        const p = (el.offsetTop + el.offsetHeight * .3) / H;
        el.style.setProperty('--t', (Math.max(0, p) * T * .82 / 1000).toFixed(2) + 's');
      });
      lamp.animate([
        { opacity: 0, transform: 'translateY(-6px)' },
        { opacity: 1, offset: .08 },
        { opacity: 1, offset: .86 },
        { opacity: 0, transform: `translateY(${H + 6}px)` },
      ], { duration: T, easing: 'cubic-bezier(.45, 0, .3, 1)' });
      taller.classList.add('visto');
    }, '0px 0px -30% 0px');
  }

  /* ── 3 · La cabina: dos parpadeos de tubo y la sala se enciende; después, cada servicio se pinta ── */
  const cabina = $('[data-cabina]');
  if (cabina) {
    const filas = $$('[data-pasada]', cabina);
    let encendida = quieto;
    const esperando = new Set();
    const pinta = (fila, retraso = 0) => {
      if (fila.classList.contains('pintada')) return;
      fila.classList.add('pintada');
      const nombre = fila.matches('.pasada__nombre') ? fila : $('.pasada__nombre', fila);
      const dist = nombre.offsetWidth + 90;
      const op = { duration: 1100, delay: retraso, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' };
      const a = $('.pasada__pintura', fila).animate([{ transform: `translateX(${-dist}px)` }, { transform: 'translateX(0)' }], op);
      $('.pasada__mano', fila).animate([{ transform: `translateX(${dist}px)` }, { transform: 'translateX(0)' }], op);
      $('.pasada__niebla', fila).animate([
        { opacity: 0, transform: 'translateX(0)' }, { opacity: 1, offset: .1 }, { opacity: .9, offset: .78 }, { opacity: 0, transform: `translateX(${dist}px)` },
      ], { ...op, fill: 'none' });
      fila._pintando = a.finished.catch(() => {}).then(() => { fila._pintando = null; });
      return a;
    };
    window.TVpinta = pinta;
    /* Pasada de barniz: un brillo de oro recorre el nombre ya pintado (cursor encima o, en el móvil, al cruzar el centro) */
    const barniz = (fila) => {
      if (!fila.classList.contains('pintada') || fila.dataset.brilla) return;
      if (fila._pintando) { if (!fila._espera) { fila._espera = 1; fila._pintando.then(() => { fila._espera = 0; setTimeout(() => barniz(fila), 120); }); } return; }
      const nombre = $('.pasada__nombre', fila), capa = $('.pasada__barniz', fila), brillo = $('.pasada__brillo', fila);
      const W = nombre.offsetWidth, banda = capa.offsetWidth;
      brillo.style.setProperty('--w', W + 'px');
      fila.dataset.brilla = '1';
      const op = { duration: 950, easing: 'cubic-bezier(.45, 0, .3, 1)' };
      capa.animate([{ opacity: 0, transform: `translateX(${-banda}px)` }, { opacity: 1, offset: .12 }, { opacity: 1, offset: .86 }, { opacity: 0, transform: `translateX(${W}px)` }], op)
        .finished.then(() => { delete fila.dataset.brilla; });
      brillo.animate([{ transform: `translateX(${banda}px)` }, { transform: `translateX(${-W}px)` }], op);
    };
    if (!quieto) filas.forEach((f) => {
      if (!tactil) f.addEventListener('pointerenter', () => barniz(f));
      else vigila(f, (si) => { if (si) setTimeout(() => barniz(f), 150); }, '-44% 0px -44% 0px', false);
    });
    /* Los tubos del techo parpadean cada uno a su aire y se quedan encendidos */
    const tubos = $$('.tubo', cabina);
    const parpadeo = () => tubos.forEach((t, n) => {
      if (!t.animate) return;
      try {
        t.animate([
          { opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: .1, offset: .18 }, { opacity: .95, offset: .3 }, { opacity: 0, offset: .4 + n % 2 * .05 },
          { opacity: 1, offset: .55 }, { opacity: .55, offset: .66 }, { opacity: 1 },
        ], { duration: 620 + (n * 137) % 260, delay: (n * 83) % 170, easing: 'linear', fill: 'backwards', pseudoElement: '::after' });
      } catch (e) {}
    });
    let libre = 0;
    const enCola = (fila) => {
      const ahora = performance.now();
      const r = Math.max(0, libre - ahora);
      libre = ahora + r + 380;
      pinta(fila, r);
    };
    // las filas que entran a la vez se pintan en orden de lectura, de arriba abajo
    const juntas = new Set(); let marco = 0;
    const aLaCola = (fila) => {
      juntas.add(fila);
      if (!marco) marco = requestAnimationFrame(() => { marco = 0; filas.filter((x) => juntas.has(x)).forEach(enCola); juntas.clear(); });
    };
    if (!quieto) {
      filas.forEach((f) => vigila(f, () => { if (encendida) aLaCola(f); else esperando.add(f); }, '0px 0px -16% 0px'));
      vigila(cabina, () => {
        $('.cabina__apagon', cabina).animate([
          { opacity: 1 }, { opacity: .08, offset: .13 }, { opacity: .82, offset: .22 }, { opacity: .2, offset: .4 }, { opacity: .62, offset: .5 }, { opacity: 0 },
        ], { duration: 720, easing: 'linear' });
        parpadeo();
        cabina.classList.add('encendida');
        encendida = true;
        setTimeout(() => { filas.filter((f) => esperando.has(f)).forEach(enCola); esperando.clear(); }, 520);
      }, '0px 0px -40% 0px');
    } else {
      filas.forEach((f) => f.classList.add('pintada'));
      cabina.classList.add('encendida');
    }
    // En pantallas táctiles, el filete de oro de cada servicio se enciende al cruzar el centro
    if (tactil) filas.forEach((f) => vigila(f, (si) => f.classList.toggle('cruza', si), '-46% 0px -46% 0px', false));
  }

  /* ── 4 · Naves: cada servicio cambia la foto; pasan solos (con barra de tiempo) mientras se ven ── */
  const PASO = 5200;
  $$('[data-nave]').forEach((nave, k) => {
    const botones = $$('.nave__lista button', nave);
    const fotos = $$('.nave__fotos img', nave);
    const textos = $$('.nave__textos p', nave);
    const n = botones.length;
    nave.style.setProperty('--paso', PASO + 'ms');
    let i = 0, t = null, inicio = 0, resta = PASO, visible = false, sobre = false, arrancada = false;
    const pide = $('[data-pide-nave]', nave);
    const pon = (j) => {
      const antes = i;
      i = (j + n) % n;
      botones.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i)));
      if (antes !== i && fotos[antes].classList.contains('es')) {
        const f = fotos[antes]; f.classList.add('sale');
        clearTimeout(f._sale); f._sale = setTimeout(() => f.classList.remove('sale'), 900);
      }
      fotos.forEach((f, x) => { f.classList.toggle('es', x === i); if (x === i) { f.classList.remove('sale'); clearTimeout(f._sale); } });
      if (pide) pide.dataset.pide = botones[i].dataset.servicio;
      textos.forEach((p, x) => { p.classList.toggle('es', x === i); if (x === i) p.removeAttribute('aria-hidden'); else p.setAttribute('aria-hidden', 'true'); });
    };
    const para = () => { clearTimeout(t); t = null; if (nave.classList.contains('corre')) resta -= performance.now() - inicio; nave.classList.add('pausa'); };
    const sigue = () => {
      if (quieto || !visible || sobre || !arrancada) return;
      nave.classList.remove('pausa');
      if (!nave.classList.contains('corre')) { nave.classList.add('corre'); resta = PASO; }
      inicio = performance.now();
      clearTimeout(t);
      t = setTimeout(() => { reinicia(i + 1); }, Math.max(60, resta));
    };
    const reinicia = (j) => {
      clearTimeout(t); t = null;
      pon(j);
      nave.classList.remove('corre', 'pausa');
      void nave.offsetWidth; // vuelve a empezar la barra
      resta = PASO;
      if (!quieto && arrancada) { nave.classList.add('corre'); if (visible && !sobre) { inicio = performance.now(); t = setTimeout(() => reinicia(i + 1), PASO); } else nave.classList.add('pausa'); }
    };
    pon(0);
    botones.forEach((b, x) => {
      b.addEventListener('click', () => reinicia(x));
      if (!tactil) b.addEventListener('pointermove', () => { if (x !== i) reinicia(x); });
      b.addEventListener('focus', () => { if (x !== i) reinicia(x); });
    });
    if (!tactil) {
      const lista = $('.nave__lista', nave);
      lista.addEventListener('pointerenter', () => { sobre = true; para(); });
      lista.addEventListener('pointerleave', () => { sobre = false; sigue(); });
    }
    nave.addEventListener('focusin', () => { sobre = true; para(); });
    nave.addEventListener('focusout', (e) => { if (!nave.contains(e.relatedTarget)) { sobre = false; sigue(); } });
    if (!quieto) {
      vigila(nave, (si) => {
        visible = si;
        if (si && !arrancada) { setTimeout(() => { arrancada = true; reinicia(i); }, 900 + k * 2600); return; }
        si ? sigue() : para();
      }, '0px', false);
    }
  });
  const naves = $('.naves');
  if (naves && !quieto) vigila(naves, () => naves.classList.add('visto'), '0px 0px -22% 0px');

  /* ── 5 · Aseguradoras: el titular se ensambla palabra a palabra ── */
  const seguro = $('[data-seguro]');
  if (seguro) {
    const titulo = $('[data-piezas]', seguro);
    const palabras = titulo.textContent.trim().split(/\s+/);
    titulo.setAttribute('aria-label', titulo.textContent.trim());
    titulo.textContent = '';
    palabras.forEach((p, n) => {
      const s = document.createElement('span');
      s.className = 'pieza'; s.textContent = p; s.setAttribute('aria-hidden', 'true');
      s.style.setProperty('--n', n); s.style.setProperty('--x', (n % 2 ? 34 : -34) + 'px');
      titulo.append(s);
      if (n < palabras.length - 1) titulo.append(' ');
    });
    if (!quieto) vigila(seguro, () => seguro.classList.add('visto'), '0px 0px -30% 0px');
  }

  /* ── 6 · Contacto: líneas de los campos, mapa bajo demanda, formulario ── */
  const contacto = $('[data-contacto]');
  if (contacto) {
    $$('.campo__linea', contacto).forEach((l, n) => l.style.setProperty('--t', (.15 + n * .09).toFixed(2) + 's'));
    $$('.contacto__datos > div', contacto).forEach((l, n) => l.style.setProperty('--t', (.45 + n * .12).toFixed(2) + 's'));
    const titulo = $('[data-pinta].contacto__titulo', contacto);
    if (quieto) { if (titulo) titulo.classList.add('pintada'); }
    else vigila(contacto, () => { contacto.classList.add('visto'); if (titulo && window.TVpinta) window.TVpinta(titulo, 150); }, '0px 0px -25% 0px');
    let enC = false, enP = false;
    vigila(contacto, (si) => { enC = si; enContacto = enC || enP; alScroll(); }, '0px 0px -30% 0px', false);
    vigila($('.pie'), (si) => { enP = si; enContacto = enC || enP; alScroll(); }, '0px', false);
    const mapa = $('.contacto__mapa iframe');
    const carga = () => { if (mapa.dataset.src) { mapa.src = mapa.dataset.src; delete mapa.dataset.src; } };
    if (captura) carga(); else vigila(mapa, carga, '700px');
  }

  const form = $('[data-form]');
  const comentario = $('#f-comentario');
  let autoTexto = '';
  $$('[data-pide]').forEach((a) => a.addEventListener('click', () => {
    const v = a.dataset.pide;
    if (v && (!comentario.value.trim() || comentario.value === autoTexto)) {
      autoTexto = 'Quiero información sobre ' + v + '.';
      comentario.value = autoTexto;
      err('comentario', '');
    }
    setTimeout(() => $('#f-nombre').focus({ preventScroll: true }), quieto ? 0 : 850);
  }));
  function err(id, txt) {
    const e = $('#e-' + id); if (e) e.textContent = txt;
    const c = $('#f-' + id); if (c) c.setAttribute('aria-invalid', txt ? 'true' : 'false');
  }
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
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
    comentario.addEventListener('input', () => err('comentario', ''));
    $('#f-acepto').addEventListener('change', () => err('acepto', ''));
  }

  /* ── Aviso de cookies ── */
  if (cookies) {
    let guardado = null;
    try { guardado = localStorage.getItem('tv-cookies'); } catch (e) {}
    if (!guardado && !captura) cookies.hidden = false;
    $$('[data-cookie]', cookies).forEach((b) => b.addEventListener('click', () => {
      try { localStorage.setItem('tv-cookies', b.dataset.cookie); } catch (e) {}
      cookies.hidden = true;
      alScroll();
    }));
    alScroll();
  }
})();
