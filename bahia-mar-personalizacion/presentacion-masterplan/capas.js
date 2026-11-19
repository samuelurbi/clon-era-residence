/* ============================================================
 *  Capas que se dibujan sobre los planos una vez maquetada la lámina
 *  (v4). Las posiciones vienen en fracciones del recorte de cada plano
 *  (scripts/accesos-iconos.py, sacadas del PSB), así que caen en el mismo
 *  sitio que en el folleto sea cual sea el tamaño al que se pinte el plano.
 *
 *  - Accesos: icono de arco + flecha + rótulo, como en el original.
 *  - Lámina «Etapas de desarrollo»: el cuadradito de cada etapa y la línea
 *    de puntos ENTERA hasta su bloque de texto. Cada bloque se coloca a la
 *    altura de su marcador; si no cabe, baja y la línea hace un codo.
 *
 *  exportar.mjs espera a window.__capasListas antes de imprimir.
 * ============================================================ */
(function () {
  const ICONO = 'img/iconos/icono-ingresos.png';

  function caja(slide, el) {
    const s = slide.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height };
  }

  function pieza(slide, clase, b, html) {
    const d = document.createElement('div');
    d.className = clase;
    Object.assign(d.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
    d.innerHTML = html;
    slide.appendChild(d);
    return d;
  }

  function accesos() {
    document.querySelectorAll('img[data-accesos]').forEach((img) => {
      const slide = img.closest('.slide');
      const c = caja(slide, img);
      const p = (f) => ({ x: c.x + f[0] * c.w, y: c.y + f[1] * c.h, w: f[2] * c.w, h: f[3] * c.h });
      JSON.parse(img.dataset.accesos).forEach((a) => {
        const ic = p(a.icono);
        const lado = Math.min(ic.w, ic.h);
        // Icono de «Ingresos» de la leyenda del propio folleto (arco con pilares).
        pieza(slide, 'acceso-ico', { x: ic.x + (ic.w - lado) / 2, y: ic.y + (ic.h - lado) / 2, w: lado, h: lado },
          `<img src="${ICONO}" alt="">`);
        const fl = p(a.flecha);
        // Triángulo equilátero apuntando al ángulo medido en el original.
        const t = Math.min(fl.w, fl.h);
        pieza(slide, `acceso-fle${a.icono_claro ? ' claro' : ''}`, { x: fl.x + (fl.w - t) / 2, y: fl.y + (fl.h - t) / 2, w: t, h: t },
          `<svg viewBox="0 0 100 100" aria-hidden="true"><polygon points="93,50 18,93 18,7" transform="rotate(${a.angulo} 50 50)"/></svg>`);
        const ro = p(a.rotulo);
        const [uno, ...resto] = a.texto.split(' ');
        const r = pieza(slide, `acceso-rot${a.rotulo_claro ? ' claro' : ''}`, { x: ro.x + ro.w / 2, y: ro.y, w: 0, h: ro.h },
          `${uno}<br>${resto.join(' ')}`);
        r.style.width = 'auto';
        r.style.fontSize = `${Math.max(11, ro.h / 2.35)}px`;
      });
    });
  }

  function lineas() {
    const img = document.querySelector('img[data-marcadores]');
    if (!img) return;
    const slide = img.closest('.slide');
    const S = slide.getBoundingClientRect();
    const c = caja(slide, img);
    const cont = slide.querySelector('.des-bloques');
    const cr = caja(slide, cont);
    const svg = slide.querySelector('svg.lineas');
    svg.setAttribute('viewBox', `0 0 ${S.width} ${S.height}`);
    let html = '';
    let fondo = -Infinity;
    const marcas = JSON.parse(img.dataset.marcadores).sort((a, b) => a.y - b.y);
    for (const m of marcas) {
      const mx = c.x + m.x * c.w;
      const my = c.y + m.y * c.h;
      const lado = Math.max(13, m.lado * c.w);
      const b = slide.querySelector(`.des-bloque[data-etapa="${m.etapa}"]`);
      const cab = b.querySelector('.des-cab');
      const medio = cab.offsetTop + cab.offsetHeight / 2;
      let top = my - cr.y - medio;
      top = Math.max(top, fondo + 22, 0);
      b.style.top = `${top}px`;
      fondo = top + b.offsetHeight;
      const by = cr.y + top + medio;
      const bx = cr.x - 12;
      const x0 = mx + lado / 2;
      const d = Math.abs(by - my) < 0.5 ? `M${x0} ${my}H${bx}` : `M${x0} ${my}H${bx - 34}V${by}H${bx}`;
      html += `<path d="${d}" class="guia"/>`;
      html += `<rect x="${mx - lado / 2}" y="${my - lado / 2}" width="${lado}" height="${lado}" class="marca"/>`;
      if (fondo > cr.h) b.dataset.desborda = '1';
    }
    svg.innerHTML = html;
  }

  function dibujar() {
    accesos();
    lineas();
    window.__capasListas = true;
  }
  window.addEventListener('load', () => { (document.fonts ? document.fonts.ready : Promise.resolve()).then(dibujar); });
})();
