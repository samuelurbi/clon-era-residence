"""
Comparaciones lado a lado: lámina de la presentación (izquierda) y su lámina
original del folleto (derecha), para revisar que no se pierde información.

Uso (desde la raíz del repo, después de exportar.mjs --capturas):
    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/comparar.py v4
Escribe salida/capturas-<versión>/comparar-NN.jpg.
"""
import os
import sys

from PIL import Image, ImageDraw

Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(AQUI)
MP = os.path.join(PRES, '..', 'masterplan-2026-11-18')
P1, P2 = os.path.join(MP, 'png'), os.path.join(MP, 'parte-2', 'PNG')

# lámina de la v4 -> original(es) del folleto
PARES = {
    4: [(P2, '3.png'), (P1, 'MASTER PLAN CON AREAS DE LOTES BLANCO.png')],
    5: [(P2, '4.png')],
    6: [(P2, '5.png')], 7: [(P1, '6.png')], 8: [(P2, '7.png')], 9: [(P1, '8.png')],
    10: [(P1, 'PT2 1.png')], 11: [(P2, 'PT2 2.png')], 12: [(P1, 'PT2 3.png')],
    13: [(P1, 'PT2 4.png')], 14: [(P2, 'PT2 5.png')], 15: [(P2, 'PT2 6.png')],
}


def abrir(carpeta, nombre, ancho):
    im = Image.open(os.path.join(carpeta, nombre)).convert('RGBA')
    f = Image.new('RGB', im.size, 'white')
    f.paste(im, mask=im.getchannel('A'))
    return f.resize((ancho, round(f.height * ancho / f.width)), Image.LANCZOS)


def main(version):
    dir_ = os.path.join(PRES, 'salida', f'capturas-{version}')
    W = 1400
    for n, origs in PARES.items():
        nueva = Image.open(os.path.join(dir_, f'lamina-{n:02d}.jpg')).convert('RGB')
        nueva = nueva.resize((W, round(nueva.height * W / nueva.width)), Image.LANCZOS)
        ors = [abrir(c, f, W if len(origs) == 1 else W // 2 - 5) for c, f in origs]
        H = nueva.height + 36
        lienzo = Image.new('RGB', (2 * W + 20, H), (120, 120, 120))
        d = ImageDraw.Draw(lienzo)
        lienzo.paste(nueva, (0, 36))
        d.text((10, 10), f'{version} · lámina {n}', fill='white')
        x = W + 20
        for (c, f), o in zip(origs, ors):
            lienzo.paste(o, (x, 36))
            d.text((x + 10, 10), f'original · {f}', fill='white')
            x += o.width + 10
        ruta = os.path.join(dir_, f'comparar-{n:02d}.jpg')
        lienzo.save(ruta, quality=82)
        print(ruta)


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'v4')
