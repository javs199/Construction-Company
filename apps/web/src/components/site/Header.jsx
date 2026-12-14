import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';
import { waHref } from '@/lib/whatsapp';
import { LanguageToggle, Logo, NewTab, ThemeToggle } from './Controls';

// Velar: barra fija; navegación visible en escritorio y menú a pantalla completa
// en tablet y móvil. Sobre el hero y el pie (siempre oscuros, [data-on-dark])
// el texto pasa a crema; en el resto sigue el tema.
export default function Header() {
  const { t } = useLanguage();
  const nav = t('navigation');
  const desktopNav = t('desktopNav');
  const [open, setOpen] = useState(false);
  // Al cargar, el header está sobre el hero (siempre oscuro): así el HTML
  // prerenderizado ya muestra el logo crema antes de que cargue JavaScript.
  const [onBand, setOnBand] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const buttonRef = useRef(null);
  const panelRef = useRef(null);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const y = 36;
      const bands = document.querySelectorAll('[data-on-dark]');
      let over = false;
      bands.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) over = true;
      });
      setOnBand(over);
      setScrolled(window.scrollY > window.innerHeight * 0.6);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    panelRef.current?.querySelector('a, button')?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); buttonRef.current?.focus(); }
      if (e.key === 'Tab' && panelRef.current) {
        const items = [...panelRef.current.querySelectorAll('a, button')];
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); buttonRef.current?.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); buttonRef.current?.focus(); }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open]);

  const dark = onBand && !open;
  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background-color,color] duration-300',
        dark ? 'text-[#F7F4EE]' : 'text-foreground',
        scrolled && !open && (dark ? 'bg-[#0B0B0B]/[0.92] backdrop-blur-md' : 'bg-background/[0.92] backdrop-blur-md border-b border-border/60'),
      )}
      data-on-band={dark ? 'true' : 'false'}
    >
      <div className="wrap flex items-center justify-between gap-4 py-3 md:py-4">
        <a href="#top" aria-label={t('accessibility.home')} className="relative z-[60] block h-10 rounded-sm md:h-12">
          <Logo onDark={dark} priority className="h-full" />
        </a>
        <nav aria-label={t('accessibility.mainNav')} className="hidden lg:block">
          <ul className="flex items-center gap-1 xl:gap-3">
            {Array.isArray(desktopNav) && desktopNav.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="nav-link inline-flex min-h-[44px] items-center px-2.5 text-[14px] font-medium xl:px-3">{item.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="relative z-[60] flex items-center gap-1 sm:gap-3">
          <LanguageToggle className="hidden md:flex" />
          <ThemeToggle className="hidden sm:inline-flex" />
          <a
            href={waHref(t('contact.whatsappMessage'))}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              'hidden min-h-[44px] items-center rounded-sm px-5 text-[13px] font-medium transition-colors sm:inline-flex',
              dark ? 'bg-[#C8AD78] text-[#080808] hover:bg-[#D7C291]' : 'bg-primary text-primary-foreground hover:bg-[var(--final-cta-button-hover-bg)] hover:text-[var(--final-cta-button-hover-text)]',
            )}
          >
            WhatsApp<NewTab />
          </a>
          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? t('accessibility.closeMenu') : t('accessibility.openMenu')}
            onClick={() => setOpen((v) => !v)}
            className="group inline-flex h-11 w-11 flex-col lg:hidden items-center justify-center gap-[6px] rounded-full"
          >
            <span className={cn('block h-px bg-current transition-all duration-300', open ? 'w-6 translate-y-[3.5px] rotate-45' : 'w-7 group-hover:w-5')} />
            <span className={cn('block h-px bg-current transition-all duration-300', open ? 'w-6 -translate-y-[3.5px] -rotate-45' : 'w-7')} />
          </button>
        </div>
      </div>

      <div
        id="site-menu"
        ref={panelRef}
        hidden={!open}
        className="fixed inset-0 z-40 overflow-y-auto bg-background text-foreground"
      >
        <div className="wrap flex min-h-full flex-col justify-between gap-10 pb-10 pt-28 md:pt-32">
          <nav aria-label={t('accessibility.mainNav')}>
            <ul className="flex flex-col">
              {Array.isArray(nav) && nav.map((item, i) => (
                <li key={item.href} className="border-b border-border">
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="menu-link flex items-baseline gap-5 py-3 font-display text-[clamp(1.9rem,5.2vw,3.6rem)] font-normal leading-[1.1] tracking-[-0.02em] transition-colors hover:text-gold-display md:py-4"
                    style={{ '--i': i }}
                  >
                    <span className="w-8 shrink-0 font-sans-body text-[13px] text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={waHref(t('contact.whatsappMessage'))}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center rounded-sm bg-primary px-6 text-sm font-medium text-primary-foreground"
            >
              {t('hero.cta')}<NewTab />
            </a>
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}
