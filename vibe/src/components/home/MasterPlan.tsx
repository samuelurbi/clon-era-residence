/* GENERADO por scripts/vibe-export.mjs — no editar aquí.
 * La fuente está en el repo del clon; esta copia es solo para GoHighLevel Vibe. */
'use client';
/* eslint-disable @next/next/no-img-element */
/**
 * Master plan de Bahía Mar (pedido de Miguel, 18-11-2026).
 *
 * Las láminas del folleto (A3 apaisado, 9933×7015, 70 MP) se veían bien en
 * ordenador pero no en iPad/iPhone: la leyenda y la tabla de lotes quedaban
 * microscópicas y el PNG pesaba de 3 a 15 MB. Aquí solo va el DIBUJO del
 * plano, recortado sin fondo y recoloreado a la paleta de la web con
 * scripts/masterplan-recorte.py, servido en 4 anchos (800–2400 px, WebP con
 * alfa). La leyenda va en HTML para que se lea en cualquier pantalla.
 *
 * Colores de la leyenda = los del plano tras el recoloreado (mismo mapa de
 * degradado #022725 → #EFEEE9 que el script; si cambia, recalcularlos).
 * Tipos A–E del folleto → nombres de la web (data/villas.ts): el folleto aún
 * usa los nombres viejos (Cosón, Helecho, Remanso, Ámbar, Carolina).
 */

import { useState } from 'react';
import { type Lang } from '@/lib/i18n';
import { useLang } from '@/lib/use-lang';

type PlanKey = 'general' | 'etapa2' | 'etapa4';

const PLANS: Record<PlanKey, { src: string; srcSet: string; full: string; w: number; h: number }> = {
  general: {
    src: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-1200.webp',
    srcSet: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-800.webp 800w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-1200.webp 1200w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-1600.webp 1600w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-2400.webp 2400w',
    full: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-general-2400.webp',
    w: 2400,
    h: 3728,
  },
  etapa2: {
    src: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-1200.webp',
    srcSet: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-800.webp 800w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-1200.webp 1200w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-1600.webp 1600w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-2400.webp 2400w',
    full: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-2-2400.webp',
    w: 2400,
    h: 3119,
  },
  etapa4: {
    src: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-1200.webp',
    srcSet: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-800.webp 800w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-1200.webp 1200w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-1600.webp 1600w, https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-2400.webp 2400w',
    full: 'https://puntacanadinnerinthesky.com/urbatrix/bahiamar/images/masterplan/masterplan-etapa-4-2400.webp',
    w: 2400,
    h: 2284,
  },
};

const TYPES = [
  { letter: 'A', name: 'Villa Horizonte', color: '#0a2e2c' },
  { letter: 'B', name: 'Villa Esencia', color: '#6b7f7b' },
  { letter: 'C', name: 'Villa Armonía', color: '#4d6663' },
  { letter: 'D', name: 'Villa Ámbar', color: '#acb6b2' },
  { letter: 'E', name: 'Villa Remanso', color: '#304e4b' },
];

const T = {
  en: {
    kicker: 'Master plan',
    lead: 'Villas, trails, lagoons and shared spaces, laid out across the hills above Las Terrenas.',
    tabs: { general: 'Whole site', etapa2: 'Phase II', etapa4: 'Phase IV' } as Record<PlanKey, string>,
    alt: {
      general: 'Bahía Mar master plan: numbered villa lots by type, roads, lagoons and amenities across the whole site.',
      etapa2: 'Bahía Mar Phase II plan: numbered villa lots, roads, lagoon, thermal waters, hiking area and waterfall.',
      etapa4: 'Bahía Mar Phase IV plan: the Club House at the centre with the villa lots arranged in rings around it.',
    } as Record<PlanKey, string>,
    types: 'Villa types',
    type: 'Type',
    other: 'Site',
    roads: 'Roads',
    water: 'Lagoons',
    common: 'Common and green areas',
    zoom: 'View full size',
    note: 'Illustrative plan. Lots, villa types and amenities may change during the project.',
  },
  es: {
    kicker: 'Plan maestro',
    lead: 'Villas, senderos, lagunas y espacios comunes repartidos por las lomas de Las Terrenas.',
    tabs: { general: 'Conjunto', etapa2: 'Etapa II', etapa4: 'Etapa IV' } as Record<PlanKey, string>,
    alt: {
      general: 'Plan maestro de Bahía Mar: lotes de villa numerados por tipo, vías, lagunas y amenidades de todo el conjunto.',
      etapa2: 'Plano de la Etapa II de Bahía Mar: lotes numerados, vías, laguna, aguas termales, zona de senderismo y cascada.',
      etapa4: 'Plano de la Etapa IV de Bahía Mar: la Casa Club en el centro y los lotes de villa en anillos a su alrededor.',
    } as Record<PlanKey, string>,
    types: 'Tipos de villa',
    type: 'Tipo',
    other: 'Conjunto',
    roads: 'Vías',
    water: 'Lagunas',
    common: 'Zonas comunes y verdes',
    zoom: 'Ver a tamaño completo',
    note: 'Plano ilustrativo. Lotes, tipologías y amenidades pueden variar durante el proyecto.',
  },
} satisfies Record<Lang, unknown>;

export function MasterPlan() {
  const t = T[useLang()];
  const [plan, setPlan] = useState<PlanKey>('general');
  const p = PLANS[plan];
  return (
    <section data-bg="light" className="section clip theme_on-brand mp">
      <div className="container">
        <div className="u-96"></div>
        <div className="grid">
          <div className="s_title">
            <p data-scroll-reveal="p" className="l1 a-center">{t.kicker}</p>
          </div>
        </div>
        <div className="u-48"></div>
        <div className="grid">
          <div className="info-s_lead">
            <h3 data-scroll-reveal="p" className="h4 a-center">{t.lead}</h3>
          </div>
        </div>
        <div className="u-64"></div>
        <div className="mp_layout">
          <div className="mp_figure">
            <div className="mp_tabs" role="tablist" aria-label={t.kicker}>
              {(Object.keys(PLANS) as PlanKey[]).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={plan === k}
                  className={`mp_tab l1${plan === k ? ' is-active' : ''}`}
                  onClick={() => setPlan(k)}
                >
                  {t.tabs[k]}
                </button>
              ))}
            </div>
            <a className="mp_img-link" href={p.full} target="_blank" rel="noopener">
              <img
                key={plan}
                className="mp_img"
                src={p.src}
                srcSet={p.srcSet}
                sizes="(max-width: 767px) 100vw, (max-width: 1199px) 80vw, 50vw"
                width={p.w}
                height={p.h}
                alt={t.alt[plan]}
                loading="lazy"
                decoding="async"
              />
            </a>
            <a className="mp_zoom l1" href={p.full} target="_blank" rel="noopener">{t.zoom} ↗</a>
          </div>
          <div className="mp_legend">
            <p className="l1 mp_legend_title">{t.types}</p>
            <ul className="mp_list">
              {TYPES.map((v) => (
                <li key={v.letter} className="p1 mp_item">
                  <span className="mp_swatch" style={{ background: v.color }} aria-hidden="true" />
                  <span><span className="mp_letter">{t.type} {v.letter}</span> · {v.name}</span>
                </li>
              ))}
            </ul>
            <div className="u-32"></div>
            <p className="l1 mp_legend_title">{t.other}</p>
            <ul className="mp_list">
              <li className="p1 mp_item"><span className="mp_swatch" style={{ background: '#1f3f3d' }} aria-hidden="true" />{t.common}</li>
              <li className="p1 mp_item"><span className="mp_swatch mp_swatch--line" style={{ background: '#a8937c' }} aria-hidden="true" />{t.roads}</li>
              <li className="p1 mp_item"><span className="mp_swatch" style={{ background: '#9cc9c1' }} aria-hidden="true" />{t.water}</li>
            </ul>
            <div className="u-32"></div>
            <p className="p1 mp_note">{t.note}</p>
          </div>
        </div>
        <div className="u-96"></div>
      </div>
    </section>
  );
}
