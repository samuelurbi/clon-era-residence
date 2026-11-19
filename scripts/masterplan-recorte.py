"""
Master plan de Bahía Mar: del folleto A3 (PNG de 9933x7015, 300 ppp) a
imágenes web sin fondo y con la paleta de la web.

Uso (desde fuera de la carpeta de los PNG, con Python aislado):
    python -I scripts/masterplan-recorte.py <carpeta PNG> <carpeta salida>

Qué hace con cada lámina (ver LAMINAS):
  1. Se queda solo con el dibujo del plano: la mancha no blanca más grande
     de la página. Fuera quedan título, leyenda, tabla de lotes y logo
     (en la web la leyenda va en HTML, legible en cualquier pantalla).
  2. Quita el fondo blanco que toca el borde del plano (transparente). El
     blanco que queda DENTRO (números de lote, senderos) se conserva.
  3. Recolorea a la paleta de la web con un mapa de degradado por
     luminancia: #022725 (verde profundo) -> #EFEEE9 (crema). Así los cinco
     tipos de villa siguen distinguiéndose por claridad, como en el
     original. Las vías (gris neutro) pasan a arena y las lagunas a un
     aguamarina apagado, para que no se confundan con los lotes.
  4. Exporta WebP con alfa a 800/1200/1600/2400 px de ancho y un PNG de
     2400 px para quien necesite el máster.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None

LAMINAS = {
    'masterplan-general': 'MASTER PLAN CON AREAS DE LOTES BLANCO.png',
    'masterplan-etapa-2': '6.png',
    'masterplan-etapa-4': '8.png',
    # Etapas I y III: no vinieron en PNG; son las páginas 2 y 4 de la imagen
    # fusionada del PSB (ver presentacion-masterplan/scripts/psb-paginas.py).
    'masterplan-etapa-1': ('../psb-paginas/psb-pag1.png', (0xCF, 0xF8, 0xF5)),
    'masterplan-etapa-3': ('../psb-paginas/psb-pag3.png', (0xCF, 0xF8, 0xF5)),
    # Parte 2 del zip (19-11-2026): «Etapas de desarrollo y amenidades principales».
    'masterplan-etapas': '../parte-2/PNG/4.png',
    # v4: la misma lámina SIN los cuadraditos ni las líneas de puntos que unían
    # cada etapa con su texto (en la presentación se redibujan en SVG, enteros).
    # Cajas exactas de las capas «TEXTOS ETAPAS» del PSB pt1 (fila 1, col. 2).
    'masterplan-etapas-limpio': {'archivo': '../parte-2/PNG/4.png', 'limpiar': [
        (4905, 811, 4988, 894), (4081, 2623, 4164, 2706), (3315, 3699, 3398, 3782), (4230, 5236, 4313, 5319),
        (5002, 841, 6910, 859), (4164, 2655, 6912, 2673), (3370, 3731, 6928, 3749), (4326, 5265, 6924, 5283)]},
}
ANCHOS = (800, 1200, 1600, 2400)

OSCURO = np.array([0x02, 0x27, 0x25], np.float32)   # --brand-500--velvet-plum
CLARO = np.array([0xEF, 0xEE, 0xE9], np.float32)    # --base-0--100
ARENA = np.array([0xA8, 0x93, 0x7C], np.float32)    # vías: arena (#E8D8C8 oscurecido)
AGUA = np.array([0x9C, 0xC9, 0xC1], np.float32)     # lagunas


def mascara_plano(rgb):
    blanco = (rgb.min(axis=2) >= 245)
    # 1) mancha no blanca más grande, calculada a 1/4 para ir rápido
    peq = ~blanco[::4, ::4]
    peq = ndimage.binary_closing(peq, iterations=3)
    lab, n = ndimage.label(peq)
    tam = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    k = int(np.argmax(tam)) + 1
    ys, xs = np.where(lab == k)
    pad = 12
    y0, y1 = max(ys.min() * 4 - pad, 0), min(ys.max() * 4 + 4 + pad, rgb.shape[0])
    x0, x1 = max(xs.min() * 4 - pad, 0), min(xs.max() * 4 + 4 + pad, rgb.shape[1])
    sub_blanco = blanco[y0:y1, x0:x1]
    # 2) fondo = blanco conectado con el borde del recorte
    lab2, _ = ndimage.label(sub_blanco)
    borde = np.unique(np.concatenate([lab2[0], lab2[-1], lab2[:, 0], lab2[:, -1]]))
    borde = borde[borde > 0]
    fondo = np.isin(lab2, borde)
    # 3) fuera también lo no blanco que no sea el plano (texto suelto cerca)
    lab3, n3 = ndimage.label(~fondo)
    tam3 = ndimage.sum(np.ones_like(lab3), lab3, range(1, n3 + 1))
    plano = lab3 == (int(np.argmax(tam3)) + 1)
    plano = ndimage.binary_fill_holes(plano)
    return (y0, y1, x0, x1), plano


def limpiar(rgb, cajas, pad=10):
    """Borra cada caja interpolando en vertical entre la fila de encima y la de debajo."""
    a = rgb.astype(np.float32).copy()
    for x0, y0, x1, y1 in cajas:
        x0, y0, x1, y1 = x0 - pad, y0 - pad, x1 + pad, y1 + pad
        arriba, abajo = a[y0 - 1, x0:x1], a[y1, x0:x1]
        for y in range(y0, y1):
            t = (y - y0 + 1) / (y1 - y0 + 1)
            a[y, x0:x1] = arriba * (1 - t) + abajo * t
    return np.clip(a + 0.5, 0, 255).astype(np.uint8)


def recolorear(rgb, laguna=None):
    f = rgb.astype(np.float32)
    r, g, b = f[..., 0], f[..., 1], f[..., 2]
    lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255.0
    out = OSCURO + (CLARO - OSCURO) * lum[..., None]
    # vías: gris neutro (g ~ r) de luminancia media
    neutro = np.clip(1 - np.abs(g - r) / 10.0, 0, 1) * np.clip(1 - np.abs(b - r) / 10.0, 0, 1)
    ventana = np.clip((lum - 0.12) / 0.06, 0, 1) * np.clip((0.40 - lum) / 0.06, 0, 1)
    w = (neutro * ventana)[..., None]
    out = out * (1 - w) + ARENA * w
    # lagunas: cian claro (b y g muy por encima de r)
    cian = np.clip(((b - r) - 30) / 30.0, 0, 1) * np.clip((lum - 0.55) / 0.1, 0, 1)
    if laguna is not None:
        # En el PSB la laguna es #CFF8F5 (en los PNG, #BDF8F5) y el detector de
        # arriba solo la pilla a medias: se añade la cercanía a su color exacto.
        d = np.sqrt(((f - np.array(laguna, np.float32)) ** 2).sum(axis=2))
        # Radio 30: el gris de estacionamientos (#E0E0E0) queda a 36, fuera.
        cian = np.maximum(cian, np.clip(1 - d / 30.0, 0, 1))
    w = cian[..., None]
    out = out * (1 - w) + AGUA * w
    return np.clip(out + 0.5, 0, 255).astype(np.uint8)


def main(src, dst):
    os.makedirs(dst, exist_ok=True)
    resumen = {}
    for nombre, archivo in LAMINAS.items():
        cajas = []
        if isinstance(archivo, dict):
            archivo, laguna, cajas = archivo['archivo'], archivo.get('laguna'), archivo.get('limpiar', [])
        else:
            archivo, laguna = archivo if isinstance(archivo, tuple) else (archivo, None)
        im = Image.open(os.path.join(src, archivo)).convert('RGB')
        rgb = np.asarray(im)
        if cajas:
            rgb = limpiar(rgb, cajas)
        (y0, y1, x0, x1), plano = mascara_plano(rgb)
        sub = recolorear(rgb[y0:y1, x0:x1], laguna)
        alfa = (plano * 255).astype(np.uint8)
        rgba = Image.fromarray(np.dstack([sub, alfa]), 'RGBA')
        resumen[nombre] = {'origen': archivo, 'recorte': [int(x0), int(y0), int(x1), int(y1)], 'tam': list(rgba.size), 'salidas': {}}
        for ancho in ANCHOS:
            if ancho > rgba.width:
                continue
            alto = round(rgba.height * ancho / rgba.width)
            v = rgba.resize((ancho, alto), Image.LANCZOS)
            ruta = os.path.join(dst, f'{nombre}-{ancho}.webp')
            v.save(ruta, 'WEBP', quality=84, method=6, alpha_quality=90)
            resumen[nombre]['salidas'][os.path.basename(ruta)] = [ancho, alto, os.path.getsize(ruta)]
            if ancho == 2400:
                ruta = os.path.join(dst, f'{nombre}-{ancho}.png')
                v.save(ruta, 'PNG', optimize=True)
                resumen[nombre]['salidas'][os.path.basename(ruta)] = [ancho, alto, os.path.getsize(ruta)]
        print(nombre, rgba.size, flush=True)
    with open(os.path.join(dst, 'masterplan.json'), 'w', encoding='utf-8') as fh:
        json.dump(resumen, fh, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
