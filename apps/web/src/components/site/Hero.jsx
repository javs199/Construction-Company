import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { waHref } from '@/lib/whatsapp';
import { img } from '@/data/photos';
import { NewTab } from './Controls';

// Velar: titular enorme sobre la foto, sin preloader. La foto es de Carabao Villa,
// donde la empresa hizo la piscina y los acabados (el pie de foto lo dice).
export default function Hero() {
  const { t, language } = useLanguage();
  const photo = img('carabao-piscina-anochecer', language, '100vw');
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden" aria-labelledby="hero-title">
      <img
        src={photo.full}
        srcSet={photo.srcSet}
        sizes="100vw"
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        fetchpriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[50%_70%]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[80%] bg-gradient-to-b lg:h-[62%] from-background via-background/75 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-t from-black/75 via-black/35 to-transparent" />

      <div className="hero-in relative z-10 pt-[calc(80px+6vh)] lg:pt-[calc(26vh-40px)]">
        <div className="relative">
          <h1 id="hero-title" className="text-foreground">
            <span className="wrap hero-top block font-display font-normal lg:pr-[calc(4rem+340px)]">
              <span className="block max-w-[24ch]">{t('hero.top')}</span>
            </span>
            <span className="wrap hero-giant mt-[0.08em] block overflow-hidden pb-[0.06em] font-display font-semibold">
              {t('hero.giant')}
            </span>
          </h1>
          <div className="wrap pointer-events-none absolute inset-x-0 top-0 hidden justify-end lg:flex">
            <p className="max-w-[300px] text-right text-[clamp(13px,0.95vw,15px)] leading-relaxed text-foreground/80">{t('hero.subtitle')}</p>
          </div>
        </div>
        <p className="wrap mt-5 max-w-[36rem] text-[15px] leading-relaxed text-foreground/85 lg:hidden">{t('hero.subtitle')}</p>
      </div>

      <div className="relative z-10 mt-auto">
        <div className="wrap flex flex-col gap-6 pb-8 pt-16 text-[#F7F4EE] md:flex-row md:items-end md:justify-between md:pb-10">
          <div className="flex flex-wrap gap-3">
            <a
              href={waHref(t('contact.whatsappMessage'))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center rounded-sm bg-[#F7F4EE] px-6 text-[14px] font-medium text-[#0B0B0B] transition-colors hover:bg-[#C8AD78]"
            >
              {t('hero.cta')}<NewTab />
            </a>
            <a href="#projects" className="inline-flex min-h-[48px] items-center rounded-sm border border-[#F7F4EE]/50 px-6 text-[14px] font-medium transition-colors hover:border-[#F7F4EE]">
              {t('hero.secondary')}
            </a>
          </div>
          <p className="max-w-xs text-[13px] leading-snug text-[#F7F4EE]/80 md:text-right">{t('hero.photo')}</p>
        </div>
      </div>
    </section>
  );
}
