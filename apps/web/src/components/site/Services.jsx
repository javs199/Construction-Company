import React, { useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { waHref } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { PUBLISHED } from '@/data/photos';
import { NewTab } from './Controls';

const PHOTO = {
  construction: { src: PUBLISHED.luxuryConstruction, w: 960, h: 1280 },
  remodel: { src: PUBLISHED.remodeling, w: 960, h: 1280 },
  pools: { src: PUBLISHED.pools, w: 1280, h: 960 },
  care: { src: PUBLISHED.propertyCare, w: 1280, h: 960 },
};

// Selector de servicios: pestañas accesibles (flechas, Inicio y Fin) y una foto grande.
export default function Services() {
  const { t } = useLanguage();
  const list = t('services.list');
  const [active, setActive] = useState(0);
  const tabs = useRef([]);
  const s = Array.isArray(list) ? list[active] : null;

  const onKeyDown = (e) => {
    const n = list.length;
    let next = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (active + 1) % n;
    if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (active - 1 + n) % n;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  if (!s) return null;
  return (
    <section id="services" className="bg-surface py-20 md:py-28" aria-labelledby="services-title">
      <div className="wrap grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="services-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em]">{t('services.title')}</h2>
          <p className="mt-4 text-[15px] text-muted-foreground">{t('services.intro')}</p>
          <div role="tablist" aria-orientation="vertical" aria-labelledby="services-title" className="mt-8 flex flex-col border-t border-border md:mt-12" onKeyDown={onKeyDown}>
            {list.map((item, i) => (
              <button
                key={item.key}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`service-tab-${item.key}`}
                aria-selected={active === i}
                aria-controls={`service-panel-${item.key}`}
                tabIndex={active === i ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  'group flex min-h-[64px] items-baseline gap-4 border-b border-border py-4 text-left font-display text-[clamp(1.35rem,2.1vw,1.9rem)] leading-tight transition-colors',
                  active === i ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                <span className={cn('w-7 shrink-0 font-sans-body text-[13px] tabular-nums', active === i ? 'text-gold-text' : '')}>{String(i + 1).padStart(2, '0')}</span>
                <span className={cn('border-b border-transparent', active === i && 'border-[hsl(var(--gold))]')}>{item.title}</span>
              </button>
            ))}
          </div>
        </div>
        {/* Los cuatro paneles van en el HTML (rastreadores y lectura sin JavaScript);
            con JavaScript solo se ve el activo. Sin JavaScript, una regla en
            <noscript> los muestra todos (index.html). La clase grid solo va en el
            activo: si no, ganaría al atributo hidden. */}
        <div className="lg:col-span-7">
          {list.map((item, i) => {
            const photo = PHOTO[item.key];
            return (
              <div key={item.key} id={`service-panel-${item.key}`} role="tabpanel" aria-labelledby={`service-tab-${item.key}`} hidden={active !== i} data-service-panel="" className={cn(active === i && 'grid', 'h-full gap-8 md:grid-cols-2 lg:gap-10')}>
                <h3 data-service-title="" className="sr-only">{item.title}</h3>
                <div className="overflow-hidden rounded-lg bg-muted">
                  <img src={photo.src} width={photo.w} height={photo.h} alt={item.alt} loading="lazy" decoding="async" className="service-photo aspect-[4/3] h-full lg:aspect-[4/5] w-full object-cover" />
                </div>
                <div className="flex flex-col justify-end">
                  <p className="font-display text-[clamp(1.5rem,2.2vw,2rem)] leading-snug">{item.lead}</p>
                  <p className="mt-5 text-[16px] leading-relaxed text-muted-foreground">{item.body}</p>
                  <a
                    href={waHref(t('builder.message')({ topic: item.topic }))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-8 inline-flex min-h-[48px] w-fit items-center rounded-sm bg-primary px-6 text-[14px] font-medium text-primary-foreground transition-colors hover:bg-[var(--final-cta-button-hover-bg)] hover:text-[var(--final-cta-button-hover-text)]"
                  >
                    {t('services.ask')}<NewTab />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
