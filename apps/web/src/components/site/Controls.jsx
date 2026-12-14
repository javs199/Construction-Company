import React, { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Moon, Sun } from 'lucide-react';
import { useLanguage } from '@/i18n/LanguageContext';
import { cn } from '@/lib/utils';
import { asset } from '@/data/photos';
import { LANGUAGES } from '@/config/site';

// Enlaces reales a /es/ y / (no botones): los rastreadores y quien navega sin
// JavaScript llegan a la otra versión; con JavaScript se navega sin recargar.
export function LanguageToggle({ className }) {
  const { language, setLanguage, t } = useLanguage();
  const opts = [
    ['es', t('accessibility.langEs'), t('accessibility.changeToSpanish')],
    ['en', t('accessibility.langEn'), t('accessibility.changeToEnglish')],
  ];
  return (
    <div role="group" aria-label={t('accessibility.language')} className={cn('flex items-center gap-1 text-[13px] font-medium', className)}>
      {opts.map(([code, label, aria], i) => (
        <React.Fragment key={code}>
          {i > 0 && <span aria-hidden="true" className="opacity-40">/</span>}
          <a
            href={asset(LANGUAGES[code].path.slice(1))}
            hrefLang={code}
            lang={code}
            aria-label={`${label}, ${aria.charAt(0).toLowerCase()}${aria.slice(1)}`}
            aria-current={language === code ? 'true' : undefined}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              setLanguage(code);
            }}
            className={cn('inline-flex min-h-[44px] min-w-[32px] items-center justify-center rounded-sm transition-opacity', language === code ? 'opacity-100' : 'opacity-55 hover:opacity-100')}
          >
            {label}
          </a>
        </React.Fragment>
      ))}
    </div>
  );
}

export function ThemeToggle({ className }) {
  const { resolvedTheme, setTheme } = useTheme();
  const { t } = useLanguage();
  // El tema guardado solo se conoce en el navegador: hasta montar se dibuja el
  // mismo botón que en el HTML prerenderizado, para que la hidratación coincida.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === 'dark';
  return (
    <button
      type="button"
      aria-label={isDark ? t('accessibility.switchToLight') : t('accessibility.switchToDark')}
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      className={cn('inline-flex h-11 w-11 items-center justify-center rounded-full border border-soft transition-colors hover:border-strong', className)}
    >
      {isDark ? <Sun className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /> : <Moon className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />}
    </button>
  );
}

// Logo provisional de Anie (derivado del JPEG del cliente). Falta el vectorial definitivo.
export function Logo({ onDark = false, priority = false, className }) {
  const { t } = useLanguage();
  return (
    <span className={cn('relative block', className)}>
      <img src={asset('branding/anie-logo-tinta.webp')} alt={t('brand')} width="640" height="236" className={cn('h-full w-auto', onDark ? 'hidden' : 'dark:hidden')} />
      <img src={asset('branding/anie-logo-crema.webp')} alt={t('brand')} width="640" height="236" fetchpriority={priority ? 'high' : undefined} className={cn('h-full w-auto', onDark ? 'block' : 'hidden dark:block')} />
    </span>
  );
}

export function NewTab() {
  const { t } = useLanguage();
  return <span className="sr-only"> {t('contact.newTab')}</span>;
}
