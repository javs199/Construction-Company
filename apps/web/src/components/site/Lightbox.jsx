import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';

const LightboxContext = createContext({ open: () => {} });
export const useLightbox = () => useContext(LightboxContext);

// items: [{ src, full, srcSet, alt, width, height, caption?, pending? }]
export function LightboxProvider({ children }) {
  const { t } = useLanguage();
  const dialogRef = useRef(null);
  const opener = useRef(null);
  const touch = useRef(null);
  const [state, setState] = useState({ items: [], index: 0 });
  const { items, index } = state;
  const current = items[index];

  const open = useCallback((list, start = 0) => {
    if (!list?.length) return;
    opener.current = document.activeElement;
    setState({ items: list, index: start });
  }, []);

  useEffect(() => {
    const d = dialogRef.current;
    if (items.length && d && !d.open) d.showModal();
  }, [items]);

  const close = () => dialogRef.current?.close();
  const go = useCallback((step) => setState((s) => ({ ...s, index: (s.index + step + s.items.length) % s.items.length })), []);

  const onClose = () => {
    setState({ items: [], index: 0 });
    opener.current?.focus?.();
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };
  const onPointerDown = (e) => { touch.current = e.clientX; };
  const onPointerUp = (e) => {
    if (touch.current == null) return;
    const dx = e.clientX - touch.current;
    touch.current = null;
    if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
  };

  const many = items.length > 1;
  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      <dialog ref={dialogRef} className="lightbox" aria-label={t('lightbox.label')} onClose={onClose} onKeyDown={onKeyDown}>
        {current && (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3 md:px-8">
              <p className="text-[13px] tabular-nums text-[#BEB8AC]" aria-live="polite">
                {index + 1} {t('lightbox.of')} {items.length}
              </p>
              <button type="button" onClick={close} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 hover:border-white" aria-label={t('lightbox.close')}>
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <figure
              className="relative flex min-h-0 flex-1 touch-pan-y select-none flex-col items-center justify-center px-2 pb-5 md:px-20"
              onPointerDown={onPointerDown}
              onPointerUp={onPointerUp}
            >
              <img
                key={current.full}
                src={current.full}
                alt={current.alt}
                width={current.width}
                height={current.height}
                className="max-h-full min-h-0 w-auto max-w-full flex-1 object-contain"
                draggable={false}
              />
              <figcaption className="mt-3 max-w-2xl px-4 text-center text-[14px] leading-snug text-[#F3EFE7]">
                {current.caption || current.alt}
                {current.pending && <span className="mt-1 block text-[12px] text-[#C8AD78]">{t('lightbox.pending')}</span>}
              </figcaption>
              {many && (
                <>
                  <button type="button" onClick={() => go(-1)} aria-label={t('lightbox.prev')} className="absolute left-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 hover:border-white md:inline-flex">
                    <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label={t('lightbox.next')} className="absolute right-2 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 hover:border-white md:inline-flex">
                    <ChevronRight className="h-5 w-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </figure>
            {many && (
              <div className="flex justify-center gap-3 px-4 pb-5 pt-3 md:hidden">
                <button type="button" onClick={() => go(-1)} aria-label={t('lightbox.prev')} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button type="button" onClick={() => go(1)} aria-label={t('lightbox.next')} className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/25">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
            {many && (
              <div className="sr-only">
                {items.map((it, i) => (i === (index + 1) % items.length ? <img key={it.full} src={it.full} alt="" /> : null))}
              </div>
            )}
          </div>
        )}
      </dialog>
    </LightboxContext.Provider>
  );
}
