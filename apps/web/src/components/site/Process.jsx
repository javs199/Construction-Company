import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { PUBLISHED } from '@/data/photos';

// Proceso: secuencia real de seis pasos, por eso va numerada.
export default function Process() {
  const { t } = useLanguage();
  const phases = t('approach.phases');
  return (
    <section id="approach" className="border-t border-border bg-background py-20 md:py-28 dark:border-transparent" aria-labelledby="approach-title">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 id="approach-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em]">{t('approach.title')}</h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-muted-foreground">{t('approach.lead')}</p>
            <img src={PUBLISHED.process} width="1280" height="960" alt="" loading="lazy" decoding="async" className="mt-10 hidden aspect-[4/3] w-full rounded-lg object-cover lg:block" />
          </div>
        </div>
        <ol className="border-t border-border lg:col-span-7">
          {Array.isArray(phases) && phases.map((ph) => (
            <li key={ph.n} className="grid grid-cols-[3rem_1fr] gap-x-4 border-b border-border py-7 md:grid-cols-[4rem_1fr] md:py-9">
              <span className="pt-1 text-[14px] tabular-nums text-gold-text">{ph.n}</span>
              <div>
                <h3 className="font-display text-[clamp(1.4rem,2.2vw,2rem)] font-normal leading-tight">{ph.title}</h3>
                <p className="mt-2 max-w-xl text-[16px] leading-relaxed text-muted-foreground">{ph.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
