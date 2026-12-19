import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { GALLERIES, visible } from '@/data/photos';
import Reveal from '@/components/Reveal';
import { GalleryBlock } from './ProjectGalleries';

// Sección dedicada a piscinas y jacuzzis: dos carruseles con las fotos de la
// carpeta Fotos/Piscinas del cliente, primero las terminadas y luego las de obra.
export default function Pools() {
  const { t } = useLanguage();
  const finished = visible(GALLERIES.poolsFinished);
  const building = visible(GALLERIES.poolsBuild);
  return (
    <section id="pool-expertise" className="band py-20 md:py-28" data-band aria-labelledby="pools-title">
      <Reveal className="wrap grid gap-6 md:grid-cols-12 md:items-end">
        <h2 id="pools-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em] md:col-span-7">
          {t('pools.titleSingle')}
        </h2>
        <div className="md:col-span-5">
          <p className="text-[17px] leading-relaxed">{t('pools.leadSingle')}</p>
          <p className="band-muted mt-3 text-[15px] leading-relaxed">{t('pools.body')}</p>
        </div>
      </Reveal>
      <div className="mt-10 md:mt-14">
        <GalleryBlock id="pools-finished" title={t('pools.finished')} count={t('galleries.photos')(finished.length)} keys={finished} ariaLabel={t('pools.finished')} as="h3" />
        <GalleryBlock id="pools-building" title={t('pools.building')} count={t('galleries.photos')(building.length)} keys={building} ariaLabel={t('pools.building')} as="h3" />
      </div>
    </section>
  );
}
