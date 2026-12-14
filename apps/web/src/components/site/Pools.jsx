import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { GALLERIES, PUBLISHED, SHOW_PENDING, visible } from '@/data/photos';
import Reveal from '@/components/Reveal';
import Carousel from './Carousel';

// Con las fotos de etapas (aún sin confirmar, solo en local) la sección explica
// cómo se hace una piscina. En producción solo hay una foto publicada, así que
// la sección presenta el servicio sin prometer una secuencia del proceso.
export default function Pools() {
  const { t } = useLanguage();
  const keys = visible(GALLERIES.poolStages);
  const stages = t('pools.stages');
  const process = keys.length > 1;
  return (
    <section id="pool-expertise" className="band py-20 md:py-28" data-band aria-labelledby="pools-title">
      <Reveal className="wrap grid gap-6 md:grid-cols-12 md:items-end">
        <h2 id="pools-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em] md:col-span-7">
          {process ? t('pools.title') : t('pools.titleSingle')}
        </h2>
        <div className="md:col-span-5">
          <p className="text-[17px] leading-relaxed">{process ? t('pools.lead') : t('pools.leadSingle')}</p>
          <p className="band-muted mt-3 text-[15px] leading-relaxed">{t('pools.body')}</p>
        </div>
      </Reveal>
      {process ? (
        <div className="mt-8 md:mt-10">
          <Carousel keys={keys} labels={stages} ariaLabel={t('pools.title')} />
          {SHOW_PENDING && <p className="wrap mt-4 text-[13px] text-[var(--band-accent)]">{t('pools.pendingNote')}</p>}
        </div>
      ) : (
        <div className="wrap mt-10">
          <img src={PUBLISHED.pools} width="1280" height="960" alt={t('pools.photoAlt')} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-[10px] object-cover object-[60%_80%] md:aspect-[16/9]" />
        </div>
      )}
    </section>
  );
}
