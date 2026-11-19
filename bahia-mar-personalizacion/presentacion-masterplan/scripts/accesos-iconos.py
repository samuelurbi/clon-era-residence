"""
v4: lo que el folleto tenía y la presentación había perdido.

1. ACCESOS (icono de arco + flecha + rótulo «Acceso principal/secundario/
   complementario») de las láminas de master plan y de las etapas I, II y IV.
   Posiciones exactas de las capas «ICONOS ENTRADA» y de texto del PSB pt1
   (comprobadas una a una: las demás copias del PSB están ocultas o tapadas).
   Se guardan como fracciones del recorte de cada plano para dibujarlas en
   SVG/HTML sobre la imagen, con la paleta de la web. La dirección de cada
   flecha se mide en el PNG: el centro de masas del triángulo cae del lado
   de su base, y la punta apunta al lado contrario.
   El master plan de la presentación sale de la lámina BLANCA, que no tiene
   accesos; los de 3.png (fondo verde) se trasladan con la relación entre
   las cajas del plano en una y otra lámina.

2. MARCADORES de la lámina «Etapas de desarrollo» (cuadradito de cada etapa),
   en fracciones del recorte limpio.

3. ICONOS DE LA LEYENDA de amenidades y de «Ingresos», recortados de la
   leyenda de la lámina de la Etapa I (5.png) y teñidos de #04332F con
   transparencia.

Uso (desde la raíz del repo):
    python -I bahia-mar-personalizacion/presentacion-masterplan/scripts/accesos-iconos.py
Escribe img/iconos/*.png y capas-v4.json.
"""
import json
import os

import numpy as np
from PIL import Image
from scipy import ndimage

Image.MAX_IMAGE_PIXELS = None
AQUI = os.path.dirname(os.path.abspath(__file__))
PRES = os.path.dirname(AQUI)
MP = os.path.join(PRES, '..', 'masterplan-2026-11-18')
RECORTES = json.load(open(os.path.join(MP, 'salida', 'masterplan.json'), encoding='utf-8'))
VERDE = (0x04, 0x33, 0x2F)

# (icono, flecha, rótulo, texto) en coordenadas de página del PNG de origen.
ACCESOS = {
    'general': ('parte-2/PNG/3.png', [
        ((5419, 2189, 5588, 2364), (5274, 2293, 5359, 2366), (5356, 2410, 5659, 2550), 'Acceso principal'),
        ((4491, 3523, 4660, 3698), (4293, 3827, 4382, 3905), (4383, 3743, 4763, 3870), 'Acceso secundario'),
        ((1261, 3639, 1430, 3814), (1547, 3771, 1636, 3850), (1064, 3854, 1631, 3994), 'Acceso complementario'),
    ]),
    'etapa-1': ('parte-2/PNG/5.png', [
        ((6184, 4418, 6493, 4736), (5917, 4606, 6071, 4738), (6066, 4819, 6621, 5073), 'Acceso principal')]),
    'etapa-2': ('png/6.png', [
        ((5508, 416, 5817, 734), (5145, 969, 5306, 1109), (5308, 816, 6005, 1048), 'Acceso secundario')]),
    'etapa-4': ('png/8.png', [
        ((2284, 2047, 2593, 2365), (2174, 2703, 2311, 2865), (1922, 2438, 2961, 2693), 'Acceso complementario')]),
}
MARCADORES = [(1, (4905, 811, 4988, 894)), (3, (4081, 2623, 4164, 2706)),
              (4, (3315, 3699, 3398, 3782)), (2, (4230, 5236, 4313, 5319))]

AMENIDADES = ['Recepción', 'Gimnasio', 'Parque infantil', 'Canchas deportivas', 'Restaurantes', 'Lagunas',
              'Centro de atención integral', 'Área comercial', 'Hotel boutique', 'Casa club', 'Salón de fiestas',
              'Spa, chozas y meditación', 'Zona boscosa y río', 'Zona de parrilla', 'Piscinas', 'Aguas termales',
              'Coworking', 'Mirador', 'Centro de meditación y sanación', 'Fogatas', 'Zona de senderismo', 'Cascada']
VIALIDAD = ['Ingresos', 'Vías', 'Senderos peatonales', 'Estacionamientos']


def abrir(rel):
    im = Image.open(os.path.join(MP, rel)).convert('RGBA')
    f = Image.new('RGB', im.size, 'white')
    f.paste(im, mask=im.getchannel('A'))
    return np.asarray(f).astype(np.int16)


def caja_plano(a, fondo):
    """Caja de la mancha más grande distinta del fondo (a 1/4)."""
    d = np.abs(a[::4, ::4] - np.array(fondo)).max(axis=2) > 40
    d = ndimage.binary_closing(d, iterations=3)
    lab, n = ndimage.label(d)
    k = int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1)))) + 1
    ys, xs = np.where(lab == k)
    return xs.min() * 4, ys.min() * 4, xs.max() * 4 + 4, ys.max() * 4 + 4


def direccion(a, caja, fondo):
    x0, y0, x1, y1 = caja
    reg = a[y0:y1, x0:x1]
    tinta = np.abs(reg - np.array(fondo)).max(axis=2) > 60
    ys, xs = np.where(tinta)
    cx, cy = xs.mean(), ys.mean()
    mx, my = (x1 - x0) / 2, (y1 - y0) / 2
    # La punta es el píxel de tinta más alejado del centro de masas (el
    # centro de masas de un triángulo cae a 1/3 de la base): su ángulo es
    # la dirección de la flecha, en grados (0 = derecha, 90 = abajo).
    d2 = (xs - cx) ** 2 + (ys - cy) ** 2
    k = int(np.argmax(d2))
    return round(float(np.degrees(np.arctan2(ys[k] - cy, xs[k] - cx))), 1)


def main():
    out = {'accesos': {}, 'marcadores': [], 'iconos': {}}
    # --- accesos ---
    for clave, (rel, lista) in ACCESOS.items():
        a = abrir(rel)
        fondo = (0x00, 0x43, 0x3F) if clave == 'general' else (255, 255, 255)
        rec = RECORTES['masterplan-' + clave]['recorte']
        cx0, cy0, cx1, cy1 = rec
        if clave == 'general':
            # 3.png (verde) -> lámina blanca: misma figura, otra escala y sitio.
            bx = caja_plano(a, fondo)
            ab = abrir('png/MASTER PLAN CON AREAS DE LOTES BLANCO.png')
            bb = caja_plano(ab, (255, 255, 255))
            sx = (bb[2] - bb[0]) / (bx[2] - bx[0])
            sy = (bb[3] - bb[1]) / (bx[3] - bx[1])
            print(f'general: 3.png {bx} -> blanca {bb}  escala {sx:.4f} / {sy:.4f}')
            tr = lambda c: (bb[0] + (c[0] - bx[0]) * sx, bb[1] + (c[1] - bx[1]) * sy,
                            bb[0] + (c[2] - bx[0]) * sx, bb[1] + (c[3] - bx[1]) * sy)
        else:
            tr = lambda c: c
        w, h = cx1 - cx0, cy1 - cy0
        frac = lambda c: [round((c[0] - cx0) / w, 5), round((c[1] - cy0) / h, 5), round((c[2] - c[0]) / w, 5), round((c[3] - c[1]) / h, 5)]
        lst = []
        for ico, fle, rot, texto in lista:
            lst.append({'icono': frac(tr(ico)), 'flecha': frac(tr(fle)), 'angulo': direccion(a, fle, fondo),
                        'rotulo': frac(tr(rot)), 'texto': texto})
        # Color: crema si el icono o el rótulo caen sobre el plano oscuro; verde si caen fuera.
        plano = Image.open(os.path.join(PRES, 'img', f'plano-{clave}.jpg')).convert('L')
        for acc in lst:
            for parte in ('icono', 'rotulo'):
                fx, fy, fw, fh = acc[parte]
                x0, y0 = int(max(fx, 0) * plano.width), int(max(fy, 0) * plano.height)
                x1, y1 = int(min(fx + fw, 1) * plano.width), int(min(fy + fh, 1) * plano.height)
                lum = np.asarray(plano.crop((x0, y0, x1, y1))).mean() / 255 if x1 > x0 and y1 > y0 else 1.0
                acc[parte + '_claro'] = bool(lum < 0.6)
        out['accesos'][clave] = lst
        print(clave, json.dumps(lst, ensure_ascii=False))
    # --- marcadores de la lámina de etapas ---
    cx0, cy0, cx1, cy1 = RECORTES['masterplan-etapas-limpio']['recorte']
    for e, (x0, y0, x1, y1) in MARCADORES:
        out['marcadores'].append({'etapa': e, 'x': round(((x0 + x1) / 2 - cx0) / (cx1 - cx0), 5),
                                  'y': round(((y0 + y1) / 2 - cy0) / (cy1 - cy0), 5),
                                  'lado': round((x1 - x0) / (cx1 - cx0), 5)})
    # --- iconos de la leyenda (lámina de la Etapa I) ---
    a = abrir('parte-2/PNG/5.png')
    dst = os.path.join(PRES, 'img', 'iconos')
    os.makedirs(dst, exist_ok=True)
    for (y0, y1), items in (((2085, 5320), AMENIDADES), ((5916, 6444), VIALIDAD)):
        texto = a[y0:y1, 7180:7780].min(axis=2) < 150
        lab, k = ndimage.label(texto.sum(axis=1) > 0)
        bandas = [np.where(lab == i)[0] for i in range(1, k + 1)]
        bandas = [b for b in bandas if len(b) >= 12]
        assert len(bandas) == len(items), (len(bandas), len(items))
        for (b, nombre) in zip(bandas, items):
            cy = y0 + (b[0] + b[-1]) // 2
            reg = a[cy - 45:cy + 45, 6990:7175]
            dist = np.abs(reg - 255).max(axis=2)
            tinta = dist > 25
            if tinta.sum() < 40:
                out['iconos'][nombre] = None
                continue
            ys, xs = np.where(tinta)
            reg = reg[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            d = np.abs(reg - 255).max(axis=2).astype(np.float32)
            luz = reg.min(axis=2)
            if luz.min() > 150:                     # muestra de color clara (lagunas, zona boscosa...)
                out['iconos'][nombre] = None
                continue
            alfa = np.clip(d / 140.0, 0, 1)
            rgba = np.zeros(reg.shape[:2] + (4,), np.uint8)
            rgba[..., :3] = VERDE
            rgba[..., 3] = (alfa * 255).astype(np.uint8)
            fn = 'icono-' + ''.join(c for c in nombre.lower().replace(' ', '-') if c.isalnum() or c == '-')
            fn = fn.translate(str.maketrans('áéíóúñ', 'aeioun')) + '.png'
            Image.fromarray(rgba, 'RGBA').save(os.path.join(dst, fn))
            out['iconos'][nombre] = 'img/iconos/' + fn
    print('iconos:', {k: (v.split('/')[-1] if v else None) for k, v in out['iconos'].items()})
    with open(os.path.join(PRES, 'capas-v4.json'), 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
