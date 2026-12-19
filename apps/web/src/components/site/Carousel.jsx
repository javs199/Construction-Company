import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';
import { img } from '@/data/photos';
import { useLightbox } from './Lightbox';

// Carrusel fotográfico reutilizable: modo centrado, foto activa ampliada,
// bucle infinito y ancho completo. Sin reproducción automática.
//
// Bucle infinito sin saltos: la posición es un número continuo (en fotos) y
// solo se dibujan las fotos virtuales que caben en pantalla más un margen a
// cada lado. Cada foto virtual v muestra la original v mod n, así que nunca
// hay que "reiniciar" la tira. Las copias son solo visuales: contador,
// progreso, textos alternativos y lightbox usan los índices originales, y
// solo la foto activa es enfocable.

const ACTIVE_SCALE = 1.1;
const RATIO = 4 / 3; // contenedor vertical (alto / ancho)
const mod = (a, n) => ((a % n) + n) % n;

function layoutFor(width) {
  if (width < 640) return { sw: Math.min(Math.round(width * 0.64), 300), gap: 14 };
  if (width < 1024) return { sw: Math.round(Math.min(Math.max(width * 0.34, 260), 320)), gap: 20 };
  return { sw: Math.round(Math.min(Math.max(width * 0.19, 300), 460)), gap: 24 };
}

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function Slide({ v, pos, sw, sh, step, n, item, label, isActive, onActivate, register, t }) {
  const shift = (sw * (ACTIVE_SCALE - 1)) / 2; // aparta a las vecinas para que el espacio siga siendo uniforme
  const x = useTransform(pos, (p) => {
    const d = v - p;
    return d * step + Math.sign(d) * shift * Math.min(1, Math.abs(d));
  });
  const scale = useTransform(pos, (p) => 1 + (ACTIVE_SCALE - 1) * Math.max(0, 1 - Math.abs(v - p)));
  const original = mod(v, n);
  return (
    <motion.li
      className="absolute left-1/2 top-1/2"
      style={{ x, scale, width: sw, height: sh, marginLeft: -sw / 2, marginTop: -sh / 2 }}
      aria-hidden={isActive ? undefined : true}
    >
      <button
        ref={isActive ? register : undefined}
        type="button"
        tabIndex={isActive ? 0 : -1}
        onClick={(e) => onActivate(v, e)}
        aria-label={isActive ? `${t('carousel.open')}: ${item.alt} (${original + 1} ${t('lightbox.of')} ${n})` : undefined}
        className="carousel-slide relative block h-full w-full overflow-hidden rounded-[10px] bg-muted"
      >
        <img
          src={item.src}
          srcSet={item.srcSet}
          sizes={`${Math.round(sw * ACTIVE_SCALE)}px`}
          width={item.width}
          height={item.height}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          style={item.position ? { objectPosition: item.position } : undefined}
          className="pointer-events-none h-full w-full select-none object-cover"
        />
        {label && (
          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-4 pt-12 text-left text-[14px] font-medium text-[#F7F4EE]">
            <span className="mr-2 tabular-nums text-[#C8AD78]">{String(original + 1).padStart(2, '0')}</span>
            {label}
          </span>
        )}
      </button>
    </motion.li>
  );
}

export default function Carousel({ keys, labels = {}, captions = {}, ariaLabel, className }) {
  const { t, language } = useLanguage();
  const { open } = useLightbox();
  const viewport = useRef(null);
  const activeButton = useRef(null);
  const focusAfterMove = useRef(false);
  const anim = useRef(null);
  const target = useRef(0);
  const drag = useRef({ id: null, x0: 0, y0: 0, p0: 0, moved: false, axis: null, samples: [] });
  const wheel = useRef({ timer: 0 });
  const [width, setWidth] = useState(0);
  const [center, setCenter] = useState(0);
  const pos = useMotionValue(0);

  const items = useMemo(() => keys.map((k) => {
    const p = img(k, language, '460px');
    return { ...p, caption: captions[k] || (labels[k] ? `${labels[k]}. ${p.alt}` : p.alt) };
  }), [keys, labels, captions, language]);
  const n = items.length;

  useLayoutEffect(() => {
    const el = viewport.current;
    if (!el) return undefined;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, [n]);

  useMotionValueEvent(pos, 'change', (p) => {
    const c = Math.round(p);
    setCenter((prev) => (prev === c ? prev : c));
  });

  useEffect(() => {
    if (focusAfterMove.current && activeButton.current) {
      activeButton.current.focus({ preventScroll: true });
      focusAfterMove.current = false;
    }
  }, [center]);

  useEffect(() => () => anim.current?.stop(), []);

  const { sw, gap } = layoutFor(width || 390);
  const sh = Math.round(sw * RATIO);
  const step = sw + gap;
  const height = Math.round(sh * ACTIVE_SCALE) + 32;
  // Copias necesarias: las que cubren media pantalla a cada lado, más la
  // ampliación de la activa y un margen para el arrastre.
  const half = Math.ceil((width / 2 + sw * ACTIVE_SCALE) / step) + 1;

  const goTo = useCallback((to) => {
    anim.current?.stop();
    target.current = to;
    if (reducedMotion()) { pos.set(to); return; }
    anim.current = animate(pos, to, { type: 'spring', stiffness: 260, damping: 34, mass: 0.9 });
  }, [pos]);

  // Pulsaciones seguidas suman desde el destino pendiente, no desde la posición en curso.
  const move = (dir, fromKeyboard = false) => {
    focusAfterMove.current = fromKeyboard;
    const busy = Math.abs(pos.get() - target.current) > 0.001;
    goTo((busy ? target.current : Math.round(pos.get())) + dir);
  };

  const onActivate = (v, e) => {
    if (drag.current.moved) { e.preventDefault(); return; }
    if (v === center) open(items, mod(v, n));
    else goTo(v);
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    anim.current?.stop();
    drag.current = { id: e.pointerId, x0: e.clientX, y0: e.clientY, p0: pos.get(), moved: false, axis: null, samples: [{ x: e.clientX, t: e.timeStamp }], type: e.pointerType };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    const dx = e.clientX - d.x0;
    const dy = e.clientY - d.y0;
    if (!d.axis) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (d.axis === 'x') { d.moved = true; viewport.current?.setPointerCapture(e.pointerId); viewport.current?.classList.add('is-dragging'); }
    }
    if (d.axis !== 'x') return;
    pos.set(d.p0 - dx / step);
    d.samples.push({ x: e.clientX, t: e.timeStamp });
    if (d.samples.length > 5) d.samples.shift();
  };
  const endDrag = (e) => {
    const d = drag.current;
    if (d.id !== e.pointerId) return;
    viewport.current?.classList.remove('is-dragging');
    d.id = null;
    if (d.axis === 'x') {
      const a = d.samples[0];
      const b = d.samples[d.samples.length - 1];
      const vel = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px/ms
      const projected = pos.get() - (vel * 160) / step;
      goTo(Math.round(Math.max(d.p0 - 3, Math.min(d.p0 + 3, projected))));
    } else if (!d.axis) {
      d.moved = false;
    }
    // el clic llega después de pointerup: se limpia en el siguiente ciclo
    setTimeout(() => { drag.current.moved = false; }, 0);
  };

  const onWheel = (e) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
    anim.current?.stop();
    pos.set(pos.get() + e.deltaX / step);
    clearTimeout(wheel.current.timer);
    wheel.current.timer = setTimeout(() => goTo(Math.round(pos.get())), 140);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); move(1, true); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1, true); }
  };

  if (!n) return null;

  // Una sola foto: imagen fija bien encuadrada, sin simular una galería.
  if (n === 1) {
    const only = items[0];
    return (
      <div className={cn('wrap', className)}>
        <button type="button" onClick={() => open(items, 0)} className="carousel-slide mx-auto block overflow-hidden rounded-[10px]" aria-label={`${t('carousel.open')}: ${only.alt}`}>
          <img src={only.full} srcSet={only.srcSet} sizes="(min-width: 1024px) 900px, 100vw" width={only.width} height={only.height} alt="" loading="lazy" decoding="async" className="max-h-[78svh] w-auto object-cover" />
        </button>
      </div>
    );
  }

  const activeIndex = mod(center, n);
  const virtual = [];
  for (let v = center - half; v <= center + half; v += 1) virtual.push(v);

  return (
    <div className={className}>
      <div
        ref={viewport}
        role="region"
        aria-roledescription={t('carousel.role')}
        aria-label={ariaLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onWheel={onWheel}
        onKeyDown={onKeyDown}
        className="carousel-viewport relative w-full select-none overflow-hidden"
        style={width > 0 ? { height } : undefined}
        data-static={width > 0 ? undefined : ''}
      >
        <ul className="m-0 list-none p-0">
          {/* Antes de medir el ancho (HTML prerenderizado, sin JavaScript) se
              dibuja una fila simple con todas las fotos y su texto alternativo;
              al hidratar se reemplaza por el carrusel antes de pintar. */}
          {width === 0 && items.map((item) => (
            <li key={item.key} className="carousel-static-item">
              <img src={item.src} srcSet={item.srcSet} sizes="460px" width={item.width} height={item.height} alt={item.alt} loading="lazy" decoding="async" className="h-full w-full rounded-[10px] object-cover" />
            </li>
          ))}
          {width > 0 && virtual.map((v) => (
            <Slide
              key={v}
              v={v}
              pos={pos}
              sw={sw}
              sh={sh}
              step={step}
              n={n}
              item={items[mod(v, n)]}
              label={labels[keys[mod(v, n)]]}
              isActive={v === center}
              onActivate={onActivate}
              register={activeButton}
              t={t}
            />
          ))}
        </ul>
        <p className="sr-only" aria-live="polite">{`${activeIndex + 1} ${t('lightbox.of')} ${n}: ${items[activeIndex].alt}`}</p>
      </div>
      <div className="wrap mt-4 flex items-center justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <span className="text-[13px] tabular-nums opacity-80" aria-hidden="true">
            {String(activeIndex + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="carousel-progress relative h-px max-w-[220px] flex-1 overflow-hidden">
            <span className="absolute inset-y-0 left-0 w-full origin-left bg-current transition-transform duration-300" style={{ transform: `scaleX(${(activeIndex + 1) / n})` }} />
          </span>
          <p className="hidden text-[13px] opacity-70 md:block"><span className="lg:hidden">{t('carousel.hintTouch')}</span><span className="hidden lg:inline">{t('carousel.hint')}</span></p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button type="button" onClick={() => move(-1)} aria-label={t('carousel.prev')} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-soft transition hover:border-strong">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={t('carousel.next')} className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-soft transition hover:border-strong">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
