"""
Páginas del PSB del folleto (5 láminas de 9933 x 7015 una al lado de otra,
cada 10033 px: 0 master plan, 1-4 Etapas I-IV) sacadas de su imagen
FUSIONADA, descomprimida fila a fila (RLE/PackBits) y recortada por columnas.
Así no hay que componer las 351 MP enteras (psd-tools pedía 16,8 GB).
Necesita psd-tools en C:/Users/kevin/.claude-work/tools/pylibs-psd.

    python -I psb-paginas.py <archivo.psb> <carpeta salida> 1,3 [png/6.png para comparar con la 2]

Comprobado: la página 2 difiere de 6.png del zip en 0,75/255 de media.
"""
import sys, os, time, struct
sys.path.insert(0, 'C:/Users/kevin/.claude-work/tools/pylibs-psd')
import numpy as np
from psd_tools import PSDImage
from psd_tools.psd.parse_limits import ParseLimits
from psd_tools.compression._rle import decode
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
psd = PSDImage.open(sys.argv[1], parse_limits=ParseLimits(max_objects=50_000_000))
rec = psd._record
W, H, C = rec.header.width, rec.header.height, rec.header.channels
comp = rec.image_data.compression; data = rec.image_data.data
print('W H C', W, H, C, 'comp', comp, 'bytes', len(data), 'mode', rec.header.color_mode, flush=True)
assert comp.value == 1
nrows = H * C
counts = np.frombuffer(data[:nrows*4], dtype='>u4').astype(np.int64)   # PSB: 4 bytes por fila
offs = nrows*4 + np.concatenate([[0], np.cumsum(counts)[:-1]])
pages = [int(p) for p in sys.argv[3].split(',')]
out = sys.argv[2]; os.makedirs(out, exist_ok=True)
buf = {k: np.zeros((H, 9933, 3), np.uint8) for k in pages}
t = time.time()
for c in range(3):
    for y in range(H):
        i = c*H + y
        row = np.frombuffer(decode(data[offs[i]:offs[i]+counts[i]], W), np.uint8)
        for k in pages:
            buf[k][y, :, c] = row[k*10033:k*10033+9933]
    print('canal', c, round(time.time()-t, 1), flush=True)
for k in pages:
    Image.fromarray(buf[k]).save(os.path.join(out, f'psb-pag{k}.png'))
if len(sys.argv) > 4 and 2 in pages:
    ref = np.asarray(Image.open(sys.argv[4]).convert('RGB'), np.int16)
    print('pag2 vs 6.png dif media', round(float(np.abs(buf[2].astype(np.int16)-ref).mean()), 2))
