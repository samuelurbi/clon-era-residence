# Presentación del master plan de Bahía Mar

PDF de 14 láminas en A3 apaisado (420 × 297 mm, la proporción de las láminas
originales de 9933 × 7015 px), con la estética de la web: Italiana + Archivo,
crema #EFEEE9 y verde #04332F, fondos planos.

    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/recursos.py   # imágenes (desde la raíz del repo)
    cd bahia-mar-personalizacion/presentacion-masterplan
    node scripts/construir.mjs          # index.html
    node scripts/exportar.mjs --capturas   # salida/Bahia-Mar-Master-Plan.pdf + capturas + comprobaciones

- `lotes.json`: los 233 lotes (código, tipo, etapa, área), sacados como texto
  de la tabla «Bahia_Mar_Unidades_Etapa_Tipos» (7 PDF vectoriales incrustados
  en el PSB del zip de Miguel del 18-11-2026). Nada pasado a mano ni por OCR.
- `recursos.py` necesita el material de `../masterplan-2026-11-18/` (fuera de git)
  y los planos de `scripts/masterplan-recorte.py`.
- `exportar.mjs` falla (código 1) si algo se sale de su lámina, hay texto
  recortado, un titular o párrafo acaba en una palabra sola o no cargan las fuentes.
- `salida/` (PDF y capturas) no va a git.
