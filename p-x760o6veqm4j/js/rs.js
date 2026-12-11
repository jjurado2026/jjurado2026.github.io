/* Reggae School Madrid, propuesta premium. Un solo script para todas las páginas: cada parte solo actúa si su
   pieza está en la página. Poca animación, por petición del cliente: solo responde a lo que hace el visitante. */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const escritorio = matchMedia('(min-width: 1200px)');
  const enMarco = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  const suave = () => (quieto.matches ? 'auto' : 'smooth');

  /* Dentro de un marco (una vista previa), los enlaces de fuera se abren en otra pestaña */
  if (enMarco) $$('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener'; });

  /* Aviso breve (Área de alumnos y lo que aún no existe) */
  const aviso = $('[data-aviso]');
  let avisoT;
  const avisa = (txt) => {
    if (!aviso) return;
    aviso.textContent = txt;
    aviso.hidden = false;
    clearTimeout(avisoT);
    avisoT = setTimeout(() => { aviso.hidden = true; }, 5200);
  };

  /* Desplegables de la cabecera: en el ordenador se abren al pasar o al pulsar; en el menú del móvil, al pulsar */
  const desps = $$('[data-desp]');
  const abreDesp = (d, si) => {
    d.classList.toggle('abierto', si);
    $('button[aria-controls]', d).setAttribute('aria-expanded', si);
  };
  const cierraDesps = (salvo) => desps.forEach((d) => { if (d !== salvo) abreDesp(d, false); });
  desps.forEach((d) => {
    const b = $('button[aria-controls]', d);
    let t;
    b.addEventListener('click', () => { const si = !d.classList.contains('abierto'); cierraDesps(d); abreDesp(d, si); });
    d.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || !escritorio.matches) return;
      clearTimeout(t);
      t = setTimeout(() => { cierraDesps(d); abreDesp(d, true); }, 90);
    });
    d.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse' || !escritorio.matches) return;
      clearTimeout(t);
      t = setTimeout(() => abreDesp(d, false), 240);
    });
    d.addEventListener('focusout', (e) => { if (escritorio.matches && !d.contains(e.relatedTarget)) abreDesp(d, false); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-desp]')) cierraDesps(); });

  /* Menú del móvil: a pantalla completa; Esc lo cierra y devuelve el foco al botón */
  const cab = $('[data-cab]'), menuB = $('[data-menu]'), menuT = $('[data-menu-t]');
  const menu = (a) => {
    cab.classList.toggle('abierta', a);
    menuB.setAttribute('aria-expanded', a);
    menuT.textContent = a ? 'Cerrar' : 'Menú';
    if (!a) cierraDesps();
  };
  menuB.addEventListener('click', () => menu(!cab.classList.contains('abierta')));
  $$('.cab__nav a').forEach((a) => a.addEventListener('click', () => menu(false)));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const abierto = desps.find((d) => d.classList.contains('abierto'));
    if (abierto && escritorio.matches) { abreDesp(abierto, false); $('button[aria-controls]', abierto).focus(); return; }
    if (cab.classList.contains('abierta')) { menu(false); menuB.focus(); }
  });
  escritorio.addEventListener('change', (m) => { if (m.matches) menu(false); cierraDesps(); });

  $$('[data-pronto]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); avisa(a.dataset.pronto); }));

  /* Vídeos: en la página se ven en una ventana encima; dentro de un marco, en YouTube */
  const vd = $('[data-vd]'), marco = $('[data-vd-marco]'), fuera = $('[data-vd-fuera]');
  let origen = null;
  $$('[data-video]').forEach((b) => b.addEventListener('click', (e) => {
    if (enMarco || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    origen = b;
    const t = b.dataset.videoT || 'Vídeo';
    marco.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${b.dataset.video}?autoplay=1&rel=0" title="${t.replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
    fuera.href = b.href;
    vd.setAttribute('aria-label', t);
    vd.showModal();
  }));
  vd.addEventListener('close', () => { marco.innerHTML = ''; origen?.focus(); });
  $('[data-vd-cerrar]').addEventListener('click', () => vd.close());
  vd.addEventListener('click', (e) => { if (e.target === vd) vd.close(); });

  /* Fotos que se amplían (los estudios): una ventana con la foto grande y su pie */
  const luz = $('[data-luz-d]');
  if (luz) {
    const img = $('img', luz), pie = $('[data-luz-pie]', luz);
    let desde = null;
    $$('[data-luz]').forEach((a) => a.addEventListener('click', (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      desde = a;
      img.src = a.getAttribute('href');
      img.alt = a.dataset.luz;
      pie.textContent = a.dataset.luz;
      luz.showModal();
    }));
    luz.addEventListener('close', () => { img.removeAttribute('src'); desde?.focus(); });
    $('[data-luz-cerrar]', luz).addEventListener('click', () => luz.close());
    luz.addEventListener('click', (e) => { if (e.target === luz) luz.close(); });
  }

  /* Selector (instrumentos, profes): se ve el elegido; el enlace con # de otra página elige y lleva hasta él.
     Sin JS se ven todos, uno debajo de otro */
  $$('[data-sel]').forEach((sel) => {
    const enlaces = $$('a[href^="#"]', sel);
    const paneles = enlaces.map((a) => document.getElementById(a.getAttribute('href').slice(1)));
    const elige = (i) => {
      enlaces.forEach((a, k) => { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      paneles.forEach((p, k) => p && p.classList.toggle('sel-activo', k === i));
    };
    const delHash = () => paneles.findIndex((p) => p && '#' + p.id === decodeURIComponent(location.hash));
    const i0 = delHash();
    elige(i0 >= 0 ? i0 : 0);
    if (i0 >= 0) requestAnimationFrame(() => sel.scrollIntoView({ block: 'start' }));
    enlaces.forEach((a, k) => a.addEventListener('click', (e) => {
      e.preventDefault();
      elige(k);
      history.replaceState(null, '', a.getAttribute('href'));
      if (sel.getBoundingClientRect().top < 0) sel.scrollIntoView({ block: 'start', behavior: suave() });
    }));
    addEventListener('hashchange', () => {
      const i = delHash();
      if (i >= 0) { elige(i); sel.scrollIntoView({ block: 'start', behavior: suave() }); }
    });
  });

  /* Índice de cursos de la portada. En el ordenador cambia al pulsar, con el teclado o cuando el ratón se para
     encima; nunca porque la página se desplace bajo el ratón. En el móvil, cada curso se despliega debajo */
  const botones = $$('[data-curso]');
  if (botones.length) {
    const ancho = matchMedia('(min-width: 700px)');
    const elegir = (b, abrir) => {
      botones.forEach((o) => {
        const si = o === b ? (ancho.matches ? true : abrir) : false;
        o.setAttribute('aria-expanded', si);
        $('#' + o.getAttribute('aria-controls')).hidden = !si;
      });
    };
    let espera, ultScroll = 0, bloqueo = 0, px = null, py = null, movido = false;
    addEventListener('scroll', () => { ultScroll = performance.now(); clearTimeout(espera); }, { passive: true });
    document.addEventListener('pointermove', (e) => {
      movido = px !== null && (Math.abs(e.screenX - px) > 2 || Math.abs(e.screenY - py) > 2);
      px = e.screenX; py = e.screenY;
    }, { capture: true, passive: true });
    botones.forEach((b) => {
      b.addEventListener('click', () => elegir(b, ancho.matches ? true : b.getAttribute('aria-expanded') !== 'true'));
      b.addEventListener('pointermove', (e) => {
        if (e.pointerType !== 'mouse' || !ancho.matches || !movido) return;
        const t = performance.now();
        if (t - ultScroll < 250 || t < bloqueo || b.getAttribute('aria-expanded') === 'true') return;
        clearTimeout(espera);
        espera = setTimeout(() => elegir(b, true), 140);
      });
      b.addEventListener('pointerleave', () => clearTimeout(espera));
      b.addEventListener('focus', () => { if (ancho.matches && b.matches(':focus-visible')) elegir(b, true); });
    });
    ancho.addEventListener('change', () => elegir(botones.find((b) => b.getAttribute('aria-expanded') === 'true') || botones[0], true));
    $$('[data-ir-curso]').forEach((a) => a.addEventListener('click', (e) => {
      const b = botones.find((o) => o.dataset.curso === a.dataset.irCurso);
      if (!b) return;
      bloqueo = performance.now() + 1200;
      clearTimeout(espera);
      elegir(b, true);
      if (!ancho.matches) {
        e.preventDefault();
        b.closest('h3').scrollIntoView({ behavior: suave(), block: 'start' });
      }
      setTimeout(() => b.focus({ preventScroll: true }), 0);
    }));
  }

  /* Titulares a medida: desde 700 px, los títulos de página, cada línea de los carteles y los nombres grandes
     llenan su medida, como en un cartel de imprenta */
  const ajustables = [...$$('.cartel__l'), ...$$('[data-ajusta]')];
  if (ajustables.length) {
    const ancho = matchMedia('(min-width: 700px)');
    const ajusta = () => {
      ajustables.forEach((l) => { l.style.fontSize = ''; });
      if (!ancho.matches) return;
      for (let paso = 0; paso < 2; paso++) {
        ajustables.forEach((l) => {
          const iw = l.firstElementChild.getBoundingClientRect().width, w = l.clientWidth;
          if (!iw || !w) return;
          l.style.fontSize = (parseFloat(getComputedStyle(l).fontSize) * w / iw * .996).toFixed(2) + 'px';
        });
      }
    };
    let ultW = 0;
    new ResizeObserver(() => {
      const w = document.documentElement.clientWidth;
      if (w !== ultW) { ultW = w; ajusta(); }
    }).observe(document.documentElement);
    if (document.fonts) document.fonts.ready.then(ajusta);
    addEventListener('rs:ajusta', ajusta);
  }

  /* Opiniones: la frase de cada reseña a la vista y la reseña entera al pulsar; sin JS, todo abierto */
  $$('[data-resena]').forEach((b) => {
    const q = $('#' + b.getAttribute('aria-controls'));
    q.hidden = true;
    b.hidden = false;
    b.addEventListener('click', () => {
      const abre = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', abre);
      q.hidden = !abre;
      b.textContent = abre ? 'Ocultar la reseña' : 'Leer la reseña';
    });
  });

  /* Opiniones: se ven las primeras y el resto con un botón */
  const voces = $('.voces'), vocesB = $('[data-voces]');
  vocesB?.addEventListener('click', () => {
    const todas = $$('.voz', voces);
    const vistas = todas.filter((v) => v.getClientRects().length).length;
    voces.classList.add('abiertas');
    const sig = todas[vistas];
    if (sig) { sig.tabIndex = -1; sig.focus(); }
  });

  /* Errores de un formulario: el mensaje, aria-invalid y aria-describedby */
  const errorDe = (form) => (k, si) => {
    const e = $(`[data-error="${k}"]`, form);
    if (e) e.hidden = !si;
    $$(`[name="${k}"]`, form).forEach((i) => {
      if (si) { i.setAttribute('aria-invalid', 'true'); if (e) i.setAttribute('aria-describedby', e.id); }
      else { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); }
    });
  };
  const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const params = new URLSearchParams(location.search);

  /* Reserva en tres pasos (portada). Desde otra página llega con ?instrumento= o ?frecuencia= ya marcado */
  const form = $('[data-form]');
  if (form) {
    const pasos = $$('[data-paso]', form);
    const txt = $('[data-paso-txt]'), atras = $('[data-atras]'), sig = $('[data-sig]'), enviar = $('[data-enviar]');
    const err = errorDe(form);
    let paso = 1;
    const mostrar = (n) => {
      paso = n;
      pasos.forEach((p) => { p.hidden = Number(p.dataset.paso) !== n; });
      txt.textContent = `Paso ${n} de 3`;
      atras.hidden = n === 1; sig.hidden = n === 3; enviar.hidden = n !== 3;
    };
    const valido = (n) => {
      const fallos = [];
      const marca = (k, ok) => { err(k, !ok); if (!ok) fallos.push(k); };
      const elegido = (k) => !!form.querySelector(`[name="${k}"]:checked`);
      if (n === 1) marca('instrumento', elegido('instrumento'));
      if (n === 2) marca('modalidad', elegido('modalidad'));
      if (n === 3) {
        marca('nombre', !!form.nombre.value.trim());
        marca('email', emailOk(form.email.value.trim()));
        marca('rgpd', form.rgpd.checked);
      }
      if (fallos.length) form.querySelector(`[name="${fallos[0]}"]`)?.focus();
      return !fallos.length;
    };
    const primero = () => pasos[paso - 1].querySelector('input')?.focus();
    sig.addEventListener('click', () => { if (valido(paso)) { mostrar(paso + 1); primero(); } });
    atras.addEventListener('click', () => { mostrar(paso - 1); primero(); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (paso < 3) { sig.click(); return; }
      if (!valido(3)) return;
      pasos.forEach((p) => { p.hidden = true; });
      $('[data-botones]').hidden = true;
      const ok = $('[data-ok]'); ok.hidden = false; ok.focus();
    });
    const marcar = (name, value) => {
      const i = [...form.querySelectorAll(`[name="${name}"]`)].find((o) => o.value.toLowerCase() === String(value).toLowerCase());
      if (i) { i.checked = true; err(name, false); }
    };
    $$('[data-prueba]').forEach((a) => a.addEventListener('click', () => marcar('instrumento', a.dataset.prueba)));
    $$('[data-frecuencia]').forEach((a) => a.addEventListener('click', () => marcar('frecuencia', a.dataset.frecuencia)));
    if (params.get('instrumento')) marcar('instrumento', params.get('instrumento'));
    if (params.get('frecuencia')) marcar('frecuencia', params.get('frecuencia'));
    form.addEventListener('change', (e) => {
      const i = e.target;
      if (i.type === 'radio' || (i.type === 'checkbox' && i.checked)) err(i.name, false);
    });
    form.addEventListener('input', (e) => {
      const i = e.target;
      if (i.getAttribute('aria-invalid') !== 'true') return;
      if (i.name === 'nombre' && i.value.trim()) err('nombre', false);
      if (i.name === 'email' && emailOk(i.value.trim())) err('email', false);
    });
  }

  /* Formulario de contacto: obligatorios, sin envío real (es la propuesta); el curso puede llegar en la dirección */
  const fc = $('[data-contacto]');
  if (fc) {
    const err = errorDe(fc);
    const sel = fc.instrumento;
    const pedido = params.get('instrumento');
    if (pedido) {
      const o = [...sel.options].find((x) => x.value.toLowerCase() === pedido.toLowerCase());
      if (o) sel.value = o.value;
    }
    fc.addEventListener('submit', (e) => {
      e.preventDefault();
      const fallos = [];
      const marca = (k, ok) => { err(k, !ok); if (!ok) fallos.push(k); };
      marca('nombre', !!fc.nombre.value.trim());
      marca('email', emailOk(fc.email.value.trim()));
      marca('instrumento', !!sel.value);
      marca('rgpd', fc.rgpd.checked);
      if (fallos.length) { fc.querySelector(`[name="${fallos[0]}"]`).focus(); return; }
      $$('[data-campos]', fc).forEach((c) => { c.hidden = true; });
      const ok = $('[data-ok]', fc); ok.hidden = false; ok.focus();
    });
    fc.addEventListener('input', (e) => {
      const i = e.target;
      if (i.getAttribute('aria-invalid') !== 'true') return;
      if (i.name === 'nombre' && i.value.trim()) err('nombre', false);
      if (i.name === 'email' && emailOk(i.value.trim())) err('email', false);
    });
    fc.addEventListener('change', (e) => {
      const i = e.target;
      if (i.name === 'instrumento' && i.value) err('instrumento', false);
      if (i.name === 'rgpd' && i.checked) err('rgpd', false);
    });
  }

  /* Tienda: filtros por tipo de producto */
  const filtros = $$('[data-filtro]');
  if (filtros.length) {
    const productos = $$('[data-cat]');
    const cuenta = $('[data-cuenta]');
    filtros.forEach((b) => b.addEventListener('click', () => {
      const f = b.dataset.filtro;
      filtros.forEach((o) => o.setAttribute('aria-pressed', o === b));
      let n = 0;
      productos.forEach((p) => { const si = f === 'todo' || p.dataset.cat === f; p.hidden = !si; if (si) n++; });
      if (cuenta) cuenta.textContent = n === 1 ? '1 producto' : `${n} productos`;
    }));
  }

  /* Aviso de cookies: aceptar y rechazar al mismo nivel; la elección se guarda y se puede cambiar desde la
     política. En WordPress, Google Analytics solo se carga si es «aceptadas» (aquí no hay analíticas) */
  const avisoC = $('[data-cookies]');
  if (avisoC) {
    const CLAVE = 'rsm-cookies';
    const leer = () => { try { return localStorage.getItem(CLAVE); } catch (e) { return null; } };
    const estado = $$('[data-cookies-estado]');
    const pinta = () => estado.forEach((e) => { e.textContent = { aceptadas: 'analíticas aceptadas', rechazadas: 'analíticas rechazadas' }[leer()] || 'sin elegir'; });
    const abre = (si) => { avisoC.hidden = !si; document.body.classList.toggle('cookies-abierto', si); };
    const guarda = (v) => { try { localStorage.setItem(CLAVE, v); } catch (e) { /* sin almacenamiento: no se recuerda */ } abre(false); pinta(); };
    $('[data-cookies-aceptar]', avisoC).addEventListener('click', () => guarda('aceptadas'));
    $('[data-cookies-rechazar]', avisoC).addEventListener('click', () => guarda('rechazadas'));
    $$('[data-cookies-abrir]').forEach((b) => b.addEventListener('click', () => { abre(true); $('[data-cookies-aceptar]', avisoC).focus(); }));
    pinta();
    if (!leer()) abre(true);
  }

  /* Barra de reserva del móvil: aparece cuando no hay a la vista ningún botón de reserva ni el pie */
  const barra = $('[data-barra]');
  if (barra && 'IntersectionObserver' in window) {
    const vistos = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((x) => { if (x.isIntersecting) vistos.add(x.target); else vistos.delete(x.target); });
      barra.classList.toggle('ver', vistos.size === 0);
    });
    $$('[data-sin-barra]').forEach((el) => io.observe(el));
  }
})();
