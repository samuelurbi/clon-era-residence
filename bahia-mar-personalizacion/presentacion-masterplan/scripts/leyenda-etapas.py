"""
Qué tipos de villa, amenidades y elementos de vialidad lleva cada lámina de
etapa del folleto. El folleto los marca con un círculo relleno a la derecha
del rótulo de la leyenda («... se encuentran identificados en el plano y en
la leyenda mediante un círculo»). Los círculos son gráficos, no texto, así
que se detectan en el PNG:

  1. Filas de la leyenda: proyección horizontal de la tinta en la columna de
     texto, dentro de la caja de cada bloque (cajas sacadas de las capas de
     texto del PSB; mismas coordenadas en las cuatro láminas de etapa).
  2. Círculos: componentes oscuros casi cuadrados, de 22-70 px y rellenos
     (>68 % del cuadro). Las letras «o», «e», «a» son anillos o no llenan.
  3. Cada círculo va a la fila cuyo centro está más cerca.

Uso (desde la raíz del repo):
    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/leyenda-etapas.py [--control carpeta]
Escribe presentacion-masterplan/leyenda-etapas.json.
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(AQUI)
MP = os.path.join(PRES, '..', 'masterplan-2026-11-18')
LAMINAS = {1: ('parte-2/PNG', '5.png'), 2: ('png', '6.png'), 3: ('parte-2/PNG', '7.png'), 4: ('png', '8.png')}

TIPOS = ['A', 'B', 'C', 'D', 'E']
AMENIDADES = ['Recepción', 'Gimnasio', 'Parque infantil', 'Canchas deportivas', 'Restaurantes', 'Lagunas',
              'Centro de atención integral', 'Área comercial', 'Hotel boutique', 'Casa club', 'Salón de fiestas',
              'Spa, chozas y meditación', 'Zona boscosa y río', 'Zona de parrilla', 'Piscinas', 'Aguas termales',
              'Coworking', 'Mirador', 'Centro de meditación y sanación', 'Fogatas', 'Zona de senderismo', 'Cascada']
VIALIDAD = ['Ingresos', 'Vías', 'Senderos peatonales', 'Estacionamientos']
# Cajas (x0, y0, x1, y1) de cada bloque en la página, de las capas de texto del
# PSB «CUADROS AREAS BLANCO» (página de la Etapa I, x - 10033). La x final se
# alarga para alcanzar el círculo, que va detrás del rótulo.
BLOQUES = {'tipos': ((7180, 840, 8900, 1540), TIPOS),
           'amenidades': ((7180, 2085, 9300, 5320), AMENIDADES),
           'vialidad': ((7180, 5916, 9100, 6444), VIALIDAD)}


def filas(tinta, n):
    """Centros de las n filas de texto, por proyección horizontal."""
    perfil = tinta.sum(axis=1) > 0
    lab, k = ndimage.label(perfil)
    bandas = [np.where(lab == i)[0] for i in range(1, k + 1)]
    bandas = [b for b in bandas if len(b) >= 12]
    centros = [(b[0] + b[-1]) / 2 for b in bandas]
    if len(centros) != n:
        raise SystemExit(f'esperaba {n} filas y salen {len(centros)}')
    return centros


def main():
    control = sys.argv[sys.argv.index('--control') + 1] if '--control' in sys.argv else None
    res = {}
    for etapa, (carpeta, archivo) in LAMINAS.items():
        im = Image.open(os.path.join(MP, carpeta, archivo)).convert('RGBA')
        fondo = Image.new('RGB', im.size, 'white')
        fondo.paste(im, mask=im.getchannel('A'))
        a = np.asarray(fondo)
        tinta_total = a.min(axis=2) < 150
        res[etapa] = {}
        marcas = []
        for nombre, ((x0, y0, x1, y1), items) in BLOQUES.items():
            zona = tinta_total[y0:y1, x0:x1]
            # Filas: solo la columna de texto (los círculos van más a la derecha
            # y no cambian el número de filas).
            centros = filas(zona[:, :600], len(items))
            lab, k = ndimage.label(zona)
            sel = []
            for i, sl in enumerate(ndimage.find_objects(lab), start=1):
                h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
                if not (22 <= w <= 70 and 22 <= h <= 70 and 0.8 <= w / h <= 1.25):
                    continue
                if (lab[sl] == i).mean() < 0.68:
                    continue
                cy = (sl[0].start + sl[0].stop) / 2
                fila = int(np.argmin([abs(cy - c) for c in centros]))
                sel.append(items[fila])
                marcas.append((x0 + sl[1].start, y0 + sl[0].start, x0 + sl[1].stop, y0 + sl[0].stop))
            res[etapa][nombre] = [it for it in items if it in sel]
        print(f'Etapa {etapa} ({archivo}):', json.dumps(res[etapa], ensure_ascii=False))
        if control:
            os.makedirs(control, exist_ok=True)
            c = fondo.crop((6900, 700, 9500, 6600)).copy()
            d = ImageDraw.Draw(c)
            for (a0, b0, a1, b1) in marcas:
                d.rectangle((a0 - 6900 - 8, b0 - 700 - 8, a1 - 6900 + 8, b1 - 700 + 8), outline=(230, 0, 0), width=6)
            c.resize((c.width // 4, c.height // 4)).save(os.path.join(control, f'leyenda-etapa-{etapa}.jpg'), quality=80)
    with open(os.path.join(PRES, 'leyenda-etapas.json'), 'w', encoding='utf-8') as fh:
        json.dump(res, fh, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
