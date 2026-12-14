import React, { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { GALLERIES, img, visible } from '@/data/photos';
import { useLightbox } from './Lightbox';

const PROJECTS = [
  { key: 'carabao', cover: 'carabao-piscina-atardecer' },
  { key: 'dapezi', cover: 'casa-dapezi-formaleta' },
  { key: 'lasOlas', cover: 'las-olas-corredor' },
];

// Velar, secciones 5 y 6: declaración oscura fija y, encima, la galería que se expande.
// En pantallas pequeñas la declaración deja de ser fija para no cortar el texto.
export default function StatementProjects() {
  const { t, language } = useLanguage();
  const { open } = useLightbox();
  const [active, setActive] = useState(0);
  const facts = t('statement.facts');

  const openProject = (p) => {
    const info = t(`projects.list.${p.key}`);
    const list = visible(GALLERIES[p.key]).map((k) => {
      const ph = img(k, language);
      return { ...ph, caption: `${info.name}, ${info.place}. ${ph.alt}` };
    });
    open(list, 0);
  };

  return (
    <>
      <div className="relative md:h-[185vh]" data-band>
        <section id="trusted-partner" className="band overflow-hidden md:sticky md:top-0 md:h-[100svh]" aria-label={t('brand')}>
          <div className="wrap flex h-full flex-col justify-center pb-12 pt-20 md:pb-[18svh] md:pt-16">
            <p className="max-w-[1100px] font-display text-[clamp(1.6rem,3.1vw,3.1rem)] font-light leading-[1.3] tracking-[-0.015em] lg:pl-[18%]">
              {t('statement.text')}
            </p>
            <ul id="why-construction-company" className="mt-12 grid max-w-[1100px] gap-8 sm:grid-cols-3 sm:gap-0 md:mt-20 lg:ml-[18%]">
              {Array.isArray(facts) && facts.map((f, i) => (
                <li key={f.value} className={i ? 'band-border border-t pt-6 sm:border-l sm:border-t-0 sm:pl-[clamp(20px,2.5vw,40px)] sm:pt-0' : ''}>
                  <p className="font-display text-[clamp(1.8rem,3.4vw,3.4rem)] font-light leading-[1.1]">{f.value}</p>
                  <p className="band-muted mt-2 max-w-[26ch] text-[15px] leading-snug">{f.label}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </div>

      <section id="projects" className="band band-alt relative z-[25] overflow-hidden md:-mt-[100vh] md:min-h-[100svh]" data-band aria-labelledby="projects-title">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center overflow-hidden">
          <span className="ghost-word font-display font-semibold">Anie Construction Company&nbsp;&nbsp;Anie Construction Company</span>
        </div>
        <div className="wrap relative flex flex-col justify-center gap-8 pb-20 pt-16 md:min-h-[100svh] md:py-16">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <h2 id="projects-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em]">{t('projects.title')}</h2>
            <p className="band-muted max-w-sm text-[15px] leading-snug">{t('projects.intro')}</p>
          </div>
          <ul className="expand-row">
            {PROJECTS.map((p, i) => {
              const info = t(`projects.list.${p.key}`);
              const cover = img(p.cover, language, '(min-width: 1024px) 60vw, 82vw');
              const count = visible(GALLERIES[p.key]).length;
              return (
                <li key={p.key} className="expand-item" data-active={active === i ? 'true' : 'false'} onMouseEnter={() => setActive(i)}>
                  <button
                    type="button"
                    onClick={() => openProject(p)}
                    onFocus={() => setActive(i)}
                    className="group absolute inset-0 block h-full w-full text-left"
                    aria-label={`${info.name}, ${info.place}. ${info.scope}. ${info.status}. ${t('projects.viewCount')(count)}`}
                  >
                    <img
                      src={cover.src}
                      srcSet={cover.srcSet}
                      sizes={cover.sizes}
                      width={cover.width}
                      height={cover.height}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover"
                    />
                    <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                    <span className="expand-label-v absolute bottom-6 left-1/2 hidden -translate-x-1/2 whitespace-nowrap font-display text-xl text-[#F7F4EE] [writing-mode:vertical-rl] rotate-180 lg:block" aria-hidden="true">
                      {info.name}
                    </span>
                    <span className="expand-meta absolute inset-x-0 bottom-0 block p-5 text-[#F7F4EE] md:p-7">
                      <span className="block font-display text-[clamp(1.6rem,2.4vw,2.4rem)] leading-tight">{info.name}</span>
                      <span className="mt-1 block text-[14px] text-[#E8DECA]">{info.place}. {info.scope}. {info.status}.</span>
                      <span className="mt-3 block max-w-md text-[14px] leading-snug text-[#F7F4EE]/85">{info.note}</span>
                      <span className="mt-4 inline-block border-b border-[#C8AD78] pb-0.5 text-[14px] font-medium text-[#C8AD78]">{t('projects.viewCount')(count)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}
