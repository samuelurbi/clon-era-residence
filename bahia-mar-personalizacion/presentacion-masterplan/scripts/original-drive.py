"""
PDF de comparación con las láminas TAL CUAL venían en el zip del Drive
(«00. MATERIAL MASTER PLAN-20261118T204404Z-1-001.zip», carpeta PNG).

Sin retoque: ni recorte, ni color, ni escala por defecto. Solo se pasan a
JPEG (los PNG pesan 0,7-14,5 MB cada uno) y se ponen una por página en A3
apaisado (420 x 297 mm, la misma proporción que sus 9933 x 7015 px).

Uso, desde la raíz del repo:
    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/original-drive.py [calidad] [ancho] [--completo]

--completo: las 17 láminas de las dos partes del zip (-1-001 y -1-002).

Por defecto calidad 76 y ancho completo (9933 px = 600 ppp en A3), que aguanta
el zoom. Si pasa de ~25 MB, bajar la calidad o el ancho.
"""
import io
import os
import sys

from PIL import Image

sys.path.insert(0, 'C:/Users/kevin/.claude-work/tools/pylibs')
import pymupdf  # noqa: E402

Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(AQUI)
MP = os.path.join(PRES, '..', 'masterplan-2026-11-18')
PNG = os.path.join(MP, 'png')
PNG2 = os.path.join(MP, 'parte-2', 'PNG')   # parte -1-002 del zip
COMPLETO = '--completo' in sys.argv
sys.argv = [a for a in sys.argv if a != '--completo']
SALIDA = os.path.join(PRES, 'salida', 'Bahia-Mar-Master-Plan-original-Drive' + ('-completo' if COMPLETO else '') + '.pdf')

# Orden lógico del folleto: ubicación -> conjunto -> etapas -> villas.
ORDEN = [
    '1.png',                                     # Localización
    '2.png',                                     # Entorno
    'MASTER PLAN CON AREAS DE LOTES.png',        # Master plan (fondo verde)
    'MASTER PLAN CON AREAS DE LOTES BLANCO.png', # Master plan (fondo blanco)
    '6.png',                                     # Etapa II
    '8.png',                                     # Etapa IV
    'PT2 1.png',                                 # Tipos de villa
    'PT2 3.png',                                 # Villa Helecho (tipo B)
    'PT2 4.png',                                 # Villa Remanso (tipo C)
]

# Las 17 láminas de las dos partes, en el orden del folleto (numeración de los
# propios archivos: 0-8 y PT2 1-6; los dos «MASTER PLAN CON AREAS» van tras el 3).
ORDEN_COMPLETO = [
    (PNG2, '0.png'), (PNG, '1.png'), (PNG, '2.png'), (PNG2, '3.png'),
    (PNG, 'MASTER PLAN CON AREAS DE LOTES.png'), (PNG, 'MASTER PLAN CON AREAS DE LOTES BLANCO.png'),
    (PNG2, '4.png'), (PNG2, '5.png'), (PNG, '6.png'), (PNG2, '7.png'), (PNG, '8.png'),
    (PNG, 'PT2 1.png'), (PNG2, 'PT2 2.png'), (PNG, 'PT2 3.png'), (PNG, 'PT2 4.png'), (PNG2, 'PT2 5.png'), (PNG2, 'PT2 6.png'),
]
LISTA = ORDEN_COMPLETO if COMPLETO else [(PNG, n) for n in ORDEN]

calidad = int(sys.argv[1]) if len(sys.argv) > 1 else 76  # 82 daba 27,3 MB
ancho = int(sys.argv[2]) if len(sys.argv) > 2 else None

doc = pymupdf.open()
W, H = 420 / 25.4 * 72, 297 / 25.4 * 72
for carpeta, nombre in LISTA:
    im = Image.open(os.path.join(carpeta, nombre))
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        fondo = Image.new('RGB', im.size, 'white')
        fondo.paste(im, mask=im.getchannel('A'))
        im = fondo
    else:
        im = im.convert('RGB')
    if ancho and im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    buf = io.BytesIO()
    im.save(buf, 'JPEG', quality=calidad, optimize=True, subsampling=0 if calidad >= 90 else 2)
    page = doc.new_page(width=W, height=H)
    page.insert_image(page.rect, stream=buf.getvalue(), keep_proportion=True)
    print(f'{nombre:45s} {im.width}x{im.height}  {len(buf.getvalue()) / 1e6:.2f} MB')
doc.set_metadata({'title': 'Bahía Mar · Master plan (láminas originales del Drive)'})
doc.save(SALIDA, garbage=4, deflate=True)
print(f'{SALIDA}: {doc.page_count} páginas, {os.path.getsize(SALIDA) / 1e6:.2f} MB')
