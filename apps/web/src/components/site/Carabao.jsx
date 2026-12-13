import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { waHref } from '@/lib/whatsapp';
import { GALLERIES, visible } from '@/data/photos';
import Reveal from '@/components/Reveal';
import PhotoStrip from './PhotoStrip';
import { NewTab } from './Controls';

// Custom Spaces: titular centrado, tira arrastrable con curvas y dos enlaces subrayados.
export default function Carabao() {
  const { t } = useLanguage();
  const keys = visible(GALLERIES.carabao);
  return (
    <section id="carabao" className="bg-background py-20 md:py-28" aria-labelledby="carabao-title">
      <Reveal className="wrap text-center">
        <h2 id="carabao-title" className="mx-auto max-w-3xl font-display text-[clamp(2.4rem,6vw,5.5rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
          {t('carabao.title')}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed md:text-xl">{t('carabao.lead')}</p>
      </Reveal>
      <div className="mt-8 md:mt-10">
        <PhotoStrip keys={keys} ariaLabel={`${t('carousel.label')}: Carabao Villa`} />
      </div>
      <div className="wrap mt-10 text-center">
        <p className="mx-auto max-w-2xl text-[17px] leading-relaxed text-muted-foreground md:text-lg">{t('carabao.body')}</p>
        <div className="mt-7 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-8">
          <a
            href={waHref(t('builder.message')({ topic: t('services.list')[2].topic }))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center font-semibold underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground"
          >
            {t('carabao.ctaWhatsapp')}<NewTab />
          </a>
          <a href="#projects" className="inline-flex min-h-[44px] items-center font-semibold underline decoration-border decoration-1 underline-offset-[6px] transition-colors hover:decoration-foreground">
            {t('carabao.ctaProjects')}
          </a>
        </div>
      </div>
    </section>
  );
}
