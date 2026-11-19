"""
Páginas de los PSB del folleto sacadas de su imagen FUSIONADA, descomprimida
fila a fila (RLE/PackBits) y recortada por columnas: así no hay que componer
el lienzo entero (psd-tools pedía 16,8 GB para el de 351 MP).

Cada página mide 9933 x 7015 y están cada 10033 px en horizontal y cada
7115 px en vertical (100 px de separación). Necesita psd-tools en
C:/Users/kevin/.claude-work/tools/pylibs-psd.

    python -I psb-paginas.py <archivo.psb> <carpeta salida> <páginas> [png1 png2 ...]

<páginas>: lista separada por comas. «3» = fila 0, columna 3; «1:2» = fila 1,
columna 2. Si se pasan PNG (uno por página, en el mismo orden; «-» para no
comparar), se imprime la diferencia media con cada uno (0-255).

Comprobado (parte 1): la página 2 del PSB «CUADROS AREAS BLANCO» difiere de
6.png del zip en 0,75/255 de media.
"""
import os
import sys

import numpy as np

sys.path.insert(0, 'C:/Users/kevin/.claude-work/tools/pylibs-psd')
from PIL import Image  # noqa: E402
from psd_tools import PSDImage  # noqa: E402
from psd_tools.compression._rle import decode  # noqa: E402
from psd_tools.psd.parse_limits import ParseLimits  # noqa: E402

Image.MAX_IMAGE_PIXELS = None
PW, PH, DX, DY = 9933, 7015, 10033, 7115


def main():
    psb, out, paginas = sys.argv[1], sys.argv[2], sys.argv[3].split(',')
    refs = sys.argv[4:]
    psd = PSDImage.open(psb, parse_limits=ParseLimits(max_objects=50_000_000))
    rec = psd._record
    W, H, C = rec.header.width, rec.header.height, rec.header.channels
    assert rec.image_data.compression.value == 1, 'solo RLE'
    data = rec.image_data.data
    n = H * C
    counts = np.frombuffer(data[:n * 4], dtype='>u4').astype(np.int64)  # PSB: 4 bytes por fila
    offs = n * 4 + np.concatenate([[0], np.cumsum(counts)[:-1]])
    print(f'{os.path.basename(psb)}: {W}x{H}, {C} canales', flush=True)
    os.makedirs(out, exist_ok=True)
    for i, p in enumerate(paginas):
        fila, col = (int(v) for v in p.split(':')) if ':' in p else (0, int(p))
        x0, y0 = col * DX, fila * DY
        buf = np.zeros((PH, PW, 3), np.uint8)
        for c in range(3):
            for y in range(PH):
                k = c * H + y0 + y
                row = np.frombuffer(decode(data[offs[k]:offs[k] + counts[k]], W), np.uint8)
                buf[y, :, c] = row[x0:x0 + PW]
        nombre = f'psb-f{fila}c{col}.png'
        Image.fromarray(buf).save(os.path.join(out, nombre))
        msg = nombre
        if i < len(refs) and refs[i] != '-':
            ref = Image.open(refs[i]).convert('RGBA')
            fondo = Image.new('RGB', ref.size, 'white')
            fondo.paste(ref, mask=ref.getchannel('A'))
            d = np.abs(buf.astype(np.int16) - np.asarray(fondo, np.int16))
            msg += f'  vs {os.path.basename(refs[i])}: dif media {d.mean():.2f}, píxeles que cambian >40: {(d.max(axis=2) > 40).mean() * 100:.2f} %'
        print(msg, flush=True)


if __name__ == '__main__':
    main()
