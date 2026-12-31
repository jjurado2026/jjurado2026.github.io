(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* Cabecera: toma el color de la sección que tiene debajo */
  const cab = $('#cab'), abrir = $('#abrir'), temas = $$('[data-tema]');
  const nav = $('#menu'), enlaces = $$('a', nav), capa = document.createElement('span'), punto = $('.logo__punto', cab);
  capa.className = 'cab__capa'; capa.setAttribute('aria-hidden', 'true');
  capa.innerHTML = enlaces.map(a => `<span>${a.textContent}</span>`).join('');
  nav.append(capa);
  const destinos = enlaces.map(a => $(a.hash));
  let activo = -1, enBloque = null, viaje = null;
  const recorte = i => {
    const W = nav.offsetWidth, a = enlaces[i];
    return [a.offsetLeft + (a.offsetLeft ? 0 : 4), W - a.offsetLeft - a.offsetWidth + (i === enlaces.length - 1 ? 4 : 0)];
  };
  const inset = ([l, r]) => `inset(4px ${r}px 4px ${l}px round 9px)`;
  /* El bloque se estira hasta el enlace nuevo y luego suelta el anterior */
  const moverBloque = i => {
    if (i === enBloque) return;
    const antes = enBloque; enBloque = i;
    if (!nav.offsetWidth || getComputedStyle(capa).display === 'none') return;
    const ya = getComputedStyle(capa).clipPath, a = antes >= 0 && antes !== null ? recorte(antes) : null, W = nav.offsetWidth;
    let fin, pasos;
    if (i < 0) { const c = a[0] + (W - a[1] - a[0]) / 2; fin = inset([c, W - c]); pasos = [ya, fin]; }
    else {
      const b = recorte(i); fin = inset(b);
      pasos = a ? [ya, inset([Math.min(a[0], b[0]), Math.min(a[1], b[1])]), fin] : [inset([(b[0] + W - b[1]) / 2, W - (b[0] + W - b[1]) / 2]), fin];
    }
    /* Recogido del todo se apaga: un recorte sin ancho todavía deja una raya de un píxel */
    viaje?.cancel(); capa.style.clipPath = fin; capa.style.opacity = i < 0 ? 0 : 1;
    if (!quieto) viaje = capa.animate(pasos.map((x, k) => ({ clipPath: x, opacity: i < 0 && k ? 0 : 1 })), { duration: pasos.length > 2 ? 460 : 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  };
  /* El punto del logo da un salto cada vez que se cambia de sección */
  const saltar = (p, alto = 230) => quieto || p.animate([
    { transform: 'none', easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: 'scale(1.25,.7)', offset: .14, easing: 'cubic-bezier(.23,1,.32,1)' },
    { transform: `translateY(-${alto}%) scale(.92,1.1)`, offset: .5, easing: 'cubic-bezier(.55,0,.8,.4)' }, { transform: 'scale(1.3,.65)', offset: .82, easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: 'none' }], { duration: 620 });
  const situar = () => {
    const y = innerHeight * .42;
    let n = destinos.findIndex(d => { const r = d.getBoundingClientRect(); return r.top <= y && r.bottom > y; });
    if (n < 0) { const r = $('#demo').getBoundingClientRect(); if (r.top <= y && r.bottom > y) n = 0; }
    if (n === activo) return;
    activo = n;
    enlaces.forEach((a, i) => i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (!nav.matches(':hover')) moverBloque(n);
    if (n >= 0) saltar(punto);
  };
  if (matchMedia('(hover: hover)').matches) {
    enlaces.forEach((a, i) => a.addEventListener('pointerenter', () => moverBloque(i)));
    nav.addEventListener('pointerleave', () => moverBloque(activo));
    $('.cab__logo').addEventListener('pointerenter', () => saltar(punto));
  }
  const pintarCab = () => {
    const linea = cab.offsetHeight / 2;
    const s = temas.find(t => { const r = t.getBoundingClientRect(); return r.top <= linea && r.bottom > linea; });
    if (s && cab.dataset.tema !== s.dataset.tema) cab.dataset.tema = s.dataset.tema;
    cab.toggleAttribute('data-arriba', scrollY < 8);
    situar();
  };
  const menu = ver => {
    cab.classList.toggle('menu', ver);
    abrir.setAttribute('aria-expanded', ver);
    document.documentElement.style.overflow = ver ? 'hidden' : '';
    if (ver) saltar(punto);
  };
  abrir.addEventListener('click', () => menu(!cab.classList.contains('menu')));
  cab.addEventListener('click', e => { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && cab.classList.contains('menu')) { menu(false); abrir.focus(); } });
  matchMedia('(min-width: 1121px)').addEventListener('change', () => menu(false));

  /* Un lunes: el scroll es el paso del día */
  const lunes = $('.lunes'), col = $('#dia'), tareas = $$('.tarea', col), num = $('#cuenta'), numTxt = $('#cuentaTxt');
  const TUYA = tareas.findIndex(t => t.classList.contains('tarea--tuya'));
  const caras = tareas.map(t => [$('.mano', t), $('.ia', t)]);
  const fin = $('.tuya__fin');
  if (!quieto) fin.innerHTML = fin.textContent.split(' ').map((w, i) => `<span style="transition-delay:${i * 35}ms">${w}</span>`).join(' ');
  const medio = $('.tuya__medio'), base = $('.tuya__base');
  let Hm = 0, Hi = 0, hueco = 8, total = 0, alta = 0, visto = -1, meta = 0, ahora = 0, vivo = false, cuenta = 8;

  let estatico = false, largo = 1;
  const PASOS = 7, marcas = Array.from({ length: 2 }, (_, k) => { const i = document.createElement('i'); i.className = 'paso'; i.style.setProperty('--k', k); return i; });
  const conDedo = matchMedia('(hover: none)').matches;
  const medir = () => {
    /* Si el día no cabe entero en la pantalla, se enseña completo y sin animar */
    lunes.classList.remove('quieto');
    if (!marcas[0].isConnected) lunes.append(...marcas);
    largo = marcas[1].offsetTop;
    const H = col.parentElement.clientHeight;
    estatico = (H - 42) / 8 < 40;
    if (estatico) document.documentElement.classList.remove('a-pasos');
    if (estatico) {
      lunes.classList.add('quieto');
      [col, fin, medio, base, ...tareas, ...caras.flat()].forEach(x => x?.removeAttribute('style'));
      return;
    }
    hueco = innerWidth < 860 ? 6 : 9;
    Hm = Math.min(88, (H - hueco * 7) / 8);
    Hi = Math.max(26, Hm * .5);
    total = Hm * 8 + hueco * 7;
    col.style.top = Math.max(0, (H - total) / 2) + 'px';
    alta = total - hueco * 7 - Hi * 7;
    tareas.forEach((t, i) => {
      t.style.height = (i === TUYA ? alta : Hm) + 'px';
      if (i === TUYA) caras[i][0].style.height = base.style.height = medio.style.height = Hm + 'px';
      else { caras[i][1].style.height = Hi + 'px'; caras[i][1].style.transform = 'translateY(-50%) rotateX(180deg)'; }
    });
    visto = -1;
  };
  /* Solo se tocan transform: nada que obligue a volver a pintar mientras se baja */
  /* p va de 0 a 7: una unidad por tarea */
  const pintarDia = p => {
    if (estatico || p === visto) return;
    visto = p;
    let hechas = 0, alturas = [], pasos = [], k = 0;
    tareas.forEach((_, i) => {
      if (i === TUYA) { alturas.push(0); pasos.push(0); return; }
      const f = entre(p - k++, 0, 1), e = 1 - (1 - f) ** 3;
      pasos.push(1 + 2.3 * (f - 1) ** 3 + 1.3 * (f - 1) ** 2); alturas.push(Hm + (Hi - Hm) * e);
      if (f > .3) hechas++;
    });
    alturas[TUYA] = total - hueco * 7 - alturas.reduce((a, b) => a + b, 0);
    let y = 0;
    tareas.forEach((t, i) => {
      if (i === TUYA) {
        t.style.transform = `translate3d(0,${y}px,0)`;
        const crece = Math.max(0, alturas[i] - Hm);
        medio.style.transform = `translateY(${Hm / 2}px) scaleY(${crece / Hm})`;
        base.style.transform = `translateY(${crece}px)`;
        fin.style.transform = `translateY(${alturas[i] - alta}px)`;
      } else t.style.transform = `translate3d(0,${y + alturas[i] / 2 - Hm / 2}px,0) rotateX(${-180 * pasos[i]}deg)`;
      y += alturas[i] + hueco;
    });
    fin.classList.toggle('ve', p > 4.4);
    const g = 1 - suave(entre(p / 6, 0, 1));
    col.style.transform = innerWidth < 860 ? '' : `rotateY(${-17 * g}deg) rotateX(${7 * g}deg) translateX(${-2 * g}%)`;
    const quedan = 8 - hechas;
    if (quedan !== cuenta) {
      const baja = quedan < cuenta, sale = num.cloneNode(true), v = baja ? 1 : -1;
      cuenta = quedan;
      $$('.cuenta__sale').forEach(x => x.remove());
      sale.removeAttribute('id'); sale.className = 'cuenta__sale'; num.after(sale);
      num.textContent = quedan;
      numTxt.textContent = quedan === 1 ? 'tarea: la tuya' : 'tareas a mano';
      /* El número pasa como una hoja de calendario */
      const tapa = { easing: 'cubic-bezier(.23,1,.32,1)', fill: 'both' };
      sale.animate([{ transform: 'perspective(700px)', opacity: 1 }, { transform: `perspective(700px) translateY(${-58 * v}%) rotateX(${75 * v}deg)`, opacity: 0 }], { duration: 260, ...tapa }).onfinish = () => sale.remove();
      num.animate([{ transform: `perspective(700px) translateY(${58 * v}%) rotateX(${-75 * v}deg)`, opacity: 0 }, { transform: 'perspective(700px)', opacity: 1 }], { duration: 420, ...tapa });
    }
  };
  let yAntes = 0;
  const leerDia = () => {
    if (estatico) return;
    const y = -lunes.getBoundingClientRect().top;
    if (conDedo) { document.documentElement.classList.toggle('a-pasos', y > yAntes && y < 1); yAntes = y; }
    meta = entre(Math.round(y / largo), 0, PASOS);
    if (meta !== ahora && !vivo) { vivo = true; antesT = performance.now(); requestAnimationFrame(bucle); }
  };
  /* Las tareas pasan siempre de una en una, venga el scroll de donde venga */
  let antesT = 0;
  const bucle = t => {
    const falta = meta - ahora, dt = entre(t - antesT, 0, 50); antesT = t;
    const paso = dt / Math.max(280, 560 / Math.ceil(Math.abs(falta) || 1));
    ahora = Math.abs(falta) <= paso ? meta : ahora + Math.sign(falta) * paso;
    pintarDia(ahora);
    if (ahora !== meta) requestAnimationFrame(bucle); else vivo = false;
  };
  /* Con rueda, panel táctil o teclado: un gesto, una tarea. En la última (o la primera) se sigue bajando (o subiendo) con normalidad */
  let ultimo = 0, media = 0, dado = 0, entrando = 0;
  const irA = k => {
    dado = performance.now(); document.documentElement.classList.remove('a-pasos');
    const de = scrollY, a = Math.round(de + lunes.getBoundingClientRect().top + k * largo);
    cancelAnimationFrame(entrando);
    const dentro = de >= a - k * largo - 1 && de <= a + (PASOS - k) * largo + 1;
    if (dentro) return scrollTo({ top: a, behavior: 'instant' });
    const t0 = dado, va = t => { const f = entre((t - t0) / 260, 0, 1); scrollTo({ top: de + (a - de) * (1 - (1 - f) ** 3), behavior: 'instant' }); if (f < 1) entrando = requestAnimationFrame(va); };
    entrando = requestAnimationFrame(va);
  };
  const alGirar = e => {
    if (estatico || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    const t = performance.now(), dir = Math.sign(e.deltaY), px = Math.abs(e.deltaY) * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
    const pausa = t - ultimo, nuevo = pausa > 170 || px > media * 1.5 + 6, sostiene = px > 12 && px >= media * .97;
    media = pausa > 170 ? px : media * .75 + px * .25; ultimo = t;
    const y = -lunes.getBoundingClientRect().top, fin = PASOS * largo, espera = t - dado;
    const parar = () => e.cancelable && e.preventDefault();
    if (y < -1 || y > fin + 1) {
      if (espera < 360) return parar();
      if (dir > 0 && y < 0 && y + px >= 0) { parar(); irA(0); }
      else if (dir < 0 && y > fin && y - px <= fin && y - fin < innerHeight) { parar(); irA(PASOS); }
      return;
    }
    const k = entre(Math.round(y / largo), 0, PASOS) + dir, toca = nuevo ? espera > 380 : sostiene && espera > 560;
    if (k < 0 || k > PASOS) { if (!toca) parar(); return; }
    parar();
    if (toca) irA(k);
  };
  /* Con el dedo: un deslizamiento, una tarea */
  let dedoY = 0, mio = null, hecho = false;
  const alTocar = e => { dedoY = e.touches[0].clientY; mio = null; hecho = false; };
  const alArrastrar = e => {
    if (estatico || mio === false || e.touches.length > 1) return;
    const dy = dedoY - e.touches[0].clientY;
    if (!dy) return;
    const y = -lunes.getBoundingClientRect().top, k = entre(Math.round(y / largo), 0, PASOS) + Math.sign(dy);
    if (mio === null) mio = e.cancelable && y > -4 && y < PASOS * largo + 4 && k >= 0 && k <= PASOS;
    if (!mio) return;
    if (e.cancelable) e.preventDefault();
    if (!hecho && Math.abs(dy) > 14 && k >= 0 && k <= PASOS) { hecho = true; irA(k); }
  };
  const alTeclear = e => {
    const dir = { ArrowDown: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, PageUp: -1 }[e.key];
    if (!dir || estatico || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('input,select,textarea,iframe') || e.key === ' ' && e.target.closest?.('a,button')) return;
    const y = -lunes.getBoundingClientRect().top;
    if (y < -1 || y > PASOS * largo + 1) return;
    const k = entre(Math.round(y / largo), 0, PASOS) + dir;
    if (k < 0 || k > PASOS) return;
    e.preventDefault(); if (performance.now() - dado > 200) irA(k);
  };
  if (quieto) lunes.classList.add('quieto');
  else {
    lunes.addEventListener('wheel', alGirar, { passive: false });
    addEventListener('keydown', alTeclear);
    lunes.addEventListener('touchstart', alTocar, { passive: true });
    lunes.addEventListener('touchmove', alArrastrar, { passive: false });
    medir(); leerDia(); ahora = meta; pintarDia(ahora);
    let an = innerWidth, al = innerHeight;
    addEventListener('resize', () => {
      if (innerWidth === an && Math.abs(innerHeight - al) < 1) return;
      an = innerWidth; al = innerHeight; medir(); leerDia(); pintarDia(ahora);
    });
    document.fonts?.ready.then(() => { medir(); pintarDia(ahora); });
  }

  /* Tu propio lunes: cada negocio, con sus tareas */
  const textos = tareas.map(t => $$('.t', t));
  const NEGOCIOS = {
    empresa: textos.map(x => x.map(s => s.textContent)),
    tienda: [['Responder «¿dónde está mi pedido?»', 'Cada cliente, con su respuesta'], ['Escribir fichas de producto', 'Fichas escritas para que las revises'], ['Pasar pedidos a la hoja de cálculo', 'Pedidos apuntados solos'], ['Elegir los productos nuevos'], ['Gestionar cambios y devoluciones', 'Casos ordenados y respuesta preparada'], ['Revisar el stock', 'Aviso de lo que se está acabando'], ['Preparar el correo de ofertas', 'Tres versiones para que elijas'], ['Mirar qué se ha vendido', 'Resumen de ventas en tu correo']],
    clinica: [['Contestar llamadas perdidas', 'Mensaje enviado con huecos libres'], ['Confirmar las citas de mañana', 'Citas confirmadas por mensaje'], ['Buscar huecos para cambios', 'Cambios propuestos, tú los apruebas'], ['Atender a tus pacientes'], ['Responder las mismas preguntas', 'Respuestas listas para que las revises'], ['Preparar presupuestos', 'Borradores con tus tarifas'], ['Escribir las publicaciones', 'Tres propuestas para que elijas'], ['Recordar las revisiones', 'Recordatorios listos para enviar']],
    despacho: [['Clasificar los correos', 'Correos ordenados por cliente y urgencia'], ['Pedir documentos que faltan', 'Recordatorios listos para enviar'], ['Buscar una cláusula', 'Lo preguntas y te dice la página'], ['Reunión con un cliente'], ['Pasar a limpio la reunión', 'Resumen y tareas pendientes, al colgar'], ['Meter datos de facturas', 'Facturas leídas y apuntadas'], ['Redactar un escrito repetido', 'Borrador hecho con tus modelos'], ['Avisar de los plazos', 'Plazos de la semana, en tu correo']],
    restaurante: [['Contestar las reservas', 'Reservas respondidas y apuntadas'], ['Hacer el pedido a proveedores', 'Pedido preparado según lo que falta'], ['Pasar albaranes a limpio', 'Albaranes leídos y apuntados'], ['Estar en sala con tus clientes'], ['Responder las reseñas', 'Respuestas listas para que las revises'], ['Traducir la carta', 'Carta en otros idiomas, por revisar'], ['Publicar el menú del día', 'Texto listo, tú pones la foto'], ['Cuadrar los turnos', 'Propuesta de turnos para que la ajustes']],
    reformas: [['Contestar peticiones de presupuesto', 'Respuestas con las preguntas que faltan'], ['Pasar las medidas a partidas', 'Partidas hechas con tus precios'], ['Pedir precios a proveedores', 'Correos escritos, listos para enviar'], ['Visitar la obra'], ['Pasar a limpio las notas de la obra', 'Parte de obra redactado'], ['Preparar un presupuesto', 'Borrador hecho con tus tarifas'], ['Avisar al cliente de los avances', 'Mensaje con las fotos del día'], ['Apuntar facturas de material', 'Facturas leídas y apuntadas']]
  };
  const negBotones = $$('.negocio button'), negLista = $('#negocio');
  let negocio = 'empresa', negReloj = [];
  const ponerNegocio = (n, saltar) => {
    if (!NEGOCIOS[n] || n === negocio) return;
    negocio = n; negLista.value = n;
    negBotones.forEach(b => b.setAttribute('aria-pressed', b.dataset.negocio === n));
    negReloj.forEach(clearTimeout); negReloj = [];
    tareas.forEach((t, i) => {
      const poner = () => { textos[i].forEach((s, j) => { s.textContent = NEGOCIOS[n][i][j]; }); t.classList.remove('cambia'); };
      if (saltar || quieto) return poner();
      negReloj.push(setTimeout(() => t.classList.add('cambia'), i * 35), setTimeout(poner, i * 35 + 140));
    });
  };
  const elegirNegocio = n => { ponerNegocio(n); try { const u = new URL(location); u.searchParams.set('negocio', n); history.replaceState(null, '', u); } catch {} };
  negBotones.forEach(b => b.addEventListener('click', () => elegirNegocio(b.dataset.negocio)));
  negLista.addEventListener('change', () => elegirNegocio(negLista.value));
  negLista.value = 'empresa';
  ponerNegocio(new URLSearchParams(location.search).get('negocio'), true);

  let pedido = false;
  const alBajar = () => { pedido = false; pintarCab(); if (!quieto) leerDia(); };
  addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(alBajar); } }, { passive: true });
  addEventListener('resize', () => { const n = enBloque; if (n !== null && n >= 0) capa.style.clipPath = inset(recorte(n)); pintarCab(); });
  pintarCab();

  /* Demostraciones */
  const escenas = $$('.escena'), botones = $$('.demo__elige button');
  let relojes = [], actual = 0;
  $$('.escribe').forEach(p => {
    const t = p.textContent;
    p.innerHTML = `<span class="oculto">${t}</span><span aria-hidden="true">${t.split(' ').map(w => `<i>${w}</i>`).join(' ')}</span>`;
  });
  const TIEMPOS = [0, 80, 750, 1450, 1900, 3150];
  const tocar = n => {
    relojes.forEach(clearTimeout); relojes = []; actual = n;
    botones.forEach((b, i) => b.setAttribute('aria-pressed', i === n));
    escenas.forEach((e, i) => { e.classList.toggle('activa', i === n); $$('.ve,.marcada', e).forEach(x => x.classList.remove('ve', 'marcada')); });
    const e = escenas[n];
    if (quieto) { $$('.marca', e).forEach(m => m.classList.add('marcada')); return; }
    e.classList.add('animada');
    for (let paso = 1; paso <= 5; paso++) {
      $$(`[data-en="${paso}"]`, e).forEach((x, i) => relojes.push(setTimeout(() => {
        x.classList.add('ve');
        if (x.classList.contains('escribe')) $$('i', x).forEach((w, j) => relojes.push(setTimeout(() => w.classList.add('ve'), j * 55)));
      }, TIEMPOS[paso] + i * 80)));
      $$(`[data-marca="${paso}"]`, e).forEach((x, i) => relojes.push(setTimeout(() => x.classList.add('marcada'), TIEMPOS[paso] + i * 150)));
    }
  };
  botones.forEach((b, i) => b.addEventListener('click', () => tocar(i)));
  $('#repetir').addEventListener('click', () => tocar(actual));
  if (quieto) { tocar(0); $('#repetir').hidden = true; } else escenas[0].classList.add('animada');

  /* Al llegar a una sección, bajando o subiendo, su animación se ve siempre: se prepara de nuevo cuando ha salido entera de la pantalla */
  const alLlegar = (el, entrar, salir, abajo = 28, arriba = 16) => {
    if (!el) return;
    if (quieto || !('IntersectionObserver' in window)) return entrar();
    let dentro = false;
    new IntersectionObserver(xs => { if (xs.at(-1).isIntersecting && !dentro) { dentro = true; entrar(); } }, { rootMargin: `-${arriba}% 0px -${abajo}% 0px` }).observe(el);
    new IntersectionObserver(xs => { if (!xs.at(-1).isIntersecting && dentro) { dentro = false; salir(); } }).observe(el);
  };
  const conClase = (el, clase, abajo, arriba) => alLlegar(el, () => el.classList.add(clase), () => el.classList.remove(clase), abajo, arriba);
  if (!quieto) alLlegar($('.mesa'), () => tocar(actual), () => { relojes.forEach(clearTimeout); relojes = []; $$('.escena .ve,.escena .marcada').forEach(x => x.classList.remove('ve', 'marcada')); }, 16);
  const npl = $('#npl');
  alLlegar($('.vaso'), () => npl.classList.add('abierto'), () => npl.classList.remove('abierto'), 40);
  conClase($('#tira'), 'montada');
  /* El plan: en ancho lo cruza la línea de «ahora»; en el móvil se rellena cada bloque al llegar */
  const plan = $('#planCaja'), planes = $$('#plan li');
  if (innerWidth > 860) alLlegar(plan, () => [plan, ...planes].forEach(x => x.classList.add('va')), () => [plan, ...planes].forEach(x => x.classList.remove('va')), 30);
  else planes.forEach(x => conClase(x, 'va', 30));

  /* Textos que se mueven: cada palabra lleva su turno */
  const enPalabras = (nodo, i = 0) => {
    [...nodo.childNodes].forEach(n => {
      if (n.nodeType === 3) n.replaceWith(...n.textContent.split(/(\s+)/).filter(Boolean).map(t => { if (/^\s+$/.test(t)) return ' '; const s = document.createElement('span'); s.className = 'w'; s.style.setProperty('--i', i++); s.textContent = t; return s; }));
      else if (n.tagName === 'STRONG') { n.classList.add('w'); n.style.setProperty('--i', i++); }
      else if (n.nodeType === 1) i = enPalabras(n, i);
    });
    return i;
  };
  const cifras = $('.yo__cifras');
  enPalabras(cifras);
  $$('strong', cifras).forEach(s => {
    const t = s.textContent; let j = 0;
    const tira = Array.from({ length: 20 }, (_, n) => `<i>${n % 10}</i>`).join('');
    s.innerHTML = `<span class="oculto">${t}</span><span aria-hidden="true">${t.replace(/\d/g, d => `<span class="rueda" style="--n:${10 + +d};--j:${j++}">${d}<span>${tira}</span></span>`)}</span>`;
  });
  conClase(cifras, 'marcadas', 22);
  const sigue = $('.sigue');
  sigue.innerHTML = sigue.textContent.split(' ').map((w, i) => `<span style="--i:${i}">${w}</span>`).join(' ');
  /* El titular de servicios llega desordenado y se coloca, como las piezas de debajo */
  const orden = $('.servicios h2'), al = [[-1.1, .7, -24], [.4, -.9, 18], [-.5, 1, 12], [.9, -.6, -15], [-.8, -.8, 20], [1, .8, -20], [-1, .5, 16], [.7, 1, -12], [1.2, -.7, 22]];
  orden.innerHTML = orden.textContent.split(' ').map((w, i) => { const [x, y, r] = al[i % 9]; return `<span style="--i:${i};--dx:${x};--dy:${y};--r:${r}">${w}</span>`; }).join(' ');
  conClase(orden, 'en-orden', 20);
  conClase($('#titular'), 'dicho', 20);
  conClase($('#junta'), 'juntos', 14);

  /* Las cartas salen de un mazo en el centro y se reparten */
  const cartas = $('#cartas'), mazo = $$('li', cartas);
  let repartos = [];
  alLlegar(cartas, () => {
    cartas.classList.add('repartidas');
    if (quieto) return;
    const C = cartas.getBoundingClientRect(), mx = C.left + C.width / 2, my = C.top + C.height / 2;
    repartos = mazo.map((x, i) => {
      const r = x.getBoundingClientRect(), dx = mx - r.left - r.width / 2, dy = my - r.top - r.height / 2, g = [-7, 4, -3, 8][i];
      return x.animate([
        { transform: `translate(${dx}px,${dy + 190}px) rotate(${g * 2}deg)`, opacity: 0, easing: 'cubic-bezier(.23,1,.32,1)' },
        { transform: `translate(${dx}px,${dy}px) rotate(${g}deg)`, opacity: 1, offset: .3, easing: 'cubic-bezier(.77,0,.175,1)' },
        { transform: `translate(${dx * -.05}px,${dy * -.05}px) rotate(${-g * .35}deg)`, opacity: 1, offset: .8, easing: 'ease-out' },
        { transform: 'none', opacity: 1 }], { duration: 1500, delay: i * 95, fill: 'backwards' });
    });
  }, () => { repartos.forEach(a => a.cancel()); cartas.classList.remove('repartidas'); }, 26);
  if (!quieto) mazo.forEach(x => {
    let ini = null, dx = 0, dy = 0, gx = 0, antesX = 0, vuelta = null;
    const pinta = () => { x.style.transform = `translate(${dx}px,${dy}px) rotate(${gx}deg)`; };
    x.addEventListener('pointerdown', e => {
      if (ini || e.button) return;
      const m = new DOMMatrix(getComputedStyle(x).transform);
      repartos.forEach(a => a.finish()); vuelta?.cancel();
      ini = [e.clientX - m.e, e.clientY - m.f, e.pointerId]; antesX = e.clientX; x.setPointerCapture(e.pointerId); x.classList.add('cogida'); dx = m.e; dy = m.f; pinta();
    });
    x.addEventListener('pointermove', e => { if (!ini || e.pointerId !== ini[2]) return; dx = e.clientX - ini[0]; dy = e.clientY - ini[1]; gx += (entre((e.clientX - antesX) * 1.4, -16, 16) - gx) * .25; antesX = e.clientX; pinta(); });
    const soltar = e => {
      if (!ini || e.pointerId !== ini[2]) return; ini = null;
      const de = x.style.transform; x.style.transform = ''; gx = 0;
      vuelta = x.animate([{ transform: de }, { transform: 'none' }], { duration: 900, easing: getComputedStyle(document.documentElement).getPropertyValue('--muelle').trim() || 'ease-out' });
      vuelta.onfinish = () => x.classList.remove('cogida');
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => x.addEventListener(t, soltar));
  });
  alLlegar($('.pie'), () => quieto || $('.pie .logo__punto').animate([
    { transform: 'translateY(-900%)', opacity: 0, easing: 'cubic-bezier(.55,0,.8,.4)' }, { opacity: 1, offset: .1 }, { transform: 'scale(1.35,.6)', offset: .42, easing: 'cubic-bezier(.23,1,.32,1)' },
    { transform: 'translateY(-210%)', offset: .62, easing: 'cubic-bezier(.55,0,.8,.4)' }, { transform: 'scale(1.18,.8)', offset: .82, easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: 'none' }], { duration: 1100 }), () => {}, 0, 0);
  /* Las fotos de los proyectos se abren desde el centro, como la tarea que crece en el lunes */
  $$('.caso').forEach((x, i) => {
    let r1, r2;
    alLlegar(x, () => { r1 = setTimeout(() => { x.classList.add('abierta'); r2 = setTimeout(() => x.classList.add('lista'), 1100); }, innerWidth > 860 ? [90, 0, 170][i] : 0); },
      () => { clearTimeout(r1); clearTimeout(r2); x.classList.remove('abierta', 'lista'); }, 22);
  });

  if (!quieto) {
    /* La tapa del café salta otra vez al acercarse o al tocarlo */
    const tapa = $('.vaso__tapa'), T = 'translate(17%,-11%) rotate(17deg)'; let brinca = null;
    const brincar = () => { if ($('#npl').classList.contains('abierto') && brinca?.playState !== 'running') brinca = tapa.animate([{ transform: T, easing: 'cubic-bezier(.23,1,.32,1)' }, { transform: 'translate(21%,-21%) rotate(31deg)', offset: .38, easing: 'cubic-bezier(.77,0,.175,1)' }, { transform: 'translate(16%,-10%) rotate(14deg)', offset: .78, easing: 'ease-out' }, { transform: T }], { duration: 900 }); };
    $('.vaso').addEventListener('pointerenter', brincar); $('.vaso').addEventListener('pointerdown', brincar);

    /* Hero: donde pasa el cursor o el dedo, el calendario se vacía un momento */
    const hero = $('.hero');
    const vaciar = x => { if (!x?.matches?.('.agenda i') || x.classList.contains('ido')) return; x.classList.add('ido'); setTimeout(() => x.classList.remove('ido'), 1500); };
    hero.addEventListener('pointermove', e => vaciar(e.target), { passive: true });
    hero.addEventListener('pointerdown', e => vaciar(e.target), { passive: true });
    hero.addEventListener('touchmove', e => vaciar(document.elementFromPoint(e.touches[0].clientX, e.touches[0].clientY)), { passive: true });

    /* «en tu empresa» pasa por otros negocios y vuelve a quedarse como estaba, cada vez que se llega arriba */
    let relojGira = 0;
    const gira = $('#gira'), lin = gira.closest('.lin'), lista = ['clínica', 'tienda', 'despacho', 'negocio', 'empresa'];
    const girar = n => {
      if (n >= lista.length) return;
      gira.animate([{ transform: 'perspective(900px)', opacity: 1 }, { transform: 'perspective(900px) rotateX(-90deg)', opacity: .2 }], { duration: 170, easing: 'cubic-bezier(.55,0,.8,.4)', fill: 'forwards' }).onfinish = a => {
        gira.textContent = lista[hero.classList.contains('fuera') ? 4 : n];
        if (gira.getBoundingClientRect().right > (innerWidth > 860 ? $('.hero__juan').getBoundingClientRect().left + $('.hero__juan').offsetWidth * .08 : lin.getBoundingClientRect().right)) gira.textContent = 'empresa';
        a.target.cancel();
        gira.animate([{ transform: 'perspective(900px) rotateX(90deg)', opacity: .2 }, { transform: 'perspective(900px)', opacity: 1 }], { duration: 460, easing: 'cubic-bezier(.23,1,.32,1)' });
        relojGira = setTimeout(() => girar(n + 1), 1500);
      };
    };
    let primera = true;
    alLlegar(hero, () => { clearTimeout(relojGira); relojGira = setTimeout(() => girar(0), primera ? 2600 : 1200); primera = false; }, () => { clearTimeout(relojGira); gira.textContent = 'empresa'; }, 0, 0);
  }

  /* El calendario del hero solo trabaja mientras se ve */
  if ('IntersectionObserver' in window) new IntersectionObserver(([x]) => $('.hero').classList.toggle('fuera', !x.isIntersecting)).observe($('.hero'));

  /* Vídeo: al acercarse, el reproductor oficial dice cuál es el último episodio y se ponen su portada (con la fecha) y sus fotogramas.
     No hay nada que actualizar a mano. Si YouTube no responde, se queda una portada sin fecha */
  const LISTA = 'UULFgRcrkgNRqQaeKFfxeiVrfA', cine = $('#cine'), portada = $('img', cine), lados = $$('.tira__lado img');
  let episodio = '', mirado = 0;
  const cambiarFoto = (img, src, alt) => {
    const n = new Image();
    n.onload = () => {
      if (n.naturalWidth < 600) return;  /* YouTube responde con una imagen gris de 120 px cuando aún no la tiene */
      img.src = src; if (alt !== undefined) img.alt = alt;
      if (!quieto) img.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 420, easing: 'ease' });
    };
    n.src = src;
  };
  const ponerEpisodio = (ids, titulo) => {
    if (!ids?.length || ids[0] === episodio) return;
    episodio = ids[0];
    const f = (id, n) => `https://i.ytimg.com/vi/${id}/${n}.jpg`;
    cambiarFoto(portada, f(episodio, 'maxresdefault'));
    [[ids[0], 'sd1'], [ids[0], 'sd2'], [ids[0], 'sd3'], [ids[1], 'sd2']].forEach(([id, n], i) => { if (id) cambiarFoto(lados[i], f(id, n), 'Fotograma de un episodio de Noticias para llevar'); });
    if (titulo) $('#play')?.setAttribute('aria-label', 'Ver el último episodio. ' + titulo);
  };
  const mirarEpisodio = () => {
    if (!cine.contains(portada) || Date.now() - mirado < 18e5) return;
    mirado = Date.now();
    const caja = document.createElement('div'), hueco = document.createElement('div');
    caja.className = 'sonda'; caja.setAttribute('aria-hidden', 'true'); caja.inert = true; caja.append(hueco); document.body.append(caja);
    const montar = () => {
      const yt = new YT.Player(hueco, { host: 'https://www.youtube-nocookie.com', width: 320, height: 200, playerVars: { listType: 'playlist', list: LISTA }, events: { onReady: () => {
        let n = 0;
        const leer = () => {
          const ids = yt.getPlaylist?.(), d = yt.getVideoData?.();
          if (!ids?.length && n++ < 12) return setTimeout(leer, 400);
          ponerEpisodio(ids, d?.video_id === ids?.[0] ? d.title : '');
          yt.destroy(); caja.remove();
        };
        leer();
      } } });
    };
    if (window.YT?.Player) return montar();
    window.onYouTubeIframeAPIReady = montar;
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
    s.onerror = () => { caja.remove(); s.remove(); mirado = 0; };
    document.head.append(s);
  };
  if ('IntersectionObserver' in window) new IntersectionObserver(xs => { if (xs.at(-1).isIntersecting) mirarEpisodio(); }, { rootMargin: '200% 0px' }).observe(cine);
  /* Si la pestaña se queda abierta de un día para otro, se mira otra vez al volver a ella */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && mirado) mirarEpisodio(); });
  $('#play').addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${episodio || 'videoseries'}?list=${LISTA}&autoplay=1&rel=0`;
    f.title = 'Último episodio de Noticias para llevar';
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    cine.replaceChildren(f);
    f.focus();
  });

  /* Testimonios: los retratos giran en corro, crece el elegido y su frase se dice palabra a palabra */
  const quien = $$('.dicen__quien button'), citas = $$('#citas figure'), corro = $('.dicen__quien');
  citas.forEach(f => {
    const q = $('blockquote', f), n = enPalabras(q);
    f.style.setProperty('--fin', n);
    $$('.clave .w', f).forEach((w, k) => { w.classList.add('k'); w.style.setProperty('--k', k); });
  });
  const ondas = [0, 1].map(() => { const o = document.createElement('i'); o.className = 'onda'; o.setAttribute('aria-hidden', 'true'); corro.append(o); return o; });
  let cita = 0, reunidos = false, relojCita = 0;
  const decir = espera => {
    clearTimeout(relojCita);
    citas.forEach(f => f.classList.remove('dice'));
    ondas.forEach(o => o.getAnimations().forEach(a => a.cancel()));
    relojCita = setTimeout(() => {
      const f = citas[cita]; f.classList.add('dice');
      if (quieto) return;
      const veces = Math.max(2, Math.round(f.style.getPropertyValue('--fin') * 30 / 800));
      ondas.forEach((o, i) => o.animate([{ transform: 'scale(.98)', opacity: .3 }, { transform: 'scale(1.42)', opacity: 0 }], { duration: 1500, delay: i * 620, iterations: veces, easing: 'cubic-bezier(.23,1,.32,1)' }));
    }, quieto ? 0 : espera);
  };
  const ponerCita = n => {
    const otra = (n + citas.length) % citas.length;
    if (reunidos && otra === cita) return;
    cita = otra;
    quien.forEach((b, i) => { b.setAttribute('aria-pressed', i === cita); b.dataset.sitio = (i - cita + 3) % 3; });
    citas.forEach((f, i) => f.classList.toggle('activa', i === cita));
    if (reunidos) decir(260);
  };
  ponerCita(0);
  alLlegar($('#dicen'), () => { $('#dicen').classList.add('reunidos'); reunidos = true; decir(520); }, () => { $('#dicen').classList.remove('reunidos'); reunidos = false; clearTimeout(relojCita); citas.forEach(f => f.classList.remove('dice')); }, 34);
  quien.forEach((b, i) => b.addEventListener('click', () => ponerCita(i)));
  let x0 = null, y0 = 0;
  const caja = $('#dicen');
  caja.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  caja.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) ponerCita(cita + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* Formulario */
  const form = $('#formulario'), aviso = $('#aviso');
  form.noValidate = true;
  const fallo = c => {
    if (!c.value.trim()) return { nombre: 'Escribe tu nombre.', email: 'Escribe tu email.', servicio: 'Elige una opción.', mensaje: 'Cuéntame qué necesitas.' }[c.id];
    if (c.type === 'email' && !/^\S+@\S+\.\S+$/.test(c.value.trim())) return 'Revisa el email: tiene que ser como nombre@empresa.com.';
    return '';
  };
  const revisar = c => {
    const m = fallo(c), e = $('#e-' + c.id);
    e.textContent = m; c.setAttribute('aria-invalid', !!m);
    if (m) c.setAttribute('aria-describedby', e.id); else c.removeAttribute('aria-describedby');
    return !m;
  };
  const obligados = $$('[required]', form);
  obligados.forEach(c => c.addEventListener('input', () => { if (c.getAttribute('aria-invalid') === 'true') revisar(c); }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    aviso.textContent = '';
    const malos = obligados.filter(c => !revisar(c));
    if (malos.length) return malos[0].focus();
    const b = $('button[type=submit]', form), t = $('span', b);
    b.disabled = true; t.textContent = 'Enviando...';
    try {
      const r = await fetch(form.action.replace('formsubmit.co/', 'formsubmit.co/ajax/'), { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw 0;
      form.reset();
      aviso.textContent = 'Mensaje enviado correctamente. Te responderé lo antes posible.';
    } catch {
      aviso.textContent = 'No se pudo enviar el mensaje. Inténtalo de nuevo o escríbeme directamente a jjuradogarciadelrio@gmail.com';
    }
    b.disabled = false; t.textContent = 'Enviar mensaje';
  });
})();
