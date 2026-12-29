/* RDM.STUDIOS: ordenador antiguo en 3D. WebGL sin librerías; si el navegador no puede, no se muestra */
(() => {
  'use strict';
  const lienzo = document.querySelector('.ordenador');
  if (!lienzo) return;
  const gl = lienzo.getContext('webgl', { alpha: true, antialias: true });
  if (!gl) { lienzo.hidden = true; return; }
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Piezas ---------- */
  const datos = []; // x y z, normal, color, uv, pantalla
  const color = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const BEIS = color('#E3D8BD'), CLARO = color('#EDE4CD'), SOMBRA = color('#CDBF9F'), NEGRO = color('#23211D'), AZUL = color('#0D1BEB'), VERDE = color('#3DDC84');
  const punto = (p, n, c, uv, s) => datos.push(...p, ...n, ...c, ...(uv || [0, 0]), s ? 1 : 0);
  const tri = (a, b, c, col) => [a, b, c].forEach(v => punto(v.p, v.n, col, v.uv, v.s));

  // Contorno de un rectángulo redondeado: solo las esquinas, con su normal
  const contorno = (w, h, r) => {
    const o = [], PASOS = r > 2 ? 24 : 8;
    [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q]) => {
      for (let i = 0; i <= PASOS; i++) {
        const a = (q + i / PASOS) * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
        o.push([sx * (w / 2 - r) + c * r, sy * (h / 2 - r) + s * r, c, s]);
      }
    });
    return o;
  };
  // eje «z»: el contorno mira al frente. eje «y»: el contorno está tumbado, como una caja apoyada
  const girar = (eje, x, y, z) => eje === 'z' ? [x, y, z] : [x, z, -y];
  // Une varios contornos seguidos: [profundidad, ancho, alto, radio, desplazamiento]
  function funda(eje, capas, col, tapas, cx = 0, cy = 0) {
    const anillos = capas.map(([z, w, h, r, d = 0], i) => {
      const a = capas[Math.max(0, i - 1)], b = capas[Math.min(capas.length - 1, i + 1)], dz = (b[0] - a[0]) || 1e-6;
      const px = -(b[1] - a[1]) / 2 / dz, py = -(b[2] - a[2]) / 2 / dz;
      return contorno(w, h, r).map(([x, y, nx, ny]) => {
        const nz = Math.abs(nx) * px + Math.abs(ny) * py, l = Math.hypot(nx, ny, nz);
        return { p: girar(eje, x + cx, y + d + cy, z), n: girar(eje, nx / l, ny / l, nz / l) };
      });
    });
    for (let k = 0; k < anillos.length - 1; k++) {
      const A = anillos[k], B = anillos[k + 1], n = A.length;
      for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(A[i], A[j], B[i], col); tri(A[j], B[j], B[i], col); }
    }
    (tapas || []).forEach(k => {
      const [z, , , , d = 0] = capas[k], s = k ? Math.sign(capas[k][0] - capas[k - 1][0]) : Math.sign(capas[0][0] - capas[1][0]);
      const n = girar(eje, 0, 0, s), centro = { p: girar(eje, cx, d + cy, z), n }, R = anillos[k];
      R.forEach((v, i) => tri(centro, { p: v.p, n }, { p: R[(i + 1) % R.length].p, n }, col));
    });
  }
  const caja = (x, y, z, w, h, f, col, r = .02) => funda('z', [[z - f / 2, w, h, r], [z + f / 2, w, h, r]], col, [0, 1], x, y);

  // Peana: el punto azul del logo
  funda('y', [[-2.86, 5.5, 5.5, 2.75], [-2.7, 5.5, 5.5, 2.75]], AZUL, [0, 1]);
  // Caja del ordenador
  funda('y', [[-2.7, 3.9, 3, .14], [-1.94, 3.9, 3, .14], [-1.88, 3.8, 2.9, .12]], BEIS, [2]);
  caja(.95, -2.12, 1.5, 1.5, .24, .03, SOMBRA); caja(.95, -2.12, 1.52, 1.2, .045, .02, NEGRO);
  caja(.95, -2.46, 1.5, 1.5, .24, .03, SOMBRA); caja(.95, -2.46, 1.52, 1.2, .045, .02, NEGRO);
  for (let i = 0; i < 5; i++) caja(-.95 + i * .13, -2.3, 1.5, .05, .4, .02, SOMBRA);
  caja(-1.55, -2.3, 1.52, .26, .26, .08, AZUL, .13); caja(-1.22, -2.3, 1.51, .08, .08, .04, VERDE, .04);
  for (let i = 0; i < 4; i++) caja(-1.2 + i * .75, -2.3, -1.5, .5, .3, .03, i % 2 ? SOMBRA : NEGRO);
  // Pie giratorio
  funda('y', [[-1.88, 2, 2, 1], [-1.76, 1.9, 1.9, .95], [-1.6, 1.1, 1.1, .55], [-1.35, 1.1, 1.1, .55]], SOMBRA);
  // Monitor: marco delantero, barriga y trasera
  funda('z', [[.7, 3.5, 2.95, .2], [1.2, 3.5, 2.95, .2], [1.3, 3.34, 2.79, .16]], CLARO, [0]);
  const borde = contorno(3.34, 2.79, .16), hueco = contorno(2.74, 2.08, .26).map(v => [v[0], v[1] + .12, v[2], v[3]]);
  borde.forEach((a, i) => {
    const j = (i + 1) % borde.length, b = borde[j], c = hueco[i], d = hueco[j], n = [0, 0, 1], v = (q, z, m) => ({ p: [q[0], q[1], z], n: m });
    tri(v(a, 1.3, n), v(b, 1.3, n), v(c, 1.3, n), CLARO); tri(v(b, 1.3, n), v(d, 1.3, n), v(c, 1.3, n), CLARO);
    const m = [-c[2], -c[3], .4], w = [-d[2], -d[3], .4];
    tri(v(c, 1.3, m), v(d, 1.3, w), v(c, 1.14, m), SOMBRA); tri(v(d, 1.3, w), v(d, 1.14, w), v(c, 1.14, m), SOMBRA);
  });
  funda('z', [[-1.75, 1.5, 1.3, .3, -.12], [-1.68, 1.72, 1.5, .34, -.12], [-1.3, 2.1, 1.85, .42, -.1], [-.7, 2.72, 2.4, .5, -.05], [-.1, 3.14, 2.74, .46], [.4, 3.32, 2.84, .36], [.72, 3.36, 2.85, .24]], BEIS, [0]);
  for (let i = 0; i < 6; i++) caja(0, .22 - i * .13, -1.76, .95, .05, .02, NEGRO);
  caja(1.2, -1.17, 1.31, .2, .12, .06, SOMBRA); caja(.88, -1.17, 1.31, .2, .12, .06, SOMBRA); caja(-1.3, -1.17, 1.31, .16, .16, .05, AZUL, .08);
  // Cristal abombado
  const N = 10, malla = [];
  for (let k = 0; k <= N; k++) {
    const s = k / N;
    malla.push(hueco.map(([x, y]) => {
      const X = x * s, Y = (y - .12) * s, n = [X * .28, Y * .34, 1], l = Math.hypot(...n);
      return { p: [X, Y + .12, 1.14 + .2 * (1 - s * s)], n: n.map(q => q / l), uv: [X / 2.74 + .5, .5 - Y / 2.08], s: true };
    }));
  }
  for (let k = 0; k < N; k++) for (let i = 0; i < hueco.length; i++) {
    const j = (i + 1) % hueco.length, A = malla[k], B = malla[k + 1];
    tri(A[i], B[i], B[j], NEGRO); tri(A[i], B[j], A[j], NEGRO);
  }

  /* ---------- Lo que se ve en la pantalla: la web de siempre y, tras un fallo, la nueva ---------- */
  const W = 512, H = 390, hacer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
  const vieja = hacer(), nueva = hacer();
  function dibujarWebs() {
    let c = vieja.getContext('2d');
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = '#C9BC9A'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#0B2A8C'; c.fillRect(34, 34, W - 68, 74);
    c.fillStyle = '#FFE94A'; c.font = '27px G1, monospace'; c.fillText('BIENVENIDOS', W / 2, 73);
    c.fillStyle = '#fff'; c.fillRect(34, 114, W - 68, 240);
    c.fillStyle = '#C4161C'; c.font = '17px G1, monospace'; c.fillText('A MI PAGINA WEB', W / 2, 144);
    ['INICIO', 'FOTOS', 'ENLACES'].forEach((t, i) => {
      c.fillStyle = '#BDBDBD'; c.fillRect(50, 170 + i * 42, 128, 32); c.strokeStyle = '#6a6a6a'; c.lineWidth = 2; c.strokeRect(50, 170 + i * 42, 128, 32);
      c.fillStyle = '#0000D0'; c.font = '13px G1, monospace'; c.fillText(t, 114, 187 + i * 42);
    });
    c.fillStyle = '#DADADA'; c.fillRect(196, 170, 126, 74); c.fillRect(336, 170, 126, 74);
    c.fillStyle = '#111'; c.fillRect(196, 256, 266, 38); c.fillStyle = '#4CFF5B'; c.font = '16px G1, monospace'; c.fillText('VISITAS 004172', 329, 277);
    c.save(); c.beginPath(); c.rect(50, 308, 412, 32); c.clip(); c.fillStyle = '#FFCB05'; c.fillRect(50, 308, 412, 32); c.fillStyle = '#111';
    for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(40 + i * 32, 340); c.lineTo(56 + i * 32, 340); c.lineTo(72 + i * 32, 308); c.lineTo(56 + i * 32, 308); c.fill(); }
    c.restore();
    c = nueva.getContext('2d');
    c.fillStyle = '#FEFAF2'; c.fillRect(0, 0, W, H);
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; c.fillStyle = '#090909';
    c.font = '900 76px Outfit, sans-serif'; c.fillText('Tu web', 46, 128); c.font = '300 76px Outfit, sans-serif'; c.fillText('nueva', 46, 200);
    c.fillStyle = '#0D1BEB'; c.beginPath(); c.arc(46 + c.measureText('nueva').width + 16, 192, 9, 0, 7); c.fill();
    c.fillStyle = '#090909'; c.beginPath(); c.roundRect ? c.roundRect(46, 288, 150, 46, 23) : c.rect(46, 288, 150, 46); c.fill();
    c.fillStyle = '#0D1BEB'; c.beginPath(); c.arc(402, 262, 66, Math.PI, 0); c.lineTo(468, 336); c.lineTo(336, 336); c.fill();
    c.fillStyle = '#A9AFFB'; c.beginPath(); c.arc(270, 303, 33, 0, 7); c.fill();
    // Rayas de tubo
    [vieja, nueva].forEach(l => { const r = l.getContext('2d'); r.fillStyle = 'rgba(0,0,0,.07)'; for (let y = 0; y < H; y += 4) r.fillRect(0, y, W, 1.6); });
  }
  const CICLO = 7.2;

  /* ---------- WebGL ---------- */
  const VS = `attribute vec3 p,n,c;attribute vec2 u;attribute float s;uniform float a,b,q;varying vec3 vn,vc,vp;varying vec2 vu;varying float vs;
  vec3 g(vec3 v){v=vec3(v.x*cos(a)+v.z*sin(a),v.y,v.z*cos(a)-v.x*sin(a));return vec3(v.x,v.y*cos(b)-v.z*sin(b),v.y*sin(b)+v.z*cos(b));}
  void main(){vec3 w=g(p+vec3(0.,1.,0.));vn=g(n);vc=c;vu=u;vs=s;w.z-=13.;vp=w;gl_Position=vec4(4.2*w.x/q,4.2*w.y,-1.3529*w.z-7.0588,-w.z);}`;
  const FS = `precision mediump float;varying vec3 vn,vc,vp;varying vec2 vu;varying float vs;uniform sampler2D t,o;uniform float m,f,z;
  float al(float k){return fract(sin(k*3.7+z*5.3)*43.7);}
  // Al fallar, la pantalla se corta en franjas que se desplazan y mezclan las dos webs
  vec3 tele(){float y=floor(vu.y*22.),a=al(y),q=m;vec2 u=vu;if(f>.5&&a>.4){u.x=clamp(u.x+(al(y+31.)-.5)*.24,0.,1.);if(al(y+57.)>.5)q=1.-m;}
  vec3 k=mix(texture2D(t,u).rgb,texture2D(o,u).rgb,q);return f>.5&&abs(vu.y-al(9.))<.018?mix(k,vec3(.05,.1,.92),.55):k;}
  void main(){vec3 n=normalize(vn),l=normalize(vec3(-.45,.75,.65)),v=normalize(-vp);float d=max(dot(n,l),0.),e=pow(max(dot(n,normalize(l+v)),0.),vs>.5?70.:22.);
  vec3 k=vs>.5?tele()*.97+e*.4:vc*(.56+.5*d)+e*.07;gl_FragColor=vec4(k,1.);}`;
  const compilar = (tipo, src) => { const s = gl.createShader(tipo); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, compilar(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, compilar(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { lienzo.hidden = true; return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(datos), gl.STATIC_DRAW);
  [['p', 3, 0], ['n', 3, 3], ['c', 3, 6], ['u', 2, 9], ['s', 1, 11]].forEach(([k, n, o]) => { const l = gl.getAttribLocation(prog, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, gl.FLOAT, false, 48, o * 4); });
  const U = k => gl.getUniformLocation(prog, k), uA = U('a'), uB = U('b'), uQ = U('q'), uM = U('m'), uF = U('f'), uZ = U('z'), total = datos.length / 12;
  gl.uniform1i(U('t'), 0); gl.uniform1i(U('o'), 1);
  [0, 1].forEach(i => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]].forEach(([k, v]) => gl.texParameteri(gl.TEXTURE_2D, k, v));
  });
  const subirWebs = () => { dibujarWebs(); [vieja, nueva].forEach((c, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); }); };
  gl.enable(gl.DEPTH_TEST);

  const ritmo = window.RDM_RITMO, vigia = ritmo.vigilar(() => medir());
  let fase = -1.3, extra = 0, inercia = 0, tiempo = 0, antes = 0, id = 0, visible = false, pausado = false, agarre = null, ancho = 0, alto = 0;
  // El tamaño se mide solo cuando cambia, no en cada fotograma
  const medir = () => { const d = vigia.densidad; ancho = Math.round(lienzo.clientWidth * d); alto = Math.round(lienzo.clientHeight * d); };
  function pintar() {
    const w = ancho, h = alto;
    if (!w || !h) return;
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
    // El fallo cambia unas 20 veces por segundo, como las pantallas de tubo
    const f = tiempo % CICLO;
    gl.uniform1f(uM, f > 4.2 && f < 6.9 ? 1 : 0); gl.uniform1f(uF, !quieto && [4.2, 6.9].some(m => Math.abs(f - m) < .24) ? 1 : 0); gl.uniform1f(uZ, Math.floor(f * 20) % 13);
    gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // Va más despacio cuando enseña la pantalla
    gl.uniform1f(uA, fase - .68 * Math.sin(fase) + extra); gl.uniform1f(uB, .27); gl.uniform1f(uQ, w / h);
    gl.drawArrays(gl.TRIANGLES, 0, total);
  }
  function bucle(t) {
    const dt = Math.min(.05, (t - antes) / 1000 || 0); vigia.fotograma(t - antes); antes = t;
    if (agarre === null) { fase += dt * .62; extra += inercia; inercia *= .94; }
    tiempo += dt; if (!ritmo.deprisa) pintar();
    id = requestAnimationFrame(bucle);
  }
  const aplicar = () => {
    cancelAnimationFrame(id); id = 0;
    if (visible && !pausado && !quieto) { vigia.empezar(); antes = performance.now(); id = requestAnimationFrame(bucle); } else pintar();
  };
  subirWebs(); medir(); pintar();
  if (document.fonts) Promise.all([document.fonts.load('20px G1', 'WEB'), document.fonts.load('900 70px Outfit'), document.fonts.load('300 70px Outfit')]).then(() => { subirWebs(); pintar(); }, () => {});
  new IntersectionObserver(e => { visible = e[0].isIntersecting; aplicar(); }).observe(lienzo);
  new ResizeObserver(() => { medir(); if (!id) pintar(); }).observe(lienzo);
  // Cuando acaba la animación del logo, empieza enseñando la pantalla
  document.addEventListener('rdm:portada', () => { fase = -1.3; tiempo = 0; extra = 0; });
  document.addEventListener('rdm:pausa', e => { pausado = e.detail; aplicar(); });
  lienzo.addEventListener('webglcontextlost', () => { cancelAnimationFrame(id); lienzo.hidden = true; });

  // Se puede girar con el dedo o el ratón
  lienzo.addEventListener('pointerdown', e => { agarre = e.clientX; inercia = 0; lienzo.setPointerCapture(e.pointerId); });
  lienzo.addEventListener('pointermove', e => { if (agarre === null) return; inercia = (e.clientX - agarre) * .009; extra += inercia; agarre = e.clientX; if (!id) pintar(); });
  ['pointerup', 'pointercancel'].forEach(n => lienzo.addEventListener(n, () => { agarre = null; }));
})();
