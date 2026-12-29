/* RDM.STUDIOS: comportamiento de la web. Los datos se cambian en /config.js */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const C = window.RDM_CONFIG || {};
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conGsap = !!(window.gsap && window.ScrollTrigger) && !quieto;
  const TIPOS = window.RDM_TIPOS || [];
  const logoReal = $('.cab-logo svg') ? $('.cab-logo svg').innerHTML : '';

  /* ---------- El logo cambia de letra muy rápido y se queda en la suya ---------- */
  function barajar(svg, lista, ritmo, alAcabar) {
    let i = 0, antes = 0, id;
    const paso = t => {
      if (t - antes >= ritmo(i)) {
        antes = t;
        if (i === lista.length) { svg.innerHTML = logoReal; if (alAcabar) alAcabar(); return; }
        svg.innerHTML = lista[i++];
      }
      id = requestAnimationFrame(paso);
    };
    id = requestAnimationFrame(paso);
    return () => { cancelAnimationFrame(id); svg.innerHTML = logoReal; };
  }

  const comparadorHero = $('.hero .comparador');
  function entradaHero(punto) {
    const tl = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });
    tl.from('.titular .sube', { yPercent: 105, duration: .95, ease: 'expo.out', stagger: .09 }, 0)
      .from('.piezas i', { scale: 0, duration: .7, ease: 'back.out(1.8)', stagger: .05 }, .6)
      .from('.hero-texto > *', { y: 26, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08 }, .3)
      .from('.escena .ventana', { y: 110, opacity: 0, duration: 1.1, ease: 'expo.out' }, .22)
      .from('.pie-escena', { opacity: 0, duration: .6 }, 1);
    if (!punto) tl.from('.titular .punto', { scale: 0, duration: .6, ease: 'back.out(3)' }, .75);
    // La web antigua se borra sola una vez; después manda quien visita
    const d = { v: 100 }, rango = $('input', comparadorHero);
    let suelto = false;
    const mover = () => { if (!suelto) { rango.value = d.v; comparadorHero.style.setProperty('--x', d.v + '%'); } };
    ['pointerdown', 'keydown'].forEach(t => rango.addEventListener(t, () => { suelto = true; }, { once: true }));
    comparadorHero.style.setProperty('--x', '100%');
    tl.to(d, { v: +comparadorHero.dataset.inicio, duration: 1.5, ease: 'power3.inOut', onUpdate: mover }, .95)
      .from('.hero-tel', { yPercent: 40, opacity: 0, rotate: 8, duration: .9, ease: 'back.out(1.5)' }, 1.75)
      .add(() => portadaViva(d, mover), 2.7);
  }

  /* ---------- Movimiento de la portada una vez cargada ---------- */
  function portadaViva(d, mover) {
    const vivas = [], linea = $('.titular .fina .sube');
    // 1. La comparación va y viene sola hasta que alguien la toca
    vivas.push(gsap.to(d, { v: 72, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: .9, onUpdate: mover }));
    // 2. El teléfono flota
    vivas.push(gsap.to('.hero-tel', { yPercent: -5, rotate: -1.5, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
    // 3. Una onda recorre «Tu web, todavía no»: de letra fina a gruesa, como el logo
    const letras = [];
    [...linea.childNodes].filter(n => n.nodeType === 3).forEach(n => {
      const trozo = document.createDocumentFragment(), voz = document.createElement('span');
      voz.className = 'sr'; voz.textContent = n.textContent; trozo.append(voz);
      n.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) { if (w) trozo.append(' '); return; }
        const p = document.createElement('span'); p.className = 'pal'; p.setAttribute('aria-hidden', 'true');
        [...w].forEach(x => { const l = document.createElement('span'); l.className = 'let'; l.textContent = x; p.append(l); letras.push(l); });
        trozo.append(p);
      });
      n.replaceWith(trozo);
    });
    const onda = gsap.timeline({ repeat: -1, repeatDelay: 1.6 });
    onda.to(letras, { keyframes: [{ fontWeight: 900, duration: .45, ease: 'sine.out' }, { fontWeight: 300, duration: .7, ease: 'sine.inOut' }], stagger: .075 })
      .to('.titular .punto', { keyframes: [{ y: '-.55em', duration: .28, ease: 'power2.out' }, { y: 0, duration: .5, ease: 'bounce.out' }] }, '-=.75');
    vivas.push(onda);
    // 4. Las piezas del logo se deslizan a los huecos libres
    const piezas = $$('.piezas i');
    if (piezas.length && piezas[0].offsetParent) {
      const pos = piezas.map((_, i) => i), giro = piezas.map(() => 0); let ultima = -1;
      vivas.push(gsap.timeline({ repeat: -1 }).to({}, { duration: .72, onComplete() {
        const libres = [...Array(10).keys()].filter(c => !pos.includes(c)), ops = [];
        libres.forEach(l => pos.forEach((c, i) => { if (i !== ultima && ((Math.floor(l / 5) === Math.floor(c / 5) && Math.abs(l - c) === 1) || Math.abs(l - c) === 5)) ops.push([i, l]); }));
        if (!ops.length) { ultima = -1; return; }
        const [i, l] = ops[Math.floor(Math.random() * ops.length)];
        pos[i] = l; ultima = i; giro[i] += 90;
        gsap.to(piezas[i], { xPercent: (l % 5 - i % 5) * 100, yPercent: (Math.floor(l / 5) - Math.floor(i / 5)) * 100, rotate: giro[i], duration: .62, ease: 'power3.inOut' });
      } }));
    }
    // Se para fuera de la pantalla o con el botón
    const boton = $('.pausa'); let pausado = false, visible = true;
    const aplicar = () => vivas.forEach(a => a.paused(pausado || !visible));
    boton.hidden = false;
    boton.addEventListener('click', () => { pausado = !pausado; boton.textContent = pausado ? 'Reanudar movimiento' : 'Pausar movimiento'; aplicar(); });
    new IntersectionObserver(e => { visible = e[0].isIntersecting; aplicar(); }).observe($('.hero'));
  }

  function intro() {
    const capa = $('.intro'), svg = $('.intro-logo'), puntoH = $('.titular .punto');
    let hecho = false, parar;
    const quitar = () => { raiz.classList.remove('con-intro'); };
    const salir = rapido => {
      if (hecho) return; hecho = true; if (parar) parar();
      const o = $('.lg-punto', svg).getBoundingClientRect(), f = puntoH.getBoundingClientRect();
      const vuela = document.createElement('div'); vuela.className = 'vuela';
      Object.assign(vuela.style, { width: f.width + 'px', height: f.height + 'px' });
      document.body.append(vuela);
      $('.lg-punto', svg).style.opacity = 0; puntoH.style.opacity = 0;
      gsap.set(vuela, { x: o.left + (o.width - f.width) / 2, y: o.top + (o.height - f.height) / 2, scale: o.width / f.width });
      gsap.timeline({ delay: rapido ? 0 : .3 })
        .to(svg, { yPercent: -30, opacity: 0, duration: .32, ease: 'power2.in' }, 0)
        .to(vuela, { x: f.left, duration: .75, ease: 'power2.inOut' }, .05)
        .to(vuela, { y: f.top, scale: 1, duration: .75, ease: 'back.in(1.3)' }, .05)
        .to(capa, { opacity: 0, duration: .3, onComplete: quitar }, .3)
        .add(() => entradaHero(true), .32)
        .add(() => { vuela.remove(); puntoH.style.opacity = ''; gsap.fromTo(puntoH, { scale: 1.45 }, { scale: 1, duration: .7, ease: 'elastic.out(1,.4)', clearProps: 'transform' }); }, .81);
    };
    svg.innerHTML = TIPOS[0];
    // 13 letras en menos de un segundo, frenando al final
    parar = barajar(svg, TIPOS, i => i < 9 ? 48 : 48 + (i - 8) * 17, () => salir(false));
    addEventListener('keydown', () => salir(true), { once: true });
    capa.addEventListener('pointerdown', () => salir(true), { once: true });
  }

  // El logo de la cabecera repite el juego al pasar por encima
  if (!quieto && TIPOS.length && matchMedia('(hover:hover)').matches) {
    const a = $('.cab-logo'), svg = $('.cab-logo svg'); let libre = true;
    a.addEventListener('pointerenter', () => {
      if (!libre) return; libre = false;
      const inicio = Math.floor(Math.random() * TIPOS.length);
      barajar(svg, Array.from({ length: 6 }, (_, i) => TIPOS[(inicio + i) % TIPOS.length]), () => 75, () => { setTimeout(() => { libre = true; }, 400); });
    });
  }

  /* ---------- Cabecera y menú ---------- */
  const cab = $('.cab'), menu = $('.menu'), hamb = $('.hamb');
  const alBajar = () => cab.classList.toggle('baja', scrollY > 30);
  addEventListener('scroll', alBajar, { passive: true }); alBajar();

  if (menu) {
    $$('nav a', menu).forEach((a, i) => a.style.setProperty('--i', i));
    let cierre;
    const abrirMenu = si => {
      if (si === raiz.classList.contains('con-menu')) return;
      clearTimeout(cierre);
      hamb.setAttribute('aria-expanded', si); $('.sr', hamb).textContent = si ? 'Cerrar menú' : 'Abrir menú';
      raiz.classList.toggle('con-menu', si);
      $$('main, .pie').forEach(e => { e.inert = si; });
      if (si) { menu.hidden = false; menu.offsetWidth; menu.classList.add('abierto'); }
      else { menu.classList.remove('abierto'); cierre = setTimeout(() => { menu.hidden = true; }, quieto ? 0 : 600); }
    };
    hamb.addEventListener('click', () => abrirMenu(!raiz.classList.contains('con-menu')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) abrirMenu(false); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('con-menu')) { abrirMenu(false); hamb.focus(); } });
    matchMedia('(min-width:1061px)').addEventListener('change', e => { if (e.matches) abrirMenu(false); });
  }

  const apartados = $$('main > section[id]');
  if (apartados.length) {
    const marcar = id => $$('.cab-nav a, .menu nav a').forEach(a => {
      const si = a.getAttribute('href') === '#' + id;
      a.classList.toggle('aqui', si); si ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current');
    });
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) marcar(e.target.id); }), { rootMargin: '-45% 0px -54% 0px' });
    apartados.forEach(s => io.observe(s));
  }

  /* ---------- Comparador antes y después ---------- */
  $$('.comparador').forEach(c => {
    const r = $('input', c), poner = () => { c.style.setProperty('--x', r.value + '%'); r.setAttribute('aria-valuetext', `${r.value} % de la web antigua a la vista`); };
    r.addEventListener('input', poner); poner();
  });

  /* ---------- Servicios ---------- */
  const servicios = $$('.serv');
  servicios.forEach(s => $('h3 button', s).addEventListener('click', () => {
    const plegable = matchMedia('(max-width:1179px)').matches, estaba = s.classList.contains('abierto');
    servicios.forEach(o => { const si = o === s && !(plegable && estaba); o.classList.toggle('abierto', si); $('h3 button', o).setAttribute('aria-expanded', si); });
    if (conGsap) setTimeout(() => ScrollTrigger.refresh(), 620);
  }));

  /* ---------- Proceso ---------- */
  const lienzo = $('.lienzo'), pasos = $$('.pasos li');
  if (lienzo) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      lienzo.dataset.paso = pasos.indexOf(e.target) + 1;
      pasos.forEach(p => p.classList.toggle('activo', p === e.target));
    }), { rootMargin: matchMedia('(max-width:999px)').matches ? '-70% 0px -29% 0px' : '-52% 0px -47% 0px' });
    pasos.forEach(p => io.observe(p));
  }

  /* ---------- Los tres miran al puntero ---------- */
  const trio = $('.trio');
  if (trio && !quieto && matchMedia('(hover:hover)').matches) {
    let pendiente = false;
    addEventListener('pointermove', e => {
      if (pendiente) return; pendiente = true;
      requestAnimationFrame(() => {
        pendiente = false;
        $$('.persona', trio).forEach(p => {
          const o = $('.ojos', p), b = $('.cabeza', p).getBoundingClientRect();
          if (b.bottom < 0 || b.top > innerHeight) return;
          const dx = e.clientX - b.left - b.width / 2, dy = e.clientY - b.top - b.height / 2, l = Math.hypot(dx, dy) || 1, f = Math.min(1, l / 260);
          o.style.translate = `${dx / l * f * 15}px ${dy / l * f * 13}px`;
        });
      });
    }, { passive: true });
  }

  /* ---------- Vista ampliada de proyectos ---------- */
  const visor = $('#visor');
  if (visor) {
    const fichas = $$('.proy'); let actual = 0, origen = null;
    const modo = m => {
      $$('[data-modo]', visor).forEach(b => b.setAttribute('aria-pressed', b.dataset.modo === m));
      $$('.v-panel', visor).forEach(p => { p.hidden = !p.classList.contains('v-' + m); });
    };
    const imagen = (sel, src, alt, w, h) => { const i = $(sel, visor); i.src = src; i.alt = alt; if (w) { i.width = w; i.height = h; } };
    const cargar = n => {
      actual = (n + fichas.length) % fichas.length;
      const f = fichas[actual], k = f.dataset.clave, base = 'recursos/img/' + k, nombre = $('h3', f).textContent.trim();
            imagen('.v-ordenador img', base + '-larga.webp', `${nombre}: página de inicio completa en ordenador`);
      imagen('.v-movil img', base + '-movil.webp', `${nombre}: página de inicio completa en móvil`);
      imagen('.v-despues', base + '-larga.webp', `${nombre}: web nueva`, 1200, 750);
      imagen('.v-antes', base + '-antes.webp', `${nombre}: web antigua inventada`, 1200, 750);
      $('#v-titulo').textContent = nombre;
      $('.v-desc', visor).textContent = $('.proy-desc', f).textContent;
      $('.v-sector', visor).textContent = f.dataset.sector;
      $('.v-cambia', visor).textContent = f.dataset.cambia;
      $('.visor-vista', visor).style.setProperty('--fondo', f.style.getPropertyValue('--fondo'));
      $$('.v-scroll', visor).forEach(s => { s.scrollTop = 0; });
      const r = $('.comparador input', visor); r.value = 50; r.dispatchEvent(new Event('input'));
    };
    const transicion = (desde, hasta, cambio) => {
      if (quieto || !document.startViewTransition) { cambio(); return Promise.resolve(); }
      desde.style.viewTransitionName = 'proyecto';
      const v = document.startViewTransition(() => { desde.style.viewTransitionName = ''; cambio(); hasta.style.viewTransitionName = 'proyecto'; });
      return v.finished.catch(() => {}).then(() => { hasta.style.viewTransitionName = ''; });
    };
    const vista = $('.visor-vista', visor);
    const cerrar = () => {
      if (!visor.open) return;
      const m = $('.marco', fichas[actual]), b = m.getBoundingClientRect(), seVe = b.bottom > 0 && b.top < innerHeight;
      const fin = () => { visor.close(); raiz.style.overflow = ''; };
      if (seVe) transicion(vista, m, fin); else fin();
      if (origen) origen.focus({ preventScroll: true });
    };
    fichas.forEach((f, i) => $('h3 button', f).addEventListener('click', e => {
      origen = e.currentTarget; cargar(i); modo('ordenador');
      const g = $('.v-ordenador img', visor);
      (g.decode ? g.decode().catch(() => {}) : Promise.resolve()).then(() => transicion($('.marco', f), vista, () => { raiz.style.overflow = 'hidden'; visor.showModal(); $('[data-modo]', visor).focus({ preventScroll: true }); }));
    }));
    $$('[data-modo]', visor).forEach(b => b.addEventListener('click', () => modo(b.dataset.modo)));
    $$('[data-ir]', visor).forEach(b => b.addEventListener('click', () => {
      cargar(actual + +b.dataset.ir); origen = $('h3 button', fichas[actual]);
      if (!quieto) vista.animate([{ opacity: 0, transform: `translateX(${+b.dataset.ir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    }));
    $('.visor-x', visor).addEventListener('click', cerrar);
    $('a[data-cerrar]', visor).addEventListener('click', () => { origen = null; visor.close(); raiz.style.overflow = ''; });
    visor.addEventListener('cancel', e => { e.preventDefault(); cerrar(); });
  }

  /* ---------- Datos de contacto ---------- */
  const correoOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const correo = correoOk.test(C.correo || '') ? C.correo.trim() : '';
  const enlace = (href, txt) => { const a = document.createElement('a'); a.href = href; a.textContent = txt; return a; };
  $$('[data-dato]').forEach(e => {
    const d = e.dataset.dato; let a;
    if (d === 'correo' && correo) a = enlace('mailto:' + correo, correo);
    if (['nombre', 'nif', 'direccion'].includes(d) && C.titular && C.titular[d]) a = document.createTextNode(C.titular[d]);
    if (a) e.replaceChildren(a);
    else { const s = document.createElement('span'); s.className = 'pendiente'; s.textContent = e.textContent; e.replaceChildren(s); }
  });

  /* ---------- Formulario ---------- */
  const form = $('#formulario');
  if (form) {
    const aviso = $('.aviso', form), boton = $('button[type=submit]', form), textoBoton = $('span', boton);
    $$('[data-necesidad]').forEach(a => a.addEventListener('click', () => {
      const r = $$('[name=necesidad]', form).find(x => x.value === a.dataset.necesidad); if (r) { r.checked = true; error('necesidad', ''); }
    }));
    const error = (n, txt) => {
      $('#e-' + n).textContent = txt;
      $$(`[name="${n}"]`, form).forEach(c => { if (txt) { c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', 'e-' + n); } else { c.removeAttribute('aria-invalid'); c.removeAttribute('aria-describedby'); } });
      return !txt;
    };
    const reglas = {
      necesidad: () => $('[name=necesidad]:checked', form) ? '' : 'Elige una opción para saber por dónde empezar.',
      nombre: v => v ? '' : 'Escribe tu nombre.',
      negocio: v => v ? '' : 'Escribe el nombre del negocio.',
      correo: v => !v ? 'Escribe un correo para poder responderte.' : correoOk.test(v) ? '' : 'Revisa el correo. Debe tener esta forma: nombre@ejemplo.es',
      telefono: v => !v || (/^[+\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 9) ? '' : 'Revisa el teléfono: faltan cifras o hay algún carácter que sobra.',
      web: v => !v || /^(https?:\/\/)?[^\s/.]+(\.[^\s/.]+)+(\/\S*)?$/i.test(v) ? '' : 'Revisa la dirección. Por ejemplo: www.tunegocio.es',
      mensaje: v => v.length >= 10 ? '' : 'Cuéntanos un poco más, con una frase nos vale.',
      privacidad: () => form.elements.privacidad.checked ? '' : 'Marca la casilla para que podamos leer tu mensaje.'
    };
    const valor = n => n === 'necesidad' || n === 'privacidad' ? '' : form.elements[n].value.trim();
    const validar = n => error(n, reglas[n](valor(n)));
    form.addEventListener('focusout', e => { const n = e.target.name; if (reglas[n] && n !== 'necesidad' && n !== 'privacidad' && valor(n)) validar(n); });
    form.addEventListener('input', e => { const n = e.target.name; if (reglas[n] && $('#e-' + n).textContent) validar(n); });

    const datos = () => ({ 'Qué necesita': ($('[name=necesidad]:checked', form) || {}).value || '', Nombre: valor('nombre'), Negocio: valor('negocio'), Correo: valor('correo'), 'Teléfono': valor('telefono'), 'Web actual': valor('web'), Mensaje: valor('mensaje') });
    const enTexto = () => Object.entries(datos()).filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n');
    const enlaceCorreo = () => `mailto:${correo}?subject=${encodeURIComponent('Consulta desde la web: ' + valor('negocio'))}&body=${encodeURIComponent(enTexto())}`;
    const mostrar = (titulo, texto, bien) => {
      aviso.className = 'ancho aviso' + (bien ? ' bien' : '');
      const t = document.createElement('strong'); t.textContent = titulo;
      const p = document.createElement('p'); p.textContent = texto; aviso.replaceChildren(t, p);
      if (!bien) {
        const ac = document.createElement('div'); ac.className = 'acciones';
        const copia = document.createElement('button'); copia.type = 'button'; copia.textContent = 'Copiar mi mensaje';
        copia.addEventListener('click', async () => {
          let ok = false;
          try { await navigator.clipboard.writeText(enTexto()); ok = true; } catch {
            const ta = document.createElement('textarea'); ta.value = enTexto(); ta.style.cssText = 'position:fixed;opacity:0'; document.body.append(ta); ta.select(); ok = document.execCommand('copy'); ta.remove();
          }
          copia.textContent = ok ? 'Mensaje copiado' : 'No se ha podido copiar';
        });
        ac.append(copia);
        if (correo) ac.append(enlace(enlaceCorreo(), 'Abrir mi correo'));
        aviso.append(ac);
      }
      aviso.focus({ preventScroll: true });
      aviso.scrollIntoView({ block: 'nearest', behavior: quieto ? 'auto' : 'smooth' });
    };

    let enviando = false;
    form.addEventListener('submit', async e => {
      e.preventDefault(); if (enviando) return;
      aviso.replaceChildren(); aviso.className = 'ancho aviso';
      const malos = Object.keys(reglas).filter(n => !validar(n));
      if (malos.length) { $(`[name="${malos[0]}"]`, form).focus(); return; }
      const otra = correo ? 'También puedes mandarlo por otra vía:' : 'Puedes copiarlo para no perderlo.';
      const destino = ((C.formulario || {}).destino || '').trim();
      if (!destino && correo) {
        // Sin servicio de envío: el mensaje sale desde el correo de quien escribe, y se dice claramente
        location.href = enlaceCorreo();
        mostrar('Falta un paso: envíalo desde tu correo', `Hemos preparado un mensaje para ${correo} con lo que has escrito. Si no se ha abierto tu correo, usa una de estas opciones:`);
        return;
      }
      if (!destino) { mostrar('Tu mensaje no se ha enviado', 'El formulario todavía no está conectado a ningún correo. ' + otra); return; }
      const cuerpo = new FormData();
      Object.entries(datos()).forEach(([k, v]) => { if (v) cuerpo.append(k, v); });
      // «email» es el nombre que usan los servicios de formularios para poder responder
      cuerpo.append('email', valor('correo')); cuerpo.append('Privacidad', 'Aceptada');
      if (form.elements.apellido2.value) cuerpo.append('_gotcha', form.elements.apellido2.value);
      Object.entries((C.formulario || {}).camposExtra || {}).forEach(([k, v]) => cuerpo.append(k, v));
      enviando = true; boton.setAttribute('aria-disabled', 'true'); textoBoton.textContent = 'Enviando…';
      const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 15000);
      try {
        const r = await fetch(destino, { method: 'POST', body: cuerpo, headers: { Accept: 'application/json' }, signal: corte.signal });
        if (!r.ok) throw new Error('Respuesta ' + r.status);
        form.reset(); mostrar('Mensaje enviado', 'Gracias. Miramos tu caso y te respondemos al correo que nos has dejado.', true);
      } catch { mostrar('Tu mensaje no se ha enviado', 'No hemos podido conectar con el servidor. Lo que has escrito sigue aquí: prueba otra vez en un momento. ' + otra); }
      finally { clearTimeout(reloj); enviando = false; boton.removeAttribute('aria-disabled'); textoBoton.textContent = 'Enviar mensaje'; }
    });
  }

  /* ---------- Animación al bajar ---------- */
  if (!conGsap) { raiz.classList.remove('con-intro'); return; }
  if (!$('.hero')) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  // Titulares por palabras; el texto sigue siendo texto para lectores y buscadores
  const partir = (el, clase) => {
    const ws = el.textContent.trim().split(/\s+/); el.textContent = '';
    return ws.map((w, i) => { const s = document.createElement('span'); if (clase) { s.className = clase; const d = document.createElement('span'); d.textContent = w; s.append(d); } else s.textContent = w; el.append(s, i < ws.length - 1 ? ' ' : ''); return clase ? s.firstChild : s; });
  };
  $$('[data-titular]').forEach(t => gsap.from(partir(t, 'palabra'), { yPercent: 115, duration: .9, ease: 'expo.out', stagger: .035, scrollTrigger: { trigger: t, start: 'top 86%' } }));
  $$('[data-tinta]').forEach(t => gsap.fromTo(partir(t), { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 64%', scrub: .2 } }));

  // Las tres personas suben desde el suelo y luego les llega la cabeza
  gsap.timeline({ scrollTrigger: { trigger: '.trio', start: 'top 78%' } })
    .from('.trio .cuerpo', { y: 480, duration: 1, ease: 'expo.out', stagger: .1 })
    .from('.trio .cabeza', { y: -260, opacity: 0, duration: .8, ease: 'bounce.out', stagger: .12 }, .35);
  gsap.from('.ciguena', { x: 260, y: -160, rotate: 18, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '.alcala-cab', start: 'top 60%' } });
  gsap.from('.serv', { y: 90, duration: .9, ease: 'expo.out', stagger: .08, clearProps: 'transform', scrollTrigger: { trigger: '.servicios', start: 'top 88%' } });
  gsap.to('.via i', { top: '100%', ease: 'none', scrollTrigger: { trigger: '.pasos', start: 'top 52%', end: 'bottom 60%', scrub: .3 } });

  // Profundidad en la portada y en las fichas
  gsap.to('.hero-tel', { y: -46, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: .5 } });
  gsap.from('.proy', { y: 60, opacity: 0, duration: .7, ease: 'power3.out', stagger: .06, clearProps: 'all', scrollTrigger: { trigger: '.galeria', start: 'top 90%' } });

  // Cierre: las letras del logo suben y el punto cae
  gsap.timeline({ scrollTrigger: { trigger: '.pie-logo', start: 'top 88%' } })
    .from('.pie-logo .letra', { y: 230, duration: .9, ease: 'expo.out', stagger: .07 })
    .from('.pie-logo .lg-punto', { y: -420, duration: 1.1, ease: 'bounce.out' }, .35);

  const empezar = () => {
    if (raiz.classList.contains('con-intro') && TIPOS.length) { scrollTo({ top: 0, behavior: 'instant' }); intro(); }
    else { raiz.classList.remove('con-intro'); if (scrollY < innerHeight * .6) entradaHero(false); }
  };
  // Se espera a la letra de la web para medir bien el titular, nunca más de un segundo
  Promise.race([document.fonts.load('900 1em Outfit'), new Promise(r => setTimeout(r, 1000))]).then(empezar, empezar);
  addEventListener('load', () => ScrollTrigger.refresh());
})();
