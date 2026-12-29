/* RDM.STUDIOS: comportamiento de la web. Los datos se cambian en /config.js */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const C = window.RDM_CONFIG || {};
  const raiz = document.documentElement;
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const conGsap = !!(window.gsap && window.ScrollTrigger) && !quieto;
  const ritmo = window.RDM_RITMO;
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

  /* ---------- Glitch: una palabra salta por letras de webs antiguas y vuelve a la suya ---------- */
  const GLITCH = ['G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'G7'];
  const anchos = {}; // lo que ocupa cada texto en cada letra se mide una sola vez
  function prepararGlitch(el, encajar) {
    if (document.fonts) GLITCH.forEach(g => document.fonts.load('40px ' + g, 'Tu web'));
    const texto = el.textContent.trim(), base = document.createElement('span'), capa = document.createElement('span');
    base.className = 'gl-base'; base.append(...el.childNodes);
    capa.className = 'gl-capa'; capa.setAttribute('aria-hidden', 'true'); capa.dataset.t = texto; capa.textContent = texto;
    el.classList.add('gl'); el.append(base, capa);
    let ocupado = false;
    return () => {
      if (ocupado) return; ocupado = true;
      const ancho = base.offsetWidth, cuerpo = parseFloat(getComputedStyle(el).fontSize), orden = gsap.utils.shuffle([...GLITCH]);
      let i = 0; el.classList.add('gl-va');
      const paso = () => {
        if (i === orden.length) { el.classList.remove('gl-va'); ocupado = false; return; }
        const letra = orden[i++], clave = letra + texto;
        capa.style.fontFamily = letra;
        let mide = anchos[clave];
        if (!mide) {
          capa.style.fontSize = cuerpo + 'px'; mide = capa.offsetWidth / cuerpo;
          if (document.fonts.check('40px ' + letra, texto)) anchos[clave] = mide;
        }
        mide *= cuerpo;
        if (encajar) { capa.style.fontSize = cuerpo + 'px'; capa.style.scale = Math.min(1.15, ancho / mide) + ' 1'; } // en textos pequeños se estrecha, no se encoge
        else capa.style.fontSize = Math.min(cuerpo * .92, cuerpo * ancho / mide) + 'px';
        gsap.delayedCall(.085, paso);
      };
      paso();
    };
  }

  // Pone el glitch a unas palabras de un titular ya partido; se repite mientras se ve y respeta el botón de pausa
  function glitchTitular(titular, palabras, espera) {
    const fallos = palabras.map(p => { p.parentElement.classList.add('gl-libre'); return prepararGlitch(p); });
    const bucle = gsap.timeline({ repeat: -1, repeatDelay: espera, paused: true });
    fallos.forEach((f, i) => bucle.add(f, .9 + i * .13));
    let visible = false, pausado = false;
    const aplicar = () => bucle.paused(pausado || !visible);
    new IntersectionObserver(e => { visible = e[0].isIntersecting; aplicar(); }, { threshold: 1 }).observe(titular);
    document.addEventListener('rdm:pausa', e => { pausado = e.detail; aplicar(); });
  }

  function entradaHero(punto) {
    document.dispatchEvent(new Event('rdm:portada'));
    const tl = gsap.timeline({ onComplete: () => ScrollTrigger.refresh() });
    tl.from('.titular .sube', { yPercent: 105, duration: .95, ease: 'expo.out', stagger: .09 }, 0)
      .from('.hero-texto > *', { y: 26, opacity: 0, duration: .8, ease: 'power3.out', stagger: .08 }, .3);
    tl.from('.hero-pc', { scale: .4, opacity: 0, duration: .9, ease: 'back.out(1.5)', transformOrigin: '50% 90%' }, .35)
      .from('.ventanas .v', { scale: .7, opacity: 0, duration: .32, ease: 'back.out(2)', stagger: .16 }, .8);
    if (!punto) tl.from('.titular .punto', { scale: 0, duration: .6, ease: 'back.out(3)' }, .75);
    tl.add(portadaViva, 1.6);
  }

  /* ---------- Movimiento de la portada una vez cargada ---------- */
  function portadaViva() {
    const vivas = [], linea = $('.titular .fina .sube');
    // 1. «Tu web» falla y salta por letras antiguas; luego una onda la lleva de fina a gruesa, como el logo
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
    const vieja = document.createElement('span'), primeras = $$('.pal', linea).slice(0, 2);
    vieja.className = 'pal'; vieja.setAttribute('aria-hidden', 'true');
    primeras[0].before(vieja); vieja.append(primeras[0], ' ', primeras[1]);
    const fallar = prepararGlitch(vieja);
    const onda = gsap.timeline({ repeat: -1, repeatDelay: 1.4 });
    onda.add(fallar, .3).to(letras, { keyframes: [{ fontWeight: 900, duration: .45, ease: 'sine.out', snap: { fontWeight: 50 } }, { fontWeight: 300, duration: .7, ease: 'sine.inOut', snap: { fontWeight: 50 } }], stagger: .075 }, 1.5)
      .to('.titular .punto', { keyframes: [{ y: '-.55em', duration: .28, ease: 'power2.out' }, { y: 0, duration: .5, ease: 'bounce.out' }] }, '-=.75');
    vivas.push(onda);
    // Se para fuera de la pantalla o con el botón
    const boton = $('.pausa'); let pausado = false, visible = true;
    const aplicar = () => vivas.forEach(a => a.paused(pausado || !visible || ritmo.deprisa));
    document.addEventListener('rdm:deprisa', aplicar);
    boton.hidden = false;
    boton.addEventListener('click', () => { pausado = !pausado; boton.textContent = pausado ? 'Reanudar movimiento' : 'Pausar movimiento'; aplicar(); document.dispatchEvent(new CustomEvent('rdm:pausa', { detail: pausado })); });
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

  // Los enlaces del menú cambian de letra al pasar por encima o al llegar con el teclado
  if (conGsap) $$('.cab-nav a, .boton-cab').forEach(a => {
    let texto = $('span', a);
    if (!texto) { texto = document.createElement('span'); texto.append(...a.childNodes); a.append(texto); }
    const fallar = prepararGlitch(texto, true);
    a.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') fallar(); });
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) fallar(); });
  });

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
    const aQuien = s => { while (s && !apartados.includes(s)) s = s.previousElementSibling; return s ? s.id : apartados[0].id; };
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) ritmo.cuandoFrene('menu', () => marcar(aQuien(e.target))); }), { rootMargin: '-45% 0px -54% 0px' });
    // Las secciones sin enlace en el menú cuentan como la anterior
    $$('main > section').forEach(s => io.observe(s));
  }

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
    // Cuenta los pasos que ya han cruzado la línea, así no se salta ninguno aunque se baje de golpe
    const vistos = new Set();
    const io = new IntersectionObserver(es => {
      es.forEach(e => vistos[e.isIntersecting ? 'add' : 'delete'](e.target));
      ritmo.cuandoFrene('proceso', () => {
        const n = Math.max(1, vistos.size);
        lienzo.dataset.paso = n;
        $('.proceso').classList.toggle('aceptado', n === pasos.length);
        pasos.forEach((p, i) => p.classList.toggle('activo', i === n - 1));
      });
    }, { rootMargin: matchMedia('(max-width:999px)').matches ? '99999px 0px -29% 0px' : '99999px 0px -47% 0px' });
    pasos.forEach(p => io.observe(p));
  }

  /* ---------- Los tres miran al puntero ---------- */
  const trio = $('.trio');
  if (trio && !quieto && matchMedia('(hover:hover)').matches) {
    let pendiente = false, seVe = false;
    new IntersectionObserver(e => { seVe = e[0].isIntersecting; trio.classList.toggle('viva', seVe); }).observe(trio);
    addEventListener('pointermove', e => {
      if (pendiente || !seVe) return; pendiente = true;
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

  /* ---------- Ventanas de la portada: la web antigua pide ayuda ---------- */
  const vent = $('.ventanas');
  if (vent) {
    const dice = $('.v-dice', vent), EXCUSAS = ['Eso mismo dijiste en 2014.', 'Y en 2019 también.', 'Tus clientes ya están mirando otra web.', 'Vale, pero yo no me cierro sola.'];
    let n = 0;
    $('.v-luego', vent).addEventListener('click', () => {
      dice.textContent = EXCUSAS[n++ % EXCUSAS.length];
      if (!quieto) $('.v-frente', vent).animate([{ transform: 'none' }, { transform: 'translate(-9px,3px)' }, { transform: 'translate(8px,-3px)' }, { transform: 'translate(-4px,0)' }, { transform: 'none' }], { duration: 260, easing: 'steps(5)' });
    });
    $('.v-renovar', vent).addEventListener('click', () => { vent.classList.add('renovada'); $('.v-vieja', vent).hidden = true; $('.v-nueva', vent).hidden = false; $('.v-nueva .boton', vent).focus({ preventScroll: true }); });
  }

  /* ---------- Ejemplos: las fotos se preparan antes de llegar, para que el cambio no dé tirones ---------- */
  const galeria = $('.galeria');
  if (galeria) new IntersectionObserver((e, io) => {
    if (!e[0].isIntersecting) return; io.disconnect(); galeria.classList.add('cerca');
    $$('img', galeria).forEach(i => { i.loading = 'eager'; i.decode().catch(() => {}); });
  }, { rootMargin: '900px 0px' }).observe(galeria);

  /* ---------- Ejemplos: en pantallas táctiles el cambio se ve al llegar ---------- */
  if (matchMedia('(hover:none)').matches) {
    const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('cambia', e.isIntersecting)), { threshold: .8 });
    $$('.proy').forEach(p => io.observe(p));
  }

  /* ---------- Datos de contacto ---------- */
  const correoOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const correo = correoOk.test(C.correo || '') ? C.correo.trim() : '';
  const enlace = (href, txt) => { const a = document.createElement('a'); a.href = href; a.textContent = txt; return a; };
  $$('[data-dato]').forEach(e => {
    const d = e.dataset.dato; let a;
    if (d === 'correo' && correo) a = enlace('mailto:' + correo, correo);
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
      privacidad: () => form.elements.privacidad.checked ? '' : 'Marca la casilla para poder enviarlo.'
    };
    const valor = n => n === 'necesidad' || n === 'privacidad' ? '' : form.elements[n].value.trim();
    const validar = n => error(n, reglas[n](valor(n)));
    form.addEventListener('focusout', e => { const n = e.target.name; if (reglas[n] && n !== 'necesidad' && valor(n)) validar(n); });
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

    // Contra el spam: tiempo mínimo para rellenarlo, límite por navegador y expresiones bloqueadas
    const F = C.formulario || {}, HORA = 36e5, MINIMO = 3000;
    let empezado = 0;
    ['focusin', 'input'].forEach(n => form.addEventListener(n, () => { empezado = empezado || Date.now(); }));
    const recientes = () => { try { return JSON.parse(localStorage.getItem('rdm-envios') || '[]').filter(t => Date.now() - t < HORA); } catch { return []; } };
    const apuntar = () => { try { localStorage.setItem('rdm-envios', JSON.stringify([...recientes(), Date.now()])); } catch { /* sin almacenamiento no hay límite */ } };
    const llevaSpam = () => { const t = [valor('nombre'), valor('negocio'), valor('mensaje')].join(' ').toLowerCase(); return (F.bloqueadas || []).some(p => t.includes(p.toLowerCase())); };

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
      // FormSubmit descarta en silencio lo que trae la trampa rellena: aquí no se envía ni se dice que ha llegado
      if (form.elements._honey.value) { mostrar('Tu mensaje no se ha enviado', 'Parece un envío automático. ' + otra); return; }
      if (!empezado || Date.now() - empezado < MINIMO) { mostrar('Espera un momento', 'Has ido muy deprisa y no lo hemos enviado. Pulsa otra vez en unos segundos.'); return; }
      if (recientes().length >= (F.maximoPorHora || 3)) { mostrar('Tu mensaje no se ha enviado', 'Ya nos has mandado varios mensajes en la última hora. ' + otra); return; }
      if (llevaSpam()) { mostrar('Tu mensaje no se ha enviado', 'Lleva alguna expresión habitual del correo basura. Cámbiala y prueba otra vez. ' + otra); return; }
      const cuerpo = new FormData();
      cuerpo.append('_subject', 'Consulta desde la web: ' + valor('negocio'));
      // «email» es el nombre que usa FormSubmit para que podáis pulsar «Responder»
      Object.entries(datos()).forEach(([k, v]) => cuerpo.append(k === 'Correo' ? 'email' : k, v || 'No indicado'));
      cuerpo.append('Política de privacidad', 'Aceptada');
      cuerpo.append('_honey', '');
      Object.entries((C.formulario || {}).camposExtra || {}).forEach(([k, v]) => cuerpo.append(k, v));
      enviando = true; boton.setAttribute('aria-disabled', 'true'); textoBoton.textContent = 'Enviando…';
      const corte = new AbortController(), reloj = setTimeout(() => corte.abort(), 20000);
      try {
        const r = await fetch(destino, { method: 'POST', body: cuerpo, headers: { Accept: 'application/json' }, signal: corte.signal });
        // FormSubmit puede contestar 200 y aun así no aceptarlo: solo vale si dice «success»
        const res = await r.json().catch(() => null);
        if (!r.ok || !res || String(res.success) !== 'true') throw new Error('No aceptado');
        apuntar(); empezado = 0; form.reset(); mostrar('Mensaje enviado', 'Gracias. Miramos tu caso y te respondemos al correo que nos has dejado.', true);
      } catch (e) {
        if (e.name === 'AbortError') { apuntar(); mostrar('No sabemos si ha llegado', 'El servidor tarda demasiado en contestar. Lo que has escrito sigue aquí. ' + otra); }
        else mostrar('Tu mensaje no se ha enviado', 'El servicio de envío no lo ha aceptado o no hay conexión. Lo que has escrito sigue aquí: prueba otra vez en un momento. ' + otra);
      }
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
  $$('[data-tinta]').forEach(t => gsap.fromTo(partir(t), { opacity: .16 }, { opacity: 1, stagger: .1, ease: 'none', scrollTrigger: { trigger: t, start: t.matches('.cierre') ? 'top 96%' : 'top 92%', end: t.matches('.cierre') ? 'top 78%' : 'top 64%', scrub: .2 } }));

  // RDM: las tres iniciales se despliegan en Renovar, Diseñar y Mejorar
  gsap.timeline({ scrollTrigger: { trigger: '.siglas', start: 'top 82%' } })
    .from('.siglas span', { scale: .6, opacity: 0, transformOrigin: '0 80%', duration: .5, ease: 'back.out(2)', stagger: .1 })
    .fromTo('.siglas i', { clipPath: 'inset(-20% 100% -20% 0)', x: '-.25em' }, { clipPath: 'inset(-20% -15% -20% -15%)', x: 0, duration: .8, ease: 'expo.out', stagger: .14 }, .45);

  // «olvidada» falla al llegar y de vez en cuando mientras se ve
  const olvidada = $$('#t-proceso .palabra > span').find(p => p.textContent === 'olvidada');
  if (olvidada) glitchTitular($('#t-proceso'), [olvidada], 2.6);
  // «Tres personas…»: recorre el titular entero, palabra a palabra
  glitchTitular($('.quienes-texto .t2'), $$('.quienes-texto .palabra > span'), 3.8);
  const alcala = $$('#t-alcala .palabra > span').find(p => p.textContent === 'Alcalá.');
  if (alcala) glitchTitular($('#t-alcala'), [alcala], 2.2);
  // En los ejemplos el fallo recorre el titular entero, palabra a palabra
  glitchTitular($('#t-proyectos'), $$('#t-proyectos .palabra > span'), 3.4);

  // Las tres personas suben desde el suelo y luego les llega la cabeza
  gsap.timeline({ scrollTrigger: { trigger: '.trio', start: 'top 78%' } })
    .from('.trio .cuerpo', { y: 480, duration: 1, ease: 'expo.out', stagger: .1 })
    .from('.trio .cabeza', { y: -260, opacity: 0, duration: .8, ease: 'bounce.out', stagger: .12 }, .35);
  // La cigüeña: abre las alas, estira cuello y patas y cruza la sección. Al subir, vuelve al nido
  const bicho = $('.ciguena');
  if (bicho && !$('.con-cuadro')) {
    const alas = gsap.timeline({ repeat: -1, yoyo: true, paused: true })
      .fromTo('.ala-cerca', { scaleY: 1 }, { scaleY: -.62, duration: .3, ease: 'sine.inOut' }, 0)
      .fromTo('.ala-lejos', { scaleY: .92 }, { scaleY: -.5, duration: .3, ease: 'sine.inOut' }, .03)
      .fromTo('.ave-aire', { y: 9 }, { y: -9, duration: .3, ease: 'sine.inOut' }, 0);
    gsap.set('.ala', { x: 186, y: 184, svgOrigin: '0 0' });
    gsap.set('.ala', { opacity: 0 });
    const lejos = () => { const s = $('.alcala').getBoundingClientRect(), b = bicho.getBoundingClientRect(), u = 440 / b.width; return { x: -(b.right - s.left) * u * 1.02, y: (150 - b.top + s.top) * u - 200 }; };
    gsap.timeline({ scrollTrigger: { trigger: '.alcala', start: () => innerWidth < 701 ? 'bottom 106%' : 'top 42%', end: () => innerWidth < 701 ? 'bottom 55%' : 'top top', scrub: .7, invalidateOnRefresh: true, onUpdate(t) { alas.paused(t.progress < .04 || t.progress > .985); }, onLeave: () => alas.pause(), onLeaveBack: () => alas.pause() } })
      .to('.ave', { y: 12, duration: .07, ease: 'power1.out' }, 0)
      .to('.ala', { opacity: 1, duration: .02 }, .06).to('.plegada', { opacity: 0, duration: .02 }, .07)
      .to('.cuello', { attr: { d: 'M154 194C128 188 104 180 74 172' }, duration: .16, ease: 'power1.inOut' }, .07)
      .to('.pico', { attr: { d: 'M64 158L-34 174L64 184Z' }, duration: .16, ease: 'power1.inOut' }, .07)
      .to('.testa', { x: -66, y: 92, duration: .16, ease: 'power1.inOut' }, .07)
      .to('.pata', { attr: { d: 'M246 226L304 238L366 244' }, duration: .18 }, .1)
      .to('.pata-2', { attr: { d: 'M236 232L296 246L358 254' }, duration: .18 }, .1)
      .to('.ave', { y: () => innerWidth < 700 ? -34 : lejos().y, duration: .42, ease: 'power2.out' }, .1)
      .to('.ave', { x: () => lejos().x, duration: .85, ease: 'power2.in' }, .1)
      .to('.ave', { rotate: 9, duration: .3, transformOrigin: '50% 50%' }, .12).to('.ave', { rotate: 2, scale: () => innerWidth < 700 ? .8 : .5, duration: .4 }, .2);
  }
  gsap.from('.serv', { y: 90, duration: .9, ease: 'expo.out', stagger: .08, clearProps: 'transform', scrollTrigger: { trigger: '.servicios', start: 'top 88%' } });
  gsap.to('.via i', { top: '100%', ease: 'none', scrollTrigger: { trigger: '.pasos', start: 'top 52%', end: 'bottom 60%', scrub: .3 } });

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
