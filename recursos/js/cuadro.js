/* RDM.STUDIOS: en la sección de Alcalá sale al azar, en cada carga, la cigüeña o Cervantes en un marco barroco que gira.
   Al bajar la página gira más deprisa. WebGL sin librerías */
(() => {
  'use strict';
  const lienzo = document.querySelector('.cuadro');
  if (!lienzo) return;
  const seccion = document.querySelector('.alcala');
  if (Math.random() < .5) return; // toca cigüeña
  const gl = lienzo.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) return;
  const volver = () => { seccion.classList.remove('con-cuadro'); };
  seccion.classList.add('con-cuadro');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Marco ---------- */
  const datos = []; // x y z, normal, uv, cara (0 marco, 1 delante, 2 detrás)
  const punto = (p, n, u = 0, v = 0, s = 0) => datos.push(...p, ...n, u, v, s);
  const cuatro = (a, b, c, d) => [a, b, c, b, d, c].forEach(q => punto(q[0], q[1]));
  const unir = l => { const m = Math.hypot(...l) || 1; return l.map(q => q / m); };

  // Tubo que sigue un camino y cambia de grosor
  function tubo(camino, plano) {
    const N = 9, anillos = camino.map(([x, y, r], i) => {
      const a = camino[Math.max(0, i - 1)], b = camino[Math.min(camino.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
      return Array.from({ length: N + 1 }, (_, k) => { const g = k / N * Math.PI * 2, c = Math.cos(g), s = Math.sin(g); return [[x + nx * c * r, y + ny * c * r, s * r * plano], unir([nx * c, ny * c, s / plano])]; });
    });
    for (let i = 0; i < anillos.length - 1; i++) for (let k = 0; k < N; k++) cuatro(anillos[i][k], anillos[i][k + 1], anillos[i + 1][k], anillos[i + 1][k + 1]);
  }
  function bola(x, y, z, r, N = 8) {
    const q = (i, k) => { const a = i / N * Math.PI, b = k / N * Math.PI * 2, n = [Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b)]; return [[x + n[0] * r, y + n[1] * r, z + n[2] * r], n]; };
    for (let i = 0; i < N; i++) for (let k = 0; k < N; k++) cuatro(q(i, k), q(i, k + 1), q(i + 1, k), q(i + 1, k + 1));
  }
  // Voluta: un trazo que se va cerrando sobre sí mismo. Se dibuja a los dos lados del marco
  function voluta(x, y, grados, sentido, largo, k0, k1, grueso) {
    [1, -1].forEach(m => {
      let a = grados * Math.PI / 180, px = x, py = y; const P = 46, c = [], d = largo / P;
      for (let i = 0; i <= P; i++) {
        const t = i / P; c.push([px * m, py, grueso * (1 - .62 * t)]);
        px += Math.cos(a) * d; py += Math.sin(a) * d; a += sentido * (k0 + (k1 - k0) * t * t) * d;
      }
      tubo(c, 1.25); bola(px * m, py, 0, grueso * .85);
    });
  }
  function hoja(x, y, grados, curva, largo, ancho) {
    (x || grados !== 90 ? [1, -1] : [1]).forEach(m => {
      let a = grados * Math.PI / 180, px = x, py = y; const P = 16, c = [], d = largo / P;
      for (let i = 0; i <= P; i++) { const t = i / P; c.push([px * m, py, ancho * Math.pow(Math.sin(Math.PI * (.12 + .88 * t)), .8) + .004]); px += Math.cos(a) * d; py += Math.sin(a) * d; a += curva * d; }
      tubo(c, .8);
    });
  }
  const AN = 1.12, AL = 1.44; // medio ancho y medio alto del lienzo
  // Moldura
  const perfil = [[0, .03], [.02, .17], [.1, .2], [.16, .12], [.27, .12], [.33, .24], [.43, .27], [.52, .2], [.55, 0]];
  const vuelta = [...perfil, ...perfil.slice(0, -1).reverse().map(([d, z]) => [d, -z])], ESQ = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  ESQ.forEach((e, i) => {
    const f = ESQ[(i + 1) % 4], lado = [(e[0] + f[0]) / 2, (e[1] + f[1]) / 2];
    for (let k = 0; k < vuelta.length - 1; k++) {
      const [d, z] = vuelta[k], [g, w] = vuelta[k + 1];
      const n = unir([lado[0] * (z - w), lado[1] * (z - w), g - d]), v = (c, o, q) => [[c[0] * (AN + o), c[1] * (AL + o), q], n];
      cuatro(v(e, d, z), v(f, d, z), v(e, g, w), v(f, g, w));
    }
  });
  // Perlas
  [1, -1].forEach(z => {
    for (let i = 0; i < 17; i++) [1, -1].forEach(s => bola((i / 16 * 2 - 1) * (AN + .215), s * (AL + .215), z * .13, .055, 6));
    for (let i = 1; i < 21; i++) [1, -1].forEach(s => bola(s * (AN + .215), (i / 21 * 2 - 1) * (AL + .215), z * .13, .055, 6));
  });
  // Copete, esquinas, lados y remate de abajo
  voluta(.12, 1.95, 62, -1, 2.3, .5, 7, .15); voluta(.1, 2.05, 100, -1, 1.35, 1.2, 9, .1);
  hoja(0, 1.98, 90, 0, 1.05, .15); hoja(.06, 2, 68, .3, .85, .12); hoja(.1, 1.98, 42, .5, .62, .1); bola(0, 2.1, .12, .14); bola(0, 2.1, -.12, .14);
  voluta(1.05, 1.92, 28, 1, 1.75, .3, 9, .13); voluta(1.62, 1.35, 62, -1, 1.7, .3, 9, .13);
  hoja(1.5, 1.85, 45, 0, .85, .13); hoja(1.42, 1.9, 72, .6, .6, .09); hoja(1.6, 1.75, 18, -.6, .6, .09);
  voluta(1.62, .1, 70, -1, 1.65, .5, 9, .12); voluta(1.62, -.1, -70, 1, 1.65, .5, 9, .12); hoja(1.6, 0, 0, 0, .62, .13); hoja(1.6, .08, 28, 0, .48, .09); hoja(1.6, -.08, -28, 0, .48, .09);
  voluta(1.05, -1.92, -28, -1, 1.75, .3, 9, .13); voluta(1.62, -1.35, -62, 1, 1.7, .3, 9, .13);
  hoja(1.5, -1.85, -45, 0, .85, .13); hoja(1.42, -1.9, -72, -.6, .6, .09); hoja(1.6, -1.75, -18, .6, .6, .09);
  voluta(.12, -1.95, -50, 1, 1.9, .5, 8, .13); hoja(.001, -1.98, -90, 0, .72, .13); hoja(.08, -1.98, -62, -.3, .58, .1);
  // Los dos retratos
  [[1, 1], [-1, 2]].forEach(([z, s]) => [[-1, -1], [1, -1], [-1, 1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y]) => punto([x * (AN + .03), y * (AL + .03), z * .05], [0, 0, z], x * z / 2 + .5, .5 - y / 2, s)));

  /* ---------- Retratos: el de siempre y el mismo con los azules del estudio ---------- */
  const W = 512, H = 658, TONOS = [[13, 27, 235], [89, 100, 255], [169, 175, 251], [254, 250, 242]];
  function retratos(foto) {
    const hacer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(foto, 0, 0, W, H); return c; };
    const real = hacer(), azul = hacer(), c = azul.getContext('2d'), d = c.getImageData(0, 0, W, H), p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const l = Math.min(2.999, Math.max(0, ((p[i] * .4 + p[i + 1] * .45 + p[i + 2] * .15) / 255 - .1) * 4.1)), n = Math.floor(l), q = Math.min(1, Math.max(0, (l - n - .32) / .36));
      for (let k = 0; k < 3; k++) p[i + k] = TONOS[n][k] + (TONOS[n + 1][k] - TONOS[n][k]) * q;
    }
    c.putImageData(d, 0, 0);
    return [real, azul];
  }

  /* ---------- WebGL ---------- */
  const VS = `attribute vec3 p,n;attribute vec2 u;attribute float s;uniform float a,b,q;varying vec3 vn,vp;varying vec2 vu;varying float vs;
  vec3 g(vec3 v){v=vec3(v.x*cos(a)+v.z*sin(a),v.y,v.z*cos(a)-v.x*sin(a));return vec3(v.x,v.y*cos(b)-v.z*sin(b),v.y*sin(b)+v.z*cos(b));}
  void main(){vec3 w=g(p-vec3(0.,.16,0.));vn=g(n);vu=u;vs=s;w.z-=13.;vp=w;gl_Position=vec4(3.5*w.x/q,3.5*w.y,-1.5*w.z-9.,-w.z);}`;
  const FS = `precision mediump float;varying vec3 vn,vp;varying vec2 vu;varying float vs;uniform sampler2D t,o;
  void main(){vec3 n=normalize(vn),l=normalize(vec3(-.5,.75,.6)),v=normalize(-vp);float d=dot(n,l),e=pow(max(dot(n,normalize(l+v)),0.),26.);
  vec3 k;if(vs>1.5)k=texture2D(o,vu).rgb;else if(vs>.5)k=texture2D(t,vu).rgb;else k=mix(vec3(.05,.08,.5),vec3(.47,.52,1.),clamp(d*.62+.42,0.,1.))+e*.42;
  gl_FragColor=vec4(k,1.);}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { volver(); return; }
  gl.useProgram(prog);
  const total = datos.length / 9;
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datos), gl.STATIC_DRAW); datos.length = 0;
  [['p', 3, 0], ['n', 3, 3], ['u', 2, 6], ['s', 1, 8]].forEach(([k, n, o]) => { const i = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 36, o * 4); });
  const U = k => gl.getUniformLocation(prog, k), uA = U('a'), uB = U('b'), uQ = U('q');
  gl.uniform1i(U('t'), 0); gl.uniform1i(U('o'), 1);
  let listo = false;
  const colgar = foto => retratos(foto).forEach((c, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c);
  });
  // El retrato solo se carga cuando le toca salir
  const guion = document.createElement('script'), foto = new Image();
  guion.src = 'recursos/js/cervantes.js'; guion.onerror = volver;
  guion.onload = () => { foto.onload = () => { colgar(foto); listo = true; aplicar(); }; foto.onerror = volver; foto.src = window.RDM_CERVANTES; };
  gl.enable(gl.DEPTH_TEST);

  const ritmo = window.RDM_RITMO, vigia = ritmo.vigilar(() => medir());
  let tiempo = 0, antes = 0, id = 0, visible = false, pausado = false, ancho = 0, alto = 0, giro = 0, empuje = 0, altura = scrollY;
  const medir = () => { const d = vigia.densidad; ancho = Math.round(lienzo.clientWidth * d); alto = Math.round(lienzo.clientHeight * d); };
  function pintar() {
    if (!listo || !ancho || !alto) return;
    if (lienzo.width !== ancho || lienzo.height !== alto) { lienzo.width = ancho; lienzo.height = alto; }
    gl.viewport(0, 0, ancho, alto); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const f = giro - .25; // se frena al enseñar cada retrato
    gl.uniform1f(uA, quieto ? -.35 : f - .4 * Math.sin(2 * f)); gl.uniform1f(uB, .07 + (quieto ? 0 : Math.sin(tiempo * .9) * .05)); gl.uniform1f(uQ, ancho / alto);
    gl.drawArrays(gl.TRIANGLES, 0, total);
  }
  function bucle(t) {
    const dt = Math.min(.05, (t - antes) / 1000 || 0); vigia.fotograma(t - antes); antes = t; tiempo += dt;
    giro += dt * (.72 + empuje); empuje *= Math.exp(-dt * 2.2);
    if (!ritmo.deprisa) pintar();
    id = requestAnimationFrame(bucle);
  }
  // Cuanto más rápido se baja o se sube, más rápido gira; luego se va frenando
  addEventListener('scroll', () => { const y = scrollY; if (visible) empuje = Math.min(11, empuje + Math.abs(y - altura) * .012); altura = y; }, { passive: true });
  const aplicar = () => {
    cancelAnimationFrame(id); id = 0;
    if (visible && !pausado && !quieto) { vigia.empezar(); antes = performance.now(); id = requestAnimationFrame(bucle); } else pintar();
  };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; aplicar(); }).observe(lienzo);
  new ResizeObserver(() => { medir(); if (!id) pintar(); }).observe(lienzo);
  document.addEventListener('rdm:pausa', e => { pausado = e.detail; aplicar(); });
  lienzo.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); volver(); });
  document.head.append(guion);
})();
