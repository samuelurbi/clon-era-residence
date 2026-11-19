/* ============================================================
 *  Presentación del master plan de Bahía Mar -> index.html
 *
 *  Formato: A3 apaisado (420 × 297 mm, la proporción de las láminas
 *  originales de 9933 × 7015 px). Una <section class="slide"> por página.
 *
 *  Uso:  node scripts/construir.mjs   (desde presentacion-masterplan/)
 *  Luego: node scripts/exportar.mjs   (PDF + capturas de revisión)
 *
 *  Fuentes de cada dato:
 *   - lotes.json: la tabla «Bahia_Mar_Unidades_Etapa_Tipos» (7 PDF
 *     vectoriales incrustados en el PSB del folleto), 233 lotes.
 *   - Textos de etapas, master plan y amenidades: capas de texto del PSB.
 *   - Textos de ubicación y de las villas B y C: láminas 1, 2, PT2 3, PT2 4.
 *   - Niveles, habitaciones, baños y frases de las villas: data/villas*.ts
 *     de la web (cuadran con el folleto en B y C).
 *   - Contacto: data/contact.ts de la web.
 *  Nombres de tipo: los de la web (A Horizonte, B Esencia, C Armonía,
 *  D Ámbar, E Remanso), no los del folleto.
 * ============================================================ */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PRES = join(dirname(fileURLToPath(import.meta.url)), '..');
const lotes = JSON.parse(readFileSync(join(PRES, 'lotes.json'), 'utf8'));
/* v4: amenidades marcadas con círculo en cada lámina de etapa (leyenda-etapas.py)
   y accesos, marcadores e iconos de leyenda (accesos-iconos.py). */
const LEYENDA = JSON.parse(readFileSync(join(PRES, 'leyenda-etapas.json'), 'utf8'));
const CAPAS = JSON.parse(readFileSync(join(PRES, 'capas-v4.json'), 'utf8'));
const esc = (o) => JSON.stringify(o).replace(/'/g, '&#39;');

const TIPOS = {
  A: { villa: 'Villa Horizonte', color: '#0a2e2c', niveles: 'Dos niveles', hab: 4, banos: 4, frase: 'Arquitectura de gran presencia, para una vida sin límites.' },
  B: { villa: 'Villa Esencia', color: '#6b7f7b', niveles: 'Dos niveles', hab: 3, banos: 3, frase: 'La elegancia en su forma más esencial.' },
  C: { villa: 'Villa Armonía', color: '#4d6663', niveles: 'Un nivel', hab: 2, banos: 2, frase: 'Todo el privilegio de Bahía Mar, en un solo nivel.' },
  D: { villa: 'Villa Ámbar', color: '#acb6b2', niveles: 'Un nivel', hab: 2, banos: 2, frase: 'La serenidad del Caribe, hecha arquitectura.' },
  E: { villa: 'Villa Remanso', color: '#304e4b', niveles: 'Dos niveles', hab: 3, banos: 3, frase: 'Dos niveles abiertos a un horizonte extraordinario.' },
};
const ROMANO = { 1: 'I', 2: 'II', 3: 'III', 4: 'IV' };

const ETAPAS = {
  1: { titulo: 'El comienzo de una experiencia integral.', texto: 'Esta primera etapa da la bienvenida a Bahía Mar a través de su acceso principal y reúne villas tipo E con una amplia selección de servicios, espacios recreativos, propuestas gastronómicas y áreas pensadas para la vida cotidiana.' },
  2: { titulo: 'Bienestar que nace de la naturaleza.', texto: 'Una etapa concebida para reconectar con el entorno a través de villas tipo D y E, senderos, espacios de meditación, aguas termales, lagunas y experiencias de bienestar integradas al paisaje.' },
  3: { titulo: 'Un refugio sereno entre lagunas y encuentros.', texto: 'Las villas tipo D se integran a una etapa de carácter tranquilo y residencial, acompañada por lagunas, espacios gastronómicos y recorridos que crean una atmósfera de privacidad y conexión.' },
  4: { titulo: 'El corazón social de Bahía Mar.', texto: 'Esta etapa reúne las villas tipo A, B y C alrededor de la Casa Club, las piscinas y los principales espacios sociales del proyecto. Un entorno pensado para compartir, celebrar y disfrutar el estilo de vida de Bahía Mar.' },
};

const AMENIDADES = ['Recepción', 'Gimnasio', 'Parque infantil', 'Canchas deportivas', 'Restaurantes', 'Lagunas', 'Centro de atención integral', 'Área comercial', 'Hotel boutique', 'Casa club', 'Salón de fiestas', 'Spa, chozas y meditación', 'Zona boscosa y río', 'Zona de parrilla', 'Piscinas', 'Aguas termales', 'Coworking', 'Mirador', 'Centro de meditación y sanación', 'Fogatas', 'Zona de senderismo', 'Cascada'];

const NOTA = 'Plano ilustrativo. Lotes, tipologías y amenidades pueden variar durante el proyecto.';

/* ---------- utilidades ---------- */
const m2 = (n) => n.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: 'always' });
const m2r = (n) => Math.round(n).toLocaleString('es-ES', { useGrouping: 'always' });
const NB = ' ';
/** Espacio duro antes de la última palabra: ningún titular ni párrafo acaba con una palabra sola. */
const ligar = (t) => t.replace(/ (\S+)$/, `${NB}$1`);
const de = (filtro) => lotes.filter(filtro);
const rango = (ls) => [Math.min(...ls.map((l) => l.area)), Math.max(...ls.map((l) => l.area))];
const porTipo = (ls) => Object.keys(TIPOS).map((t) => [t, ls.filter((l) => l.tipo === t)]).filter(([, v]) => v.length);
const swatch = (t) => `<span class="sw" style="background:${TIPOS[t].color}"></span>`;

let n = 0;
const total = 20; // v4: mismas láminas que la v3, con lo que faltaba del original (v3: 20; v2: 16; v1: 14)
function slide(clase, seccion, cuerpo, conPie = true) {
  n += 1;
  const pie = seccion && conPie
    ? `<footer class="pie"><span>Bahía Mar · Boutique Residences</span><span>${seccion}</span><span>${String(n).padStart(2, '0')} / ${total}</span></footer>`
    : '';
  return `<section class="slide ${clase}">${cuerpo}${pie}</section>`;
}

function leyendaTipos(ls) {
  return `<ul class="ley">${porTipo(ls).map(([t, v]) => `<li>${swatch(t)}<span class="ley-t">Tipo ${t}</span><span class="ley-n">${TIPOS[t].villa}</span><span class="ley-c">${v.length}${NB}lotes</span></li>`).join('')}</ul>`;
}

/* Leyenda de amenidades con su icono del folleto (o muestra de color si el
   folleto usa una muestra: lagunas, zona boscosa). */
const MUESTRA = { 'Lagunas': '#9cc9c1', 'Zona boscosa y río': '#d8dbd6' };
function amenidad(nombre) {
  const ico = CAPAS.iconos[nombre];
  const marca = ico ? `<img class="ico-ley" src="${ico}" alt="">` : `<span class="sw sw-ico" style="background:${MUESTRA[nombre] || '#d8dbd6'}"></span>`;
  return `<li>${marca}<span>${nombre}</span></li>`;
}
/* Vialidad y accesos, como en la leyenda del folleto. */
const VIAL = {
  'Ingresos': () => `<img class="ico-ley" src="${CAPAS.iconos['Ingresos']}" alt="">`,
  'Vías': () => '<span class="sw sw-ico linea-sw" style="background:#a8937c"></span>',
  'Senderos peatonales': () => '<span class="sw sw-ico sendero"></span>',
  'Estacionamientos': () => '<span class="sw sw-ico" style="background:#d3d7d2"></span>',
};
const vialidad = (lista) => `<ul class="amen-ico">${lista.map((v) => `<li>${VIAL[v]()}<span>${v}</span></li>`).join('')}</ul>`;
const accesos = (clave) => (CAPAS.accesos[clave] ? ` data-accesos='${esc(CAPAS.accesos[clave])}'` : '');

/* ---------- láminas ---------- */
const S = [];

S.push(slide('portada oscuro', null, `
  <div class="portada-txt">
    <img class="iso" src="img/isotipo-crema.png" alt="">
    <p class="kicker">Master plan</p>
    <h1 class="apilado">Bahía<br>Mar</h1>
    <p class="sub">Boutique Residences</p>
    <div class="linea"></div>
    <p class="lugar">Las Terrenas, Samaná<br>República Dominicana</p>
    <p class="fecha">Noviembre 2026</p>
  </div>
  <div class="portada-img"><img src="img/portada-aerea.jpg" alt=""></div>`));

S.push(slide('mapa oscuro', 'Localización', `
  <img class="mapa-full" src="img/mapa-localizacion.jpg" alt="">
  <div class="mapa-txt">
    <p class="kicker">Localización</p>
    <h2>Una ubicación que conecta con lo mejor del Caribe.</h2>
    <p class="cuerpo">En la península de Samaná, Bahía Mar se integra a uno de los destinos más cautivadores de República Dominicana, rodeado de naturaleza y conectado con lugares emblemáticos como Las${NB}Terrenas, Samaná y Santo${NB}Domingo.</p>
  </div>`));

S.push(slide('entorno oscuro', 'Entorno', `
  <div class="entorno-txt">
    <p class="kicker">Entorno</p>
    <h2>Entre playas infinitas y paisajes que invitan a${NB}quedarse.</h2>
    <p class="cuerpo">Bahía Mar forma parte de un entorno privilegiado donde las playas del Atlántico, la riqueza natural de la bahía y la esencia de Las${NB}Terrenas crean una experiencia única en cada recorrido.</p>
  </div>
  <img class="entorno-img" src="img/mapa-entorno.jpg" alt="">`, false));

{
  const etapas = [1, 2, 3, 4].map((e) => [e, de((l) => l.etapa === e)]);
  S.push(slide('plano claro', 'Master plan', `
  <div class="plano-img"><img src="img/plano-general.jpg" alt=""${accesos('general')}></div>
  <div class="plano-txt">
    <p class="kicker">Master plan</p>
    <h2>Todo un destino, diseñado en armonía.</h2>
    <p class="cuerpo">El master plan de Bahía Mar integra residencias, naturaleza, amenidades y espacios de encuentro en una propuesta concebida para disfrutar cada momento. Sus diferentes tipologías de villas y recorridos se adaptan al paisaje, ofreciendo distintas maneras de vivir el proyecto.</p>
    <div class="cols2">
      <div>
        <p class="kicker sm">Tipos de villa</p>
        ${leyendaTipos(lotes)}
        <p class="kicker sm mt">Lotes por etapa</p>
        <ul class="ley">${etapas.map(([e, ls]) => `<li><span class="ley-t">Etapa ${ROMANO[e]}</span><span class="ley-n">${porTipo(ls).map(([t]) => t).join(', ')}</span><span class="ley-c">${ls.length}${NB}lotes</span></li>`).join('')}<li class="tot"><span class="ley-t">Total</span><span class="ley-n"></span><span class="ley-c">${lotes.length}${NB}lotes</span></li></ul>
        <p class="kicker sm mt">Vialidad y accesos</p>
        ${vialidad(['Ingresos', 'Vías', 'Senderos peatonales', 'Estacionamientos'])}
        <ul class="amen-ico mt8"><li><span class="sw sw-ico" style="background:#1f3f3d"></span><span>Zonas comunes y verdes</span></li></ul>
      </div>
      <div>
        <p class="kicker sm">Amenidades</p>
        <ul class="amen-ico">${AMENIDADES.map(amenidad).join('')}</ul>
      </div>
    </div>
    <p class="nota">${NOTA}</p>
  </div>`));
}

/* Lámina 4.png de la parte 2 del zip: «Etapas de desarrollo y amenidades
   principales». Amenidades y unidades: capas de texto del PSB pt1 (fila 1,
   columna 2). Las unidades se comprueban contra lotes.json: si no cuadran,
   falla la construcción en vez de publicar una cifra distinta. */
const DESARROLLO = [
  { e: 1, color: '#748682', amen: ['Recepción', 'Gym', 'Parque infantil', 'Canchas', 'Restaurantes', 'Lagunas', 'Centro de atención integral', 'Estacionamientos', 'Comercio', 'Hotel boutique', 'Coworking'], unidades: { E: 56 } },
  { e: 2, color: '#95b4ae', amen: ['Spa, chozas y meditación', 'Aguas termales', 'Parque infantil', 'Laguna', 'Zona boscosa y río', 'Zona de senderismo', 'Cascada', 'Estacionamientos'], unidades: { D: 30, E: 23 } },
  { e: 3, color: '#425c5b', amen: ['Restaurantes', 'Lagunas', 'Estacionamientos'], unidades: { D: 54 } },
  { e: 4, color: '#1e3e3b', amen: ['Casa club', 'Restaurantes', 'Salón de fiestas', 'Lagunas', 'Zona de parrilla', 'Piscinas', 'Estacionamientos'], unidades: { A: 32, B: 14, C: 24 } },
];
for (const d of DESARROLLO) {
  for (const [t, u] of Object.entries(d.unidades)) {
    const real = de((l) => l.etapa === d.e && l.tipo === t).length;
    if (real !== u) throw new Error(`Etapa ${d.e}, tipo ${t}: el folleto dice ${u} y lotes.json ${real}`);
  }
}
S.push(slide('desarrollo claro', 'Etapas de desarrollo', `
  <div class="des-mapa"><img src="img/plano-etapas-limpio.jpg" alt="" data-marcadores='${esc(CAPAS.marcadores)}'></div>
  <div class="des-bloques">${DESARROLLO.map((d) => `<div class="des-bloque" data-etapa="${d.e}">
      <p class="kicker sm des-cab"><span class="sw" style="background:${d.color}"></span>Etapa ${ROMANO[d.e]}</p>
      <ul class="amen des-amen">${d.amen.map((a) => `<li>${a}</li>`).join('')}</ul>
      <p class="etapa-u">${Object.entries(d.unidades).map(([t, u]) => `Villas tipo ${t} · ${TIPOS[t].villa}: <b>${u}${NB}unidades</b>`).join('<br>')}</p>
    </div>`).join('')}</div>
  <div class="des-txt">
    <p class="kicker">Etapas de desarrollo y amenidades principales</p>
    <h2>Cuatro etapas. Una visión que evoluciona junto al${NB}paisaje.</h2>
    <p class="cuerpo">Bahía Mar ha sido concebido como un destino integral desarrollado en cuatro etapas complementarias. Cada una incorpora diferentes tipologías de villas, amenidades y experiencias, manteniendo una misma visión de bienestar, conexión y${NB}exclusividad.</p>
  </div>
  <svg class="lineas" aria-hidden="true"></svg>`));

for (const e of [1, 2, 3, 4]) {
  const marcados = LEYENDA[e].tipos.join('');
  const reales = porTipo(de((l) => l.etapa === e)).map(([t]) => t).join('');
  if (marcados !== reales) throw new Error(`Etapa ${e}: la lámina marca ${marcados} y lotes.json tiene ${reales}`);
}
for (const [e, img] of [1, 2, 3, 4].map((k) => [k, `plano-etapa-${k}.jpg`])) {
  const ls = de((l) => l.etapa === e);
  const [lo, hi] = rango(ls);
  S.push(slide('plano claro', `Etapa ${ROMANO[e]}`, `
  <div class="plano-img"><img src="img/${img}" alt=""${accesos(`etapa-${e}`)}></div>
  <div class="plano-txt etapa-txt">
    <p class="kicker">Etapa ${ROMANO[e]}</p>
    <h2>${ligar(ETAPAS[e].titulo)}</h2>
    <p class="cuerpo">${ligar(ETAPAS[e].texto)}</p>
    <div class="cifras">
      <div><span class="cifra">${ls.length}</span><span class="cifra-l">lotes</span></div>
      <div><span class="cifra">${m2r(lo)}–${m2r(hi)}</span><span class="cifra-l">m² de lote</span></div>
    </div>
    <div class="cols2 etapa-cols">
      <div>
        <p class="kicker sm">Tipos de villa en esta etapa</p>
        ${leyendaTipos(ls)}
        <p class="kicker sm mt">Vialidad y accesos</p>
        ${vialidad(LEYENDA[e].vialidad)}
      </div>
      <div>
        <p class="kicker sm">Amenidades en esta etapa</p>
        <ul class="amen-ico">${LEYENDA[e].amenidades.map(amenidad).join('')}</ul>
      </div>
    </div>
    <p class="nota">${NOTA} Amenidades y vialidad: las que la lámina de la etapa marca con un círculo. El detalle lote a lote está en las tablas del final.</p>
  </div>`));
}

/* Descripción corta de cada villa en la lámina «Tipos de villa» del folleto (PT2 1). */
const DESCRIPCION = {
  A: 'Una residencia de dos niveles y gran presencia, donde la amplitud, las vistas panorámicas y la vida exterior se integran para ofrecer una experiencia tipo resort con total privacidad.',
  B: 'De líneas elegantes y planta longitudinal, esta villa de dos niveles combina ambientes luminosos, terrazas y visuales abiertas en una experiencia íntima, sofisticada y conectada con el paisaje.',
  C: 'Un pabellón contemporáneo de un solo nivel que reúne comodidad, funcionalidad y privacidad, conectando de manera inmediata los interiores con el jardín, la piscina y el paisaje tropical.',
  D: 'Una villa de un solo nivel y esencia tropical, concebida como un refugio de piedra, madera, sombra y vegetación, con espacios abiertos que invitan a vivir el Caribe con naturalidad.',
  E: 'Una villa de dos niveles que aprovecha la pendiente para elevar las vistas y abrir cada ambiente al horizonte, entre terrazas superpuestas, jardines y una arquitectura cálida y natural.',
};
S.push(slide('villas claro', 'Tipos de villa', `
  <div class="villas-cab">
    <p class="kicker">Tipos de villa</p>
    <h2>Cinco villas. Cinco maneras de vivir Bahía${NB}Mar.</h2>
    <p class="cuerpo">Cada villa ha sido concebida con una identidad propia y responde a una manera diferente de habitar. Todas comparten una arquitectura tropical contemporánea, espacios abiertos, privacidad y una conexión permanente con el${NB}paisaje.</p>
  </div>
  <div class="villas-grid">${Object.entries(TIPOS).map(([t, v]) => {
    const ls = de((l) => l.tipo === t);
    const [lo, hi] = rango(ls);
    const etapas = [...new Set(ls.map((l) => l.etapa))].sort().map((e) => ROMANO[e]).join(' y ');
    return `<article class="villa">
      <p class="villa-t">${swatch(t)}Tipo ${t}</p>
      <h3 class="apilado">${v.villa.replace(" ", "<br>")}</h3>
      <p class="villa-f">${ligar(v.frase)}</p>
      <p class="villa-d">${ligar(DESCRIPCION[t])}</p>
      <dl>
        <div><dt>Niveles</dt><dd>${v.niveles}</dd></div>
        <div><dt>Habitaciones</dt><dd>${v.hab}</dd></div>
        <div><dt>Baños completos</dt><dd>${v.banos}</dd></div>
        <div><dt>Lotes</dt><dd>${ls.length}</dd></div>
        <div><dt>Etapa</dt><dd>${etapas}</dd></div>
        <div><dt>m² de lote</dt><dd>${m2r(lo)}–${m2r(hi)}</dd></div>
      </dl>
    </article>`;
  }).join('')}</div>
  <p class="nota abajo">Habitaciones y baños: fichas de cada villa (los baños de servicio no se cuentan). Lotes y superficies: tabla de unidades del master plan.</p>`));

const VILLAS = [
  {
    t: 'A', img: 'villa-horizonte.jpg',
    cierre: 'Villa Horizonte representa la expresión más amplia de Bahía Mar: una residencia donde cada ambiente se abre al horizonte y transforma la vida cotidiana en una experiencia extraordinaria.',
    parrafos: [
      'Villa Horizonte, tipo A de Bahía Mar, es una residencia de lujo diseñada para quienes buscan una experiencia de vida exclusiva en República Dominicana, rodeada de naturaleza, amplitud y vistas privilegiadas.',
      'Su arquitectura contemporánea combina interiores elegantes, grandes áreas sociales y exteriores diseñados para el descanso: piscina, solárium, fogata, picuzzi, terrazas y espacios lounge. Cada ambiente ofrece una experiencia diferente, desde una cena frente al paisaje hasta una tarde junto al agua o una noche alrededor del fuego.',
      'Más que una villa, propone una experiencia residencial tipo resort privado. El interior y el exterior se conectan de manera fluida, mientras la arquitectura acompaña el terreno y permite descubrir el paisaje tropical desde cada nivel.',
      'Villa Horizonte representa el equilibrio entre lujo, naturaleza y confort: una propiedad diseñada para vivir, descansar, recibir invitados y disfrutar del entorno caribeño con total privacidad.',
    ],
    lista: ['4 habitaciones', '4 baños completos', 'Medio baño', '2 salas', '1 comedor', '1 cocina', '1 piscina', 'Picuzzi', 'Terrazas', 'Solárium', 'Zona BBQ', 'Fogata', 'Área de servicio*'],
  },
  {
    t: 'B', img: 'villa-esencia.jpg',
    cierre: 'Villa Esencia ofrece una manera más íntima y estilizada de vivir Bahía Mar, equilibrando diseño contemporáneo, confort y una relación permanente con la naturaleza.',
    parrafos: [
      'Villa Esencia, tipo B de Bahía Mar, es una residencia de lujo de dos niveles, diseñada para quienes buscan una propuesta exclusiva, más compacta y eficiente, sin renunciar a la amplitud visual, la elegancia arquitectónica ni a la conexión con el paisaje.',
      'Su planta longitudinal organiza con claridad las áreas sociales, privadas y exteriores, integrando cocina, comedor, sala, dormitorio de huéspedes, terrazas, piscina, solárium, fogata y picuzzi en una experiencia residencial sofisticada y relajada.',
      'En el segundo nivel, la suite principal, el dormitorio secundario y las terrazas lounge elevan la experiencia de confort, privacidad y contemplación.',
      'Villa Esencia representa un estilo de vida tropical premium: más directa, estilizada y esencial, pero igualmente exclusiva. Una residencia pensada para vivir el Caribe con diseño, confort y naturaleza.',
    ],
    lista: ['3 habitaciones', '3 baños completos', 'Medio baño', '1 sala', '1 comedor', '1 cocina', '1 piscina', 'Picuzzi', 'Terrazas', 'Solárium', 'Zona BBQ', 'Fogata', 'Área de servicio*'],
  },
  {
    t: 'C', img: 'villa-armonia.jpg',
    cierre: 'Villa Armonía concentra la experiencia de una residencia tipo resort en una arquitectura horizontal, fluida y serena, donde cada espacio mantiene una relación directa con el exterior.',
    parrafos: [
      'Villa Armonía, tipo C de Bahía Mar, es una residencia de lujo de un solo nivel, diseñada para quienes buscan comodidad, privacidad y una conexión directa con el paisaje tropical.',
      'Su distribución lineal permite que todos los ambientes se desarrollen de manera fluida y funcional, integrando cocina, comedor, sala, dormitorios y áreas exteriores en una sola planta. Esta condición la convierte en una villa práctica, accesible y fácil de habitar, sin perder el carácter exclusivo del proyecto.',
      'El área social se abre hacia una amplia terraza exterior con piscina, solárium, fogata y picuzzi, creando una experiencia tipo resort privado. Cada espacio está pensado para disfrutar el clima caribeño, las visuales naturales y la vida al aire libre.',
      'Villa Armonía representa una propuesta compacta y eficiente dentro de Bahía Mar, con todas las cualidades de una residencia tropical contemporánea: amplitud, confort, privacidad y contacto directo con la naturaleza.',
    ],
    lista: ['2 habitaciones', '2 baños completos', 'Medio baño', '1 sala', '1 comedor', '1 cocina', '1 piscina', 'Picuzzi', 'Terrazas', 'Solárium', 'Zona BBQ', 'Fogata', 'Área de servicio*'],
  },
  {
    t: 'D', img: 'villa-ambar.jpg',
    cierre: 'Villa Ámbar combina textura, sombra, agua y vegetación para crear una experiencia cálida y sensorial, profundamente conectada con el paisaje y la vida al aire libre.',
    parrafos: [
      'Villa Ámbar, tipo D de Bahía Mar, parte de la idea de vivir el paisaje desde una arquitectura de un solo nivel, abierta, natural y conectada con el clima caribeño.',
      'Su diseño se organiza de manera lineal, separando con claridad las áreas privadas, sociales y exteriores. La zona de dormitorios se desarrolla hacia un lado de la vivienda, mientras la cocina, el comedor y la sala se integran con las terrazas y las áreas abiertas.',
      'El proyecto no se plantea como una vivienda cerrada, sino como una secuencia de espacios que se expanden hacia el exterior. La terraza, el picuzzi, el solárium, la piscina, la zona BBQ y la terraza de fogata forman parte activa de la experiencia diaria.',
      'La materialidad refuerza esta intención mediante piedra clara, madera natural, microcemento en tonos arena, mobiliario de fibras naturales, pérgolas y vegetación tropical. Todo está pensado para generar una atmósfera cálida, orgánica y relajada.',
    ],
    // En el PSB «Medio baño» y «Área de servicio» existen pero están OCULTOS en D y E.
    lista: ['2 habitaciones', '2 baños completos', '1 sala', '1 comedor', '1 cocina', '1 piscina', 'Picuzzi', 'Terrazas', 'Solárium', 'Zona BBQ', 'Fogata'],
  },
  {
    t: 'E', img: 'villa-remanso.jpg',
    cierre: 'Villa Remanso acompaña la pendiente y convierte cada nivel en una experiencia distinta de contemplación, privacidad y encuentro, siempre orientada hacia el paisaje de Bahía Mar.',
    parrafos: [
      'Villa Remanso, tipo E de Bahía Mar, es una residencia de dos niveles diseñada para aprovechar las visuales hacia el horizonte, el paisaje tropical y el entorno natural de Las Terrenas, en República Dominicana.',
      'La villa se desarrolla mediante una arquitectura tropical contemporánea de carácter cálido, rústico y natural. Su propuesta combina piedra clara, madera, microcemento en tonos arena, terrazas abiertas, pérgolas, vegetación tropical y espacios exteriores pensados para disfrutar el clima caribeño.',
      'Los ambientes principales se orientan hacia el paisaje. La cocina, el comedor, la sala, los dormitorios y las terrazas se abren hacia el exterior, generando una relación constante con la luz natural, la vegetación, la piscina y el horizonte.',
      'Villa Remanso propone una forma de habitar más relajada, orgánica y conectada con la naturaleza, donde cada espacio ofrece una atmósfera propia para el descanso, la reunión, la contemplación, la privacidad y la vida al aire libre.',
    ],
    lista: ['3 habitaciones', '3 baños completos', '1 sala', '1 comedor', '1 cocina', '1 piscina', 'Picuzzi', 'Terrazas', 'Solárium', 'Zona BBQ', 'Fogata'],
  },
];
for (const v of VILLAS) {
  const T = TIPOS[v.t];
  const ls = de((l) => l.tipo === v.t);
  S.push(slide('villa1 claro', T.villa, `
  <div class="villa1-txt">
    <p class="kicker">${swatch(v.t)}Tipo ${v.t} · ${T.niveles}</p>
    <h2>${T.villa}</h2>
    <p class="frase">${ligar(T.frase)}</p>
    ${v.parrafos.map((p) => `<p class="cuerpo">${ligar(p)}</p>`).join('')}
    <ul class="specs">${v.lista.map((x) => `<li>${x}</li>`).join('')}</ul>
    <p class="nota">${v.lista.some((x) => x.endsWith('*')) ? '*Incluye 1 baño de servicio independiente, no contabilizado dentro del número de baños principales de la villa. ' : ''}${ls.length}${NB}lotes tipo ${v.t} en el master plan.</p>
  </div>
  <div class="villa1-img"><img src="img/${v.img}" alt=""><p class="villa-cierre"><b>${T.frase}</b> ${ligar(v.cierre)}</p></div>`));
}

for (const e of [1, 2, 3, 4]) {
  const ls = de((l) => l.etapa === e).sort((a, b) => a.lote.localeCompare(b.lote));
  const nc = 4;
  const porCol = Math.ceil(ls.length / nc);
  const cols = Array.from({ length: nc }, (_, i) => ls.slice(i * porCol, (i + 1) * porCol));
  const sup = ls.reduce((a, l) => a + l.area, 0);
  S.push(slide('tabla claro', `Lotes · Etapa ${ROMANO[e]}`, `
  <div class="tabla-cab">
    <div>
      <p class="kicker">Áreas por lote</p>
      <h2>Etapa ${ROMANO[e]}</h2>
    </div>
    <div class="tabla-res">
      ${porTipo(ls).map(([t, v]) => `<span>${swatch(t)}Tipo ${t} · ${TIPOS[t].villa}: <b>${v.length}</b></span>`).join('')}
      <span>Total: <b>${ls.length}${NB}lotes</b> · <b>${m2(sup)}${NB}m²</b></span>
    </div>
  </div>
  <div class="tabla-grid">${cols.map((c) => `<table><thead><tr><th>Lote</th><th>Villa</th><th class="num">Área (m²)</th></tr></thead><tbody>${c.map((l) => `<tr><td>${l.lote}</td><td>${swatch(l.tipo)}${TIPOS[l.tipo].villa.replace('Villa ', '')}</td><td class="num">${m2(l.area)}</td></tr>`).join('')}</tbody></table>`).join('')}</div>
  <p class="nota abajo">Fuente: tabla de unidades por etapa y tipo del folleto del master plan (septiembre de 2026). Superficies de lote, no construidas.</p>`));
}

S.push(slide('cierre oscuro', null, `
  <div class="cierre">
    <img class="iso" src="img/isotipo-crema.png" alt="">
    <h2>Bahía Mar</h2>
    <p class="sub">Boutique Residences</p>
    <div class="linea"></div>
    <div class="contacto">
      <div><p class="kicker">Teléfono y WhatsApp</p><p>+1 (829) 599-7785</p></div>
      <div><p class="kicker">Correo</p><p>hola@bahiamarterrenas.com</p></div>
      <div><p class="kicker">Web</p><p>bahiamarterrenas.com</p></div>
      <div><p class="kicker">Oficina de ventas</p><p>Landmass Capital · Edificio Cedro · Punta Cana Village<br>Blvd. 1ro. de Noviembre, Oficinas 2008 · 2009<br>Punta Cana 23000 (República Dominicana)</p></div>
      <div><p class="kicker">El proyecto</p><p>Bahía Mar, Las Terrenas, Samaná<br>República Dominicana</p></div>
    </div>
    <p class="nota">${NOTA}</p>
  </div>`));

if (n !== total) throw new Error(`Hay ${n} láminas y el pie dice ${total}`);

const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<title>Bahía Mar · Master plan</title>
<link rel="stylesheet" href="estilo.css">
</head><body>
${S.join('\n')}
<script src="capas.js"></script>
</body></html>
`;
writeFileSync(join(PRES, 'index.html'), html);
console.log(`index.html: ${n} láminas, ${lotes.length} lotes`);
