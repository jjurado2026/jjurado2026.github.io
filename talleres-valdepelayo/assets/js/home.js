/* Talleres Valdepelayo · home
   Un gesto por bloque, todo una sola vez y solo con transform/opacity:
   hero (revelado + líneas) · quiénes somos (lámpara de inspección) · cabina (tubos que se encienden + pasada de pintura)
   · naves (elevador + selector) · aseguradoras (piezas que encajan) · contacto (líneas de los campos). */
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

  /* ── 2 · Lámpara de inspección: recorre el texto y cada línea aparece al pasar ── */
  const taller = $('[data-lampara]');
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
      const nombre = $('.pasada__nombre', fila);
      const dist = nombre.offsetWidth + 90;
      const op = { duration: 1100, delay: retraso, easing: 'cubic-bezier(.5, 0, .2, 1)', fill: 'backwards' };
      const a = $('.pasada__pintura', fila).animate([{ transform: `translateX(${-dist}px)` }, { transform: 'translateX(0)' }], op);
      $('.pasada__mano', fila).animate([{ transform: `translateX(${dist}px)` }, { transform: 'translateX(0)' }], op);
      $('.pasada__niebla', fila).animate([
        { opacity: 0, transform: 'translateX(0)' }, { opacity: 1, offset: .1 }, { opacity: .9, offset: .78 }, { opacity: 0, transform: `translateX(${dist}px)` },
      ], { ...op, fill: 'none' });
      return a;
    };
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
    const pon = (j) => {
      i = (j + n) % n;
      botones.forEach((b, x) => b.setAttribute('aria-pressed', String(x === i)));
      fotos.forEach((f, x) => f.classList.toggle('es', x === i));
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
    if (!quieto) vigila(contacto, () => contacto.classList.add('visto'), '0px 0px -25% 0px');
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
