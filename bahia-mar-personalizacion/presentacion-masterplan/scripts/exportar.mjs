/* ============================================================
 *  index.html -> PDF (A3 apaisado, una lámina por página) + revisión.
 *
 *  Uso (desde presentacion-masterplan/):
 *    node scripts/exportar.mjs            PDF + comprobaciones
 *    node scripts/exportar.mjs --capturas además, una captura por lámina
 *
 *  Comprobaciones con el DOM (no a ojo): elementos que se salen de su
 *  lámina, cajas con texto recortado (scroll > alto), titulares con una
 *  palabra sola en la última línea, y que las dos fuentes cargaron.
 * ============================================================ */
import { mkdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const PRES = join(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = await import('playwright').catch(() =>
  import(pathToFileURL('C:/Users/kevin/.claude-work/tools/node_modules/playwright/index.mjs').href));

const capturas = process.argv.includes('--capturas');
const salida = join(PRES, 'salida');
mkdirSync(salida, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1587, height: 1123 } });
await page.goto(pathToFileURL(join(PRES, 'index.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
/* capas.js dibuja accesos, marcadores y líneas cuando ya hay fuentes e imágenes. */
await page.waitForFunction(() => window.__capasListas === true, null, { timeout: 30000 });

const informe = await page.evaluate(() => {
  const fallos = [];
  const fuentes = ['Italiana', 'Archivo'].map((f) => [f, document.fonts.check(`20px "${f}"`)]);
  document.querySelectorAll('.slide').forEach((s, i) => {
    const sr = s.getBoundingClientRect();
    const n = i + 1;
    for (const el of s.querySelectorAll('h1,h2,h3,p,li,td,th,dd,dt,span,img')) {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.left < sr.left - 1 || r.right > sr.right + 1 || r.top < sr.top - 1 || r.bottom > sr.bottom + 1) {
        if (!el.classList.contains('mapa-full')) fallos.push(`L${n}: se sale de la lámina: <${el.tagName.toLowerCase()} class="${el.className}"> «${(el.textContent || '').trim().slice(0, 40)}»`);
      }
    }
    for (const el of s.querySelectorAll('div,p,section,article,ul,table')) {
      const cs = getComputedStyle(el);
      if (cs.overflow !== 'visible' && el.scrollHeight > el.clientHeight + 2 && !el.classList.contains('slide'))
        fallos.push(`L${n}: texto recortado en .${el.className}`);
    }
    // ¿Algún bloque de texto pisa a otro? (solapes entre hermanos de las columnas)
    for (const el of s.querySelectorAll('h1:not(.apilado),h2,h3:not(.apilado),.cuerpo,.frase,.villa-f,.nota')) {
      const range = document.createRange();
      range.selectNodeContents(el);
      const rects = [...range.getClientRects()].filter((r) => r.width > 2);
      if (rects.length < 2) continue;
      const ultima = rects[rects.length - 1];
      const enUltima = rects.filter((r) => Math.abs(r.top - ultima.top) < 4);
      const ancho = enUltima.reduce((a, r) => a + r.width, 0);
      const palabras = el.textContent.trim().split(/\s+/);
      const ultimaPalabra = palabras[palabras.length - 1];
      const tmp = document.createElement('span');
      tmp.textContent = ultimaPalabra;
      el.appendChild(tmp);
      const w = tmp.getBoundingClientRect().width;
      tmp.remove();
      if (ancho <= w * 1.15) fallos.push(`L${n}: palabra suelta al final de <${el.tagName.toLowerCase()}>: «${ultimaPalabra}»`);
    }
  });
  const minimo = Math.min(...[...document.querySelectorAll('.slide *')].filter((e) => e.childNodes.length && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim())).map((e) => parseFloat(getComputedStyle(e).fontSize)));
  document.querySelectorAll('[data-desborda]').forEach((b) => fallos.push('bloque de etapa que no cabe: ' + b.dataset.etapa));
  return { laminas: document.querySelectorAll('.slide').length, fuentes, fallos, minimo };
});

console.log(`láminas: ${informe.laminas} · fuentes: ${informe.fuentes.map(([f, ok]) => `${f} ${ok ? 'ok' : 'NO'}`).join(', ')} · letra mínima: ${informe.minimo}px (${(informe.minimo * 0.2646).toFixed(1)} mm en A3)`);
console.log(informe.fallos.length ? informe.fallos.join('\n') : 'sin fallos de maquetación');

/* v1 (14), v2 (16) y v3 (20) están congeladas en salida/; esto genera la v4 (20). */
const VERSION = 'v4';
const pdf = join(salida, `Bahia-Mar-Master-Plan-${VERSION}.pdf`);
await page.pdf({ path: pdf, width: '420mm', height: '297mm', printBackground: true, preferCSSPageSize: true });
console.log(`PDF: ${pdf} · ${(statSync(pdf).size / 1024 / 1024).toFixed(2)} MB`);

if (capturas) {
  const dir = join(salida, `capturas-${VERSION}`);
  mkdirSync(dir, { recursive: true });
  const slides = await page.$$('.slide');
  for (let i = 0; i < slides.length; i++) {
    await slides[i].screenshot({ path: join(dir, `lamina-${String(i + 1).padStart(2, '0')}.jpg`), type: 'jpeg', quality: 72 });
  }
  console.log(`capturas en ${dir}`);
}
await browser.close();
if (informe.fallos.length || informe.fuentes.some(([, ok]) => !ok)) process.exitCode = 1;
