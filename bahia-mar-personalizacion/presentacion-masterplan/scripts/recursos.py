"""
Recursos gráficos de la presentación del master plan (A3 apaisado).

Uso, desde la raíz del repo:
    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/recursos.py

Todo sale en JPEG ya aplanado sobre el color de fondo de su lámina: el PDF
de Chromium mete los JPEG tal cual y los PNG/WebP los vuelve a comprimir
sin pérdida (pesan mucho más). Las láminas tienen fondos planos, así que
aplanar no cambia nada a la vista.

- Mapas (1.png localización, 2.png entorno): mar #00433F -> #04332F y
  tierra crema -> #EFEEE9 con una rampa por luminancia; los títulos y
  párrafos horneados se tapan con el color del mar (van en HTML).
- Planos: los WebP recoloreados de scripts/masterplan-recorte.py,
  aplanados sobre #EFEEE9.
- Villas (PT2 3/4): solo la axonometría, línea negra -> #04332F y
  blanco -> #EFEEE9.
- Portada: póster del vídeo aéreo de la web.
"""
import os

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None

AQUI = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(AQUI)
REPO = os.path.abspath(os.path.join(PRES, '..', '..'))
MP = os.path.join(REPO, 'bahia-mar-personalizacion', 'masterplan-2026-11-18')
OUT = os.path.join(PRES, 'img')

CREMA = np.array([0xEF, 0xEE, 0xE9], np.float32)
VERDE = np.array([0x04, 0x33, 0x2F], np.float32)
MAR_ORIG = np.array([0x00, 0x43, 0x3F], np.float32)
TIERRA_ORIG = np.array([0xF4, 0xEF, 0xE8], np.float32)


def lum(a):
    a = a.astype(np.float32)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def rampa(rgb, oscuro_orig, claro_orig, oscuro, claro, gamma=1.0):
    """Lleva oscuro_orig->oscuro y claro_orig->claro, interpolando (y extrapolando) por luminancia."""
    l0, l1 = lum(oscuro_orig[None, None])[0, 0], lum(claro_orig[None, None])[0, 0]
    t = (lum(rgb) - l0) / (l1 - l0)
    if gamma != 1.0:
        t = np.clip(t, 0, 1) ** gamma
    out = oscuro + (claro - oscuro) * t[..., None]
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def guardar(im, nombre, ancho, q=82):
    if im.width > ancho:
        im = im.resize((ancho, round(im.height * ancho / im.width)), Image.LANCZOS)
    ruta = os.path.join(OUT, nombre)
    im.save(ruta, 'JPEG', quality=q, optimize=True, progressive=True)
    print(f'{nombre:28s} {im.width}x{im.height}  {os.path.getsize(ruta) // 1024} KB')


def tapar(rgb, rects, color):
    for x0, y0, x1, y1 in rects:
        rgb[y0:y1, x0:x1] = color


def mapas():
    # 1.png: título arriba a la izquierda y párrafo arriba a la derecha.
    a = np.array(Image.open(os.path.join(MP, 'png', '1.png')).convert('RGB'))
    tapar(a, [(150, 150, 3300, 640), (6300, 300, 9933, 1100)], MAR_ORIG.astype(np.uint8))
    a = rampa(a, MAR_ORIG, np.array([0xF5, 0xF5, 0xD6], np.float32), VERDE, CREMA)
    guardar(Image.fromarray(a), 'mapa-localizacion.jpg', 3000)
    # 2.png: la franja de arriba es solo mar + textos; se recorta.
    b = np.array(Image.open(os.path.join(MP, 'png', '2.png')).convert('RGB'))[2350:]
    b = rampa(b, MAR_ORIG, TIERRA_ORIG, VERDE, CREMA)
    guardar(Image.fromarray(b), 'mapa-entorno.jpg', 3000)


def planos():
    src = os.path.join(MP, 'salida')
    for n in ('general', 'etapas', 'etapas-limpio', 'etapa-1', 'etapa-2', 'etapa-3', 'etapa-4'):
        im = Image.open(os.path.join(src, f'masterplan-{n}-2400.webp')).convert('RGBA')
        fondo = Image.new('RGBA', im.size, tuple(int(c) for c in CREMA) + (255,))
        fondo.alpha_composite(im)
        guardar(fondo.convert('RGB'), f'plano-{n}.jpg', 2400, q=85)


def villas():
    # PT2 2, 5 y 6 llegaron en la parte 2 del zip (parte-2/PNG).
    for archivo, nombre in (('PT2 2.png', 'villa-horizonte'), ('PT2 3.png', 'villa-esencia'), ('PT2 4.png', 'villa-armonia'),
                            ('PT2 5.png', 'villa-ambar'), ('PT2 6.png', 'villa-remanso')):
        ruta = os.path.join(MP, 'png', archivo)
        if not os.path.exists(ruta):
            ruta = os.path.join(MP, 'parte-2', 'PNG', archivo)
        im = Image.open(ruta).convert('RGBA')
        fondo = Image.new('RGB', im.size, 'white')
        fondo.paste(im, mask=im.getchannel('A'))
        a = np.array(fondo)
        zona = a[700:5700, 2700:]
        tinta = zona.min(axis=2) < 235
        ys, xs = np.where(tinta)
        y0, y1 = ys.min() + 700 - 40, ys.max() + 700 + 40
        x0, x1 = xs.min() + 2700 - 40, min(xs.max() + 2700 + 40, a.shape[1])
        c = a[y0:y1, x0:x1]
        c = rampa(c, np.zeros(3, np.float32), np.full(3, 255, np.float32), VERDE, CREMA, gamma=1.6)  # línea fina: algo más de contraste
        guardar(Image.fromarray(c), f'{nombre}.jpg', 2400, q=84)


def portada():
    im = Image.open(os.path.join(REPO, 'public', 'images', 'bahiamar-aerial-poster.webp')).convert('RGB')
    guardar(im, 'portada-aerea.jpg', 2200, q=80)
    iso = Image.open(os.path.join(REPO, 'public', 'images', 'bahiamar-isotype.png')).convert('RGBA')
    alfa = iso.getchannel('A')
    for nombre, color in (('isotipo-crema.png', (0xEF, 0xEE, 0xE9)), ('isotipo-verde.png', (0x04, 0x33, 0x2F))):
        im = Image.new('RGBA', iso.size, color + (0,))
        im.putalpha(alfa)
        im.save(os.path.join(OUT, nombre))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    mapas()
    planos()
    villas()
    portada()
