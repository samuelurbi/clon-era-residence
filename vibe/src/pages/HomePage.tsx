/* Port de `app/page.tsx`. El orden de las secciones es el del sitio
   original; el cromo compartido vive en App.tsx. */

import { ScrollRail } from '@/components/layout/ScrollRail';
import { Hero } from '@/components/home/Hero';
import { Arch } from '@/components/home/Arch';
import { Pillars } from '@/components/home/Pillars';
import { PillarsMedia } from '@/components/home/PillarsMedia';
import { Concept } from '@/components/home/Concept';
import { Location } from '@/components/home/Location';
import { MasterPlan } from '@/components/home/MasterPlan';
import { VillasPreview } from '@/components/home/VillasPreview';
import { AmenitiesIntro } from '@/components/home/AmenitiesIntro';
import { Amenities } from '@/components/sections/Amenities';
import { SpaceToLive } from '@/components/home/SpaceToLive';
import { Architecture } from '@/components/home/Architecture';
import { Developer } from '@/components/home/Developer';
import { SeaViewsCta } from '@/components/sections/SeaViewsCta';
import { BookACall } from '@/components/sections/BookACall';
import { usePageMeta } from '@/shims/page-meta';
import { PAGE_META } from '@/data/meta';
import { useLang } from '@/lib/use-lang';
import { homeLd } from '@/pages/seo';

export function HomePage() {
  /* La home lleva el título completo, sin sufijo (como en Next). */
  const lang = useLang();
  const meta = PAGE_META.home[lang];
  usePageMeta({ ...meta, absolute: true, jsonLd: homeLd(lang, meta.description) });

  return (
    <>
      <ScrollRail />
      <Hero />
      <Arch />
      <Pillars />
      <PillarsMedia />
      <Concept />
      <Location />
      <MasterPlan />
      <VillasPreview />
      <AmenitiesIntro />
      <Amenities />
      <SpaceToLive />
      <Architecture />
      <Developer />
      <SeaViewsCta />
      <BookACall showToTop />
    </>
  );
}
