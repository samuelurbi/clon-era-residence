# Presentación del master plan de Bahía Mar

PDF en A3 apaisado (420 × 297 mm, la proporción de las láminas
originales de 9933 × 7015 px), con la estética de la web: Italiana + Archivo,
crema #EFEEE9 y verde #04332F, fondos planos.

    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/recursos.py   # imágenes (desde la raíz del repo)
    cd bahia-mar-personalizacion/presentacion-masterplan
    node scripts/construir.mjs          # index.html
    node scripts/exportar.mjs --capturas   # salida/Bahia-Mar-Master-Plan-v2.pdf + capturas-v2/ + comprobaciones

- `lotes.json`: los 233 lotes (código, tipo, etapa, área), sacados como texto
  de la tabla «Bahia_Mar_Unidades_Etapa_Tipos» (7 PDF vectoriales incrustados
  en el PSB del zip de Miguel del 18-11-2026). Nada pasado a mano ni por OCR.
- `recursos.py` necesita el material de `../masterplan-2026-11-18/` (fuera de git)
  y los planos de `scripts/masterplan-recorte.py`.
- `exportar.mjs` falla (código 1) si algo se sale de su lámina, hay texto
  recortado, un titular o párrafo acaba en una palabra sola o no cargan las fuentes.
- `salida/` (PDF y capturas) no va a git.

## Versiones (en `salida/`, fuera de git)

- `Bahia-Mar-Master-Plan-v1.pdf`: 14 láminas, congelada el 19-11-2026 (commit 7d33b9c). No se regenera.
- `Bahia-Mar-Master-Plan-v2.pdf`: 16 láminas; añade las Etapas I y III con plano.
  Sus planos salen de la imagen fusionada del PSB (`scripts/psb-paginas.py`,
  páginas 1 y 3) y pasan por la misma receta de `scripts/masterplan-recorte.py`.
- `Bahia-Mar-Master-Plan-original-Drive.pdf`: los 9 PNG del zip tal cual,
  una por página, en JPEG calidad 76 a 9933 px (`scripts/original-drive.py`).
- `Bahia-Mar-Master-Plan-v3.pdf`: 20 láminas; suma lo útil de la parte 2 del zip
  (-1-002, 19-11-2026): la lámina «Etapas de desarrollo y amenidades principales»
  (4.png) y las villas A, D y E (PT2 2, 5 y 6). `construir.mjs` falla si las
  unidades por etapa del folleto no cuadran con `lotes.json`.
- `Bahia-Mar-Master-Plan-original-Drive-completo.pdf`: los 17 PNG de las dos
  partes, sin retocar, a 8000 px y JPEG calidad 74 (`original-drive.py 74 8000 --completo`).

`exportar.mjs` genera la versión de su constante `VERSION` (ahora v3); v1 y v2
no se regeneran.
- `Bahia-Mar-Master-Plan-v4.pdf`: 20 láminas, como la v3 pero con lo que el
  folleto tenía y se había perdido. Comparaciones lado a lado con el original
  en `salida/capturas-v4/comparar-NN.jpg` (`scripts/comparar.py v4`).
  - `scripts/leyenda-etapas.py` -> `leyenda-etapas.json`: tipos, amenidades y
    vialidad que cada lámina de etapa marca con un círculo (detectados en el PNG).
  - `scripts/accesos-iconos.py` -> `capas-v4.json` + `img/iconos/`: accesos
    (posición exacta del PSB), marcadores de la lámina de etapas e iconos de leyenda.
  - `capas.js` dibuja accesos, marcadores y líneas sobre los planos al cargar;
    `exportar.mjs` espera a que termine.
