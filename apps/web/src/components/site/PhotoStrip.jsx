import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';
import { img } from '@/data/photos';
import { useLightbox } from './Lightbox';

const Mask = ({ position }) => (
  <svg className={cn('strip-mask', position === 'top' ? 'top-0' : 'bottom-0')} viewBox="0 0 1440 100" preserveAspectRatio="none" aria-hidden="true" width="100%" height="100%">
    <path
      fill="currentColor"
      d={position === 'top'
        ? 'M0 0H1440V50C1440 50 1200 100 720 100C240 100 0 50 0 50V0Z'
        : 'M0 100H1440V50C1440 50 1200 0 720 0C240 0 0 50 0 50V100Z'}
    />
  </svg>
);

// Custom Spaces: tira horizontal con curvas, arrastre e inercia.
// Sin desplazamiento automático: se mueve solo cuando la persona la mueve.
export default function PhotoStrip({ keys, labels = {}, captions = {}, ariaLabel }) {
  const { t, language } = useLanguage();
  const { open } = useLightbox();
  const ref = useRef(null);
  const drag = useRef({ active: false, moved: false, x: 0, left: 0, v: 0, lastX: 0, lastT: 0, frame: 0 });
  const [dragging, setDragging] = useState(false);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [progress, setProgress] = useState(0);

  const items = keys.map((k) => {
    const p = img(k, language, '(min-width: 640px) 320px, 240px');
    return { ...p, caption: captions[k] || (labels[k] ? `${labels[k]}. ${p.alt}` : p.alt) };
  });

  const updateEdges = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
    const max = el.scrollWidth - el.clientWidth;
    setProgress(max > 0 ? el.scrollLeft / max : 1);
  }, []);

  useEffect(() => {
    updateEdges();
    window.addEventListener('resize', updateEdges);
    return () => window.removeEventListener('resize', updateEdges);
  }, [updateEdges]);

  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const coast = () => {
    const el = ref.current;
    const d = drag.current;
    if (!el || Math.abs(d.v) < 0.3) { setDragging(false); return; }
    el.scrollLeft -= d.v;
    d.v *= 0.95;
    d.frame = requestAnimationFrame(coast);
  };

  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return; // el táctil usa el desplazamiento nativo
    const d = drag.current;
    cancelAnimationFrame(d.frame);
    Object.assign(d, { active: true, moved: false, x: e.clientX, left: ref.current.scrollLeft, v: 0, lastX: e.clientX, lastT: performance.now() });
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      setDragging(true);
      ref.current.setPointerCapture(e.pointerId);
    }
    if (!d.moved) return;
    const now = performance.now();
    d.v = Math.max(-40, Math.min(40, ((e.clientX - d.lastX) / Math.max(8, now - d.lastT)) * 16));
    d.lastX = e.clientX;
    d.lastT = now;
    ref.current.scrollLeft = d.left - dx;
  };
  const onPointerUp = (e) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (ref.current.hasPointerCapture?.(e.pointerId)) ref.current.releasePointerCapture(e.pointerId);
    if (d.moved && !reduced()) d.frame = requestAnimationFrame(coast);
    else setDragging(false);
  };
  const onClickCapture = (e) => {
    if (drag.current.moved) { e.preventDefault(); e.stopPropagation(); drag.current.moved = false; }
  };

  const step = (dir) => {
    const el = ref.current;
    const card = el?.querySelector('.strip-item');
    const amount = card ? (card.offsetWidth + 16) * (window.innerWidth >= 1024 ? 2 : 1) : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: reduced() ? 'auto' : 'smooth' });
  };

  const onKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const buttons = [...ref.current.querySelectorAll('.strip-item')];
    const i = buttons.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    const next = buttons[Math.min(buttons.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)))];
    next.focus({ preventScroll: true });
    next.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
  };

  return (
    <div className="relative">
      <div className="relative overflow-hidden py-4">
        <Mask position="top" />
        <ul
          ref={ref}
          aria-label={ariaLabel || t('carousel.label')}
          className={cn('strip select-none', dragging && 'is-dragging')}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          onScroll={updateEdges}
          onKeyDown={onKeyDown}
        >
          {items.map((p, i) => (
            <li key={p.key} className="contents">
              <button
                type="button"
                className="strip-item group h-80 w-60 sm:h-[32rem] sm:w-80"
                onClick={() => open(items, i)}
                aria-label={`${t('carousel.open')}: ${p.caption}`}
              >
                <img
                  src={p.src}
                  srcSet={p.srcSet}
                  sizes={p.sizes}
                  width={p.width}
                  height={p.height}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  className="pointer-events-none h-full w-full object-cover"
                />
                {labels[p.key] && (
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-12 text-left text-[14px] font-medium text-[#F7F4EE]">
                    <span className="mr-2 tabular-nums text-[#C8AD78]">{String(i + 1).padStart(2, '0')}</span>
                    {labels[p.key]}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
        <Mask position="bottom" />
      </div>
      <div className="wrap mt-2 flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="text-[13px] tabular-nums opacity-70">{t('carousel.count')(items.length)}</span>
          <span aria-hidden="true" className="relative hidden h-px max-w-[220px] flex-1 overflow-hidden sm:block" style={{ backgroundColor: 'color-mix(in srgb, currentColor 20%, transparent)' }}>
            <span className="absolute inset-y-0 left-0 w-full origin-left bg-current transition-transform duration-150" style={{ transform: `scaleX(${Math.max(0.08, progress)})` }} />
          </span>
          <p className="hidden text-[13px] opacity-70 md:block"><span className="lg:hidden">{t('carousel.hintTouch')}</span><span className="hidden lg:inline">{t('carousel.hint')}</span></p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => step(-1)} disabled={edges.start} aria-label={t('carousel.prev')} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-soft transition hover:border-strong disabled:opacity-30">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => step(1)} disabled={edges.end} aria-label={t('carousel.next')} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-soft transition hover:border-strong disabled:opacity-30">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
