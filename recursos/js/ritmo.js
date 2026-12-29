/* RDM.STUDIOS: fluidez. Avisa cuando se baja muy deprisa y ajusta la calidad del 3D a lo que puede cada equipo */
window.RDM_RITMO = (() => {
  'use strict';
  const RAPIDO = 4; // píxeles por milisegundo: a esa velocidad no se distingue lo que pasa por delante
  let deprisa = false, altura = scrollY, antes = performance.now(), reloj;
  const pendientes = new Map();
  const cambiar = si => {
    deprisa = si; document.dispatchEvent(new CustomEvent('rdm:deprisa', { detail: si }));
    if (!si) { const t = [...pendientes.values()]; pendientes.clear(); t.forEach(f => f()); }
  };
  addEventListener('scroll', () => {
    const y = scrollY, t = performance.now(), v = Math.abs(y - altura) / Math.max(8, Math.min(60, t - antes));
    altura = y; antes = t;
    if (v < RAPIDO) return;
    clearTimeout(reloj); reloj = setTimeout(cambiar, 110, false);
    if (!deprisa) cambiar(true);
  }, { passive: true });

  return {
    get deprisa() { return deprisa; },
    // Hace algo ya o, si se baja muy deprisa, al frenar. Con el mismo nombre solo cuenta lo último
    cuandoFrene(nombre, f) { if (deprisa) pendientes.set(nombre, f); else f(); },
    // Vigila los fotogramas de un lienzo 3D: si llegan tarde a menudo, baja su resolución poco a poco
    vigilar(alBajar) {
      let nitidez = 1, n = -30, tarde = 0;
      return {
        get densidad() { return Math.min(devicePixelRatio || 1, 1.5) * nitidez; },
        empezar() { n = -30; tarde = 0; },
        fotograma(ms) {
          if (deprisa) { n = -10; tarde = 0; return; }
          if (++n <= 0) return;
          if (ms > 25) tarde++;
          if (n < 45) return;
          if (tarde > 4 && nitidez > .7) { nitidez = Math.max(.7, nitidez * .8); alBajar(); n = -10; } else n = 0;
          tarde = 0;
        }
      };
    }
  };
})();
