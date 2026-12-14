import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { waHref } from '@/lib/whatsapp';
import { img } from '@/data/photos';
import { NewTab } from './Controls';

// Velar: titular de gran formato sobre la foto, sin preloader. El hero es siempre
// oscuro ([data-on-dark]) en tema claro u oscuro: velos solo donde va el texto.
// La foto es de Carabao Villa, donde la empresa hizo la piscina y los acabados.
export default function Hero() {
  const { t, language } = useLanguage();
  const photo = img('carabao-piscina-anochecer', language, '100vw');
  return (
    <section data-on-dark className="relative flex min-h-[100svh] flex-col overflow-hidden bg-[#080808] text-[#F7F4EE]" aria-labelledby="hero-title">
      <img
        src={photo.full}
        srcSet={photo.srcSet}
        sizes="100vw"
        width={photo.width}
        height={photo.height}
        alt={photo.alt}
        fetchpriority="high"
        className="absolute inset-0 h-full w-full object-cover object-[62%_78%] md:object-[50%_72%]"
      />
      {/* Velo superior (header y titular) y velo inferior (botones y pie de foto). */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[82%] bg-gradient-to-b from-black/70 via-black/40 to-transparent md:h-[62%] lg:from-black/60" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 hidden w-[58%] bg-gradient-to-r from-black/35 to-transparent lg:block" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />

      <div className="hero-in wrap relative z-10 flex flex-1 flex-col pb-6 pt-[calc(76px+5svh)] md:pb-10 md:pt-[calc(96px+8svh)] lg:pt-[calc(18svh+40px)]">
        <p className="text-[15px] font-medium text-[#F7F4EE]/85 md:text-[17px]">{t('hero.intro')}</p>
        <h1 id="hero-title" className="hero-title mt-4 max-w-[11ch] font-display font-semibold md:mt-5">
          {t('hero.title')}
        </h1>
        <p className="mt-5 max-w-[30rem] text-[16px] leading-relaxed text-[#F7F4EE]/90 md:mt-7 md:text-[18px]">{t('hero.description')}</p>
        <div className="mt-8 flex flex-col gap-3 min-[420px]:flex-row min-[420px]:flex-wrap md:mt-10">
          <a
            href={waHref(t('contact.whatsappMessage'))}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[52px] items-center justify-center rounded-sm bg-[#F7F4EE] px-7 text-[15px] font-medium text-[#0B0B0B] transition-colors hover:bg-[#C8AD78]"
          >
            {t('hero.cta')}<NewTab />
          </a>
          <a href="#projects" className="inline-flex min-h-[52px] items-center justify-center rounded-sm border border-[#F7F4EE]/60 bg-black/25 px-7 text-[15px] font-medium backdrop-blur-sm transition-colors hover:border-[#F7F4EE] hover:bg-black/40">
            {t('hero.secondary')}
          </a>
        </div>
        <p className="mt-auto max-w-xs pt-10 text-[13px] leading-snug text-[#F7F4EE]/80 md:self-end md:text-right">{t('hero.photo')}</p>
      </div>
    </section>
  );
}
