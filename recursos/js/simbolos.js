/* RDM.STUDIOS: tres «?» de píxeles que giran y por el otro lado son «$». WebGL sin librerías */
(() => {
  'use strict';
  const lienzo = document.querySelector('.simbolos');
  if (!lienzo) return;
  const gl = lienzo.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) { lienzo.hidden = true; return; }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const DIBUJOS = [
    ['.XXXXXX.', 'XXXXXXXX', 'XX....XX', '......XX', '....XXXX', '...XXXX.', '...XX...', '........', '...XX...', '...XX...'],
    ['...XX...', '.XXXXXX.', 'XXXXXXXX', 'XX.XX...', 'XXXXXXX.', '.XXXXXXX', '...XX.XX', 'XXXXXXXX', '.XXXXXX.', '...XX...']
  ];
  const FRENTE = [[.051, .106, .922], [.031, .47, .24]], CANTO = [.075, .075, .085], F = 1.25;
  const datos = [], tramos = []; // x y z, normal, color, posición dentro del píxel
  const cara = (v, n, c) => [0, 1, 2, 0, 2, 3].forEach(i => datos.push(...v[i], ...n, ...c, [0, 1, 1, 0][i], [0, 0, 1, 1][i]));
  DIBUJOS.forEach((filas, d) => {
    const inicio = datos.length / 11, hay = (x, y) => filas[y] && filas[y][x] === 'X';
    filas.forEach((fila, y) => [...fila].forEach((p, x) => {
      if (p !== 'X') return;
      const a = x - 4, b = a + 1, t = 5 - y, u = t - 1;
      cara([[a, u, F], [b, u, F], [b, t, F], [a, t, F]], [0, 0, 1], FRENTE[d]);
      if (!hay(x - 1, y)) cara([[a, u, -F], [a, u, F], [a, t, F], [a, t, -F]], [-1, 0, 0], CANTO);
      if (!hay(x + 1, y)) cara([[b, u, F], [b, u, -F], [b, t, -F], [b, t, F]], [1, 0, 0], CANTO);
      if (!hay(x, y - 1)) cara([[a, t, F], [b, t, F], [b, t, -F], [a, t, -F]], [0, 1, 0], CANTO);
      if (!hay(x, y + 1)) cara([[a, u, -F], [b, u, -F], [b, u, F], [a, u, F]], [0, -1, 0], CANTO);
    }));
    tramos.push([inicio, datos.length / 11 - inicio]);
  });

  const VS = `attribute vec3 p,n,c;attribute vec2 u;uniform float a;uniform vec2 o,e;varying vec3 vc;varying vec2 vu;varying float l;
  vec3 g(vec3 v){return vec3(v.x*cos(a)+v.z*sin(a),v.y,v.z*cos(a)-v.x*sin(a));}
  vec3 h(vec3 v){return vec3(v.x,v.y*.985-v.z*.174,v.y*.174+v.z*.985);}
  void main(){vec3 w=h(g(p)+vec3(o,0.)),m=h(g(n));vc=c;vu=u;l=max(dot(m,normalize(vec3(-.4,.6,.9))),0.);w.z-=60.;gl_Position=vec4(w.xy*e,-1.4*w.z-48.,-w.z);}`;
  // Cada píxel lleva su borde un poco más oscuro, como en una pantalla antigua
  const FS = `precision mediump float;varying vec3 vc;varying vec2 vu;varying float l;
  void main(){vec2 b=min(vu,1.-vu);float r=smoothstep(.02,.09,min(b.x,b.y));gl_FragColor=vec4((vc*(.62+.45*l)+.1*l)*mix(.74,1.,r),1.);}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(([t, src]) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s); });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { lienzo.hidden = true; return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datos), gl.STATIC_DRAW);
  [['p', 3, 0], ['n', 3, 3], ['c', 3, 6], ['u', 2, 9]].forEach(([k, n, o]) => { const i = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 44, o * 4); });
  const U = k => gl.getUniformLocation(prog, k), uA = U('a'), uO = U('o'), uE = U('e');
  gl.enable(gl.DEPTH_TEST);

  const ritmo = window.RDM_RITMO, vigia = ritmo.vigilar(() => medir());
  let tiempo = 0, antes = 0, id = 0, visible = false, pausado = false, ancho = 0, alto = 0;
  const medir = () => { const d = vigia.densidad; ancho = Math.round(lienzo.clientWidth * d); alto = Math.round(lienzo.clientHeight * d); };
  function pintar() {
    const w = ancho, h = alto;
    if (!w || !h) return;
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const q = w / h, e = Math.min(60 / 6.7, 60 * q / 15.9);
    gl.uniform2f(uE, e / q, e);
    for (let i = 0; i < 3; i++) {
      const f = Math.max(0, tiempo * .95 - i * .4), giro = f - .46 * Math.sin(2 * f); // se frena al quedar de frente
      const media = Math.floor(giro / Math.PI + .5); // cada media vuelta, de canto, toca el otro símbolo
      gl.uniform1f(uA, giro - media * Math.PI);
      gl.uniform2f(uO, (i - 1) * 10.6, quieto ? 0 : Math.round(Math.sin(tiempo * 2 - i * .9) * 2) * .25);
      gl.drawArrays(gl.TRIANGLES, ...tramos[media % 2]);
    }
  }
  function bucle(t) { tiempo += Math.min(.05, (t - antes) / 1000 || 0); vigia.fotograma(t - antes); antes = t; if (!ritmo.deprisa) pintar(); id = requestAnimationFrame(bucle); }
  const aplicar = () => {
    cancelAnimationFrame(id); id = 0;
    if (visible && !pausado && !quieto) { vigia.empezar(); antes = performance.now(); id = requestAnimationFrame(bucle); } else pintar();
  };
  new IntersectionObserver(e => { visible = e[0].isIntersecting; aplicar(); }).observe(lienzo);
  new ResizeObserver(() => { medir(); if (!id) pintar(); }).observe(lienzo);
  document.addEventListener('rdm:pausa', e => { pausado = e.detail; aplicar(); });
  lienzo.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); lienzo.hidden = true; });
})();
