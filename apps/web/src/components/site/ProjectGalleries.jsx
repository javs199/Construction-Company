import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';
import { GALLERIES, PHOTOS, PROJECTS, img, projectFacts, visible } from '@/data/photos';
import Reveal from '@/components/Reveal';
import Carousel from './Carousel';

// Un carrusel por proyecto (Carabao Villa ya tiene su sección propia).
// Las pestañas muestran un proyecto a la vez para no alargar la página y para
// que solo se descarguen las fotos del proyecto visible.
//
// Sin JavaScript (HTML prerenderizado) todos los paneles se ven, uno debajo de
// otro. Al hidratar se ocultan los inactivos en un efecto, después del primer
// render, para que el HTML del servidor y el del cliente coincidan.
const KEYS = PROJECTS.filter((p) => p.key !== 'carabao');

// Monta el carrusel solo cuando su zona se acerca a la pantalla. Antes ocupa
// la misma altura (sin saltos de diseño) y no pide ninguna foto. Sin JavaScript,
// el <noscript> muestra la fila de fotos con su texto alternativo.
function LazyCarousel(props) {
  const { language } = useLanguage();
  const ref = useRef(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (near || !el) return undefined;
    if (typeof IntersectionObserver === 'undefined') { setNear(true); return undefined; }
    const io = new IntersectionObserver(([entry]) => { if (entry.isIntersecting) setNear(true); }, { rootMargin: '600px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);
  if (near) return <Carousel {...props} />;
  return (
    <div ref={ref} className="carousel-placeholder">
      <noscript>
        <ul className="carousel-noscript">
          {props.keys.map((k) => {
            const ph = img(k, language, '460px');
            return (
              <li key={k}>
                <img src={ph.src} width={ph.width} height={ph.height} alt={ph.alt} loading="lazy" />
              </li>
            );
          })}
        </ul>
      </noscript>
    </div>
  );
}

export function GalleryBlock({ id, title, count, note, keys, labels, captions, ariaLabel, as: Heading = 'h4' }) {
  return (
    <div className="mt-10 first:mt-0 md:mt-14">
      <div className="wrap flex flex-col gap-2 md:flex-row md:items-baseline md:justify-between">
        <Heading id={id} className="font-display text-[clamp(1.35rem,2.1vw,1.9rem)] leading-tight">{title}</Heading>
        <p className="band-muted text-[14px] tabular-nums">{count}</p>
      </div>
      {note && <div className="wrap"><p className="mt-2 max-w-2xl text-[15px] leading-snug text-[var(--band-accent)]">{note}</p></div>}
      <div className="mt-6">
        <LazyCarousel keys={keys} labels={labels} captions={captions} ariaLabel={ariaLabel} />
      </div>
    </div>
  );
}

export default function ProjectGalleries() {
  const { t, language } = useLanguage();
  const [active, setActive] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const tabs = useRef([]);

  useEffect(() => { setEnhanced(true); }, []);

  const onKeyDown = (e) => {
    const n = KEYS.length;
    let next = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (active + 1) % n;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (active - 1 + n) % n;
    if (e.key === 'Home') next = 0;
    if (e.key === 'End') next = n - 1;
    if (next === null) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  const realCount = (p) => visible(GALLERIES[p.galleries[0]]).length;

  return (
    <section id="project-galleries" className="band py-20 md:py-28" data-band aria-labelledby="galleries-title">
      <Reveal className="wrap grid gap-6 md:grid-cols-12 md:items-end">
        <h2 id="galleries-title" className="font-display text-[clamp(2.2rem,4.5vw,4.25rem)] font-normal leading-none tracking-[-0.02em] md:col-span-7">
          {t('galleries.title')}
        </h2>
        <p className="band-muted text-[17px] leading-relaxed md:col-span-5">{t('galleries.intro')}</p>
      </Reveal>

      <div className="wrap mt-10 md:mt-12">
        <div role="tablist" aria-label={t('galleries.tabsLabel')} className="band-border flex flex-wrap gap-x-6 gap-y-0 border-b md:gap-x-8" onKeyDown={onKeyDown}>
          {KEYS.map((p, i) => {
            const info = t(`projects.list.${p.key}`);
            const on = active === i;
            return (
              <button
                key={p.key}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`gallery-tab-${p.key}`}
                aria-selected={on}
                aria-controls={`gallery-panel-${p.key}`}
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(i)}
                className={cn(
                  '-mb-px flex min-h-[52px] items-baseline gap-2 border-b-2 py-3 font-display text-[clamp(1.1rem,1.8vw,1.6rem)] leading-tight transition-colors',
                  on ? 'border-[var(--band-accent)]' : 'band-muted border-transparent hover:text-[var(--band-text)]',
                )}
              >
                {info.name}
                <span className="font-sans-body text-[13px] tabular-nums">{realCount(p)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {KEYS.map((p, i) => {
        const info = t(`projects.list.${p.key}`);
        const facts = projectFacts(info);
        const [photosKey, rendersKey] = p.galleries;
        const photos = visible(GALLERIES[photosKey]);
        const renders = rendersKey ? visible(GALLERIES[rendersKey]) : [];
        const renderLabels = Object.fromEntries(renders.map((k) => [k, t('galleries.renderLabel')]));
        const renderCaptions = Object.fromEntries(renders.map((k) => [k, `${t('galleries.renderCaption')}. ${PHOTOS[k].alt[language] || PHOTOS[k].alt.es}`]));
        const where = [info.name, info.place].filter(Boolean).join(', ');
        return (
          <div
            key={p.key}
            role="tabpanel"
            id={`gallery-panel-${p.key}`}
            aria-labelledby={`gallery-tab-${p.key}`}
            hidden={enhanced && active !== i}
            tabIndex={-1}
            className="mt-10 md:mt-12"
          >
            <div className="wrap mb-8 grid gap-3 md:mb-10 md:grid-cols-12">
              <h3 className="font-display text-[clamp(1.8rem,3vw,2.75rem)] leading-tight md:col-span-5">{info.name}</h3>
              <div className="md:col-span-7">
                {facts.length > 0 && <p className="text-[15px] font-medium">{facts.join(' · ')}</p>}
                <p className="band-muted mt-1 max-w-xl text-[15px] leading-relaxed">{info.note}</p>
              </div>
            </div>
            {renders.length > 0 ? (
              <>
                <GalleryBlock
                  id={`gallery-${p.key}-progress`}
                  title={t('galleries.progress')}
                  count={t('galleries.photos')(photos.length)}
                  keys={photos}
                  ariaLabel={`${t('galleries.progress')}: ${where}`}
                />
                <GalleryBlock
                  id={`gallery-${p.key}-visualization`}
                  title={t('galleries.visualization')}
                  count={t('galleries.renders')(renders.length)}
                  note={t('galleries.renderNote')}
                  keys={renders}
                  labels={renderLabels}
                  captions={renderCaptions}
                  ariaLabel={`${t('galleries.visualization')}: ${where}`}
                />
              </>
            ) : (
              <LazyCarousel keys={photos} ariaLabel={`${t('carousel.label')}: ${where}`} />
            )}
          </div>
        );
      })}
    </section>
  );
}
