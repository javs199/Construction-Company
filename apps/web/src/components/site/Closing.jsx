import React, { useState } from 'react';
import { useLanguage } from '@/i18n/LanguageContext';
import { CONTACT } from '@/config/contact';
import { waHref } from '@/lib/whatsapp';
import { cn } from '@/lib/utils';
import { PUBLISHED, asset } from '@/data/photos';
import { LanguageToggle, Logo, NewTab, ThemeToggle } from './Controls';

export function RemoteOwners() {
  const { t } = useLanguage();
  const who = t('remoteOwners.who');
  return (
    <section id="remote-owners" className="py-20 md:py-28" style={{ backgroundColor: 'var(--tp-bg)', color: 'var(--tp-text)' }} aria-labelledby="remote-title">
      <div className="wrap grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-6">
          <h2 id="remote-title" className="max-w-[18ch] font-display text-[clamp(2rem,3.8vw,3.6rem)] font-normal leading-[1.05] tracking-[-0.02em]">{t('remoteOwners.title')}</h2>
          <p className="mt-6 max-w-xl text-[17px] leading-relaxed" style={{ color: 'var(--tp-muted)' }}>{t('remoteOwners.body')}</p>
          <h3 className="mt-10 text-[14px] font-medium">{t('remoteOwners.whoLabel')}</h3>
          <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
            {Array.isArray(who) && who.map((w) => <li key={w} className="border-b pb-1" style={{ borderColor: 'var(--tp-border)' }}>{w}</li>)}
          </ul>
          <p className="mt-10 max-w-lg border-l-2 pl-5 font-display text-[clamp(1.2rem,1.7vw,1.5rem)] leading-snug" style={{ borderColor: 'var(--tp-accent)' }}>{t('remoteOwners.statement')}</p>
        </div>
        <div className="lg:col-span-6">
          <img src={PUBLISHED.remoteOwners} width="1600" height="1067" alt={t('remoteOwners.alt')} loading="lazy" decoding="async" className="aspect-[4/3] w-full rounded-lg object-cover lg:aspect-[4/5]" />
        </div>
      </div>
    </section>
  );
}

// Historia de Jason: retrato corporativo (aprobado por el cliente) y texto en dos columnas.
// En móvil: título, retrato y texto, en ese orden.
export function Story() {
  const { t } = useLanguage();
  const paragraphs = t('story.paragraphs');
  return (
    <section id="about" className="band py-20 md:py-28" data-band aria-labelledby="story-title">
      <div className="wrap grid gap-x-10 gap-y-10 md:grid-cols-12 md:gap-y-8 lg:gap-x-16">
        <h2 id="story-title" className="font-display text-[clamp(2.6rem,5.8vw,6rem)] font-semibold leading-[0.95] tracking-[-0.035em] md:col-span-7 md:col-start-6 md:row-start-1 md:self-end">{t('story.title')}</h2>
        <figure className="md:col-span-5 md:col-start-1 md:row-span-2 md:row-start-1">
          <img
            src={asset('images/about/jason-cascante-retrato-820.webp')}
            srcSet={`${asset('images/about/jason-cascante-retrato-560.webp')} 560w, ${asset('images/about/jason-cascante-retrato-820.webp')} 820w`}
            sizes="(min-width: 768px) 36vw, 100vw"
            width="820"
            height="1025"
            alt={t('story.photoAlt')}
            loading="lazy"
            decoding="async"
            className="aspect-[4/5] w-full max-w-[560px] rounded-[10px] object-cover object-top md:max-w-none"
          />
        </figure>
        <div className="md:col-span-7 md:col-start-6 md:row-start-2">
          {Array.isArray(paragraphs) && paragraphs.map((p, i) => (
            <p key={i} className={cn('leading-relaxed', i === 0 ? 'max-w-[34ch] font-display text-[clamp(1.35rem,2vw,1.75rem)] font-light leading-snug' : 'band-muted mt-5 max-w-[60ch] text-[17px]')}>{p}</p>
          ))}
          <p className="band-border mt-10 border-t pt-5 text-[15px]">
            <span className="text-[var(--band-accent)]">Jason Cascante</span>
            <span className="band-muted">, {t('story.role')}</span>
          </p>
        </div>
      </div>
    </section>
  );
}

// Armador de mensajes de WhatsApp (propuesta C), adaptado al sistema de Velar.
export function Contact() {
  const { t } = useLanguage();
  const jobs = t('builder.jobs');
  const [job, setJob] = useState(0);
  const [place, setPlace] = useState('');
  const [abroad, setAbroad] = useState(false);
  const message = t('builder.message')({ topic: jobs[job].topic, place: place.trim(), abroad });
  const emailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(t('contact.emailSubject'))}`;

  return (
    <section id="contact" className="py-20 md:py-28" style={{ backgroundColor: 'var(--final-cta-bg)', color: 'var(--final-cta-text)' }} aria-labelledby="contact-title">
      <div className="wrap grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <h2 id="contact-title" className="font-display text-[clamp(2.4rem,5vw,4.75rem)] font-normal leading-none tracking-[-0.025em]">{t('builder.title')}</h2>
          <p className="mt-5 max-w-md text-[17px] leading-relaxed" style={{ color: 'var(--final-cta-muted)' }}>{t('builder.lead')}</p>
          <div className="mt-10">
            <p className="text-[14px] font-medium">{t('builder.orWrite')}</p>
            <ul className="mt-2 space-y-1 text-[16px]">
              <li><a href={CONTACT.phoneHref} className="inline-flex min-h-[44px] items-center underline decoration-1 underline-offset-[6px]">{CONTACT.phoneDisplay}</a></li>
              <li><a href={emailHref} className="inline-flex min-h-[44px] items-center break-all underline decoration-1 underline-offset-[6px]">{CONTACT.email}</a></li>
            </ul>
          </div>
        </div>
        <form className="lg:col-span-7" onSubmit={(e) => { e.preventDefault(); window.open(waHref(message), '_blank', 'noopener,noreferrer'); }}>
          <fieldset>
            <legend className="text-[14px] font-medium">{t('builder.jobsLabel')}</legend>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {jobs.map((j, i) => (
                <label key={j.key} className={cn('flex cursor-pointer gap-3 rounded-lg border p-4 transition-colors', job === i ? 'border-[var(--final-cta-text)] bg-[color-mix(in_srgb,var(--final-cta-text)_6%,transparent)]' : 'border-soft hover:border-strong')}>
                  <input type="radio" name="job" value={j.key} checked={job === i} onChange={() => setJob(i)} className="mt-1 h-4 w-4 shrink-0 accent-[#C8AD78]" />
                  <span>
                    <span className="block font-display text-[19px] leading-tight">{j.label}</span>
                    <span className="mt-1 block text-[14px] leading-snug" style={{ color: 'var(--final-cta-muted)' }}>{j.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="block">
              <span className="text-[14px] font-medium">{t('builder.placeLabel')}</span>
              <input
                type="text"
                name="place"
                autoComplete="off"
                maxLength={80}
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder={t('builder.placeHint')}
                className="mt-2 block min-h-[48px] w-full rounded-sm border border-soft bg-transparent px-4 text-[16px] placeholder:opacity-60 focus:border-[var(--final-cta-text)]"
              />
            </label>
            <label className="flex min-h-[48px] cursor-pointer items-center gap-3 text-[15px]">
              <input type="checkbox" checked={abroad} onChange={(e) => setAbroad(e.target.checked)} className="h-4 w-4 accent-[#C8AD78]" />
              {t('builder.abroadLabel')}
            </label>
          </div>
          <div className="mt-6 rounded-lg border border-soft p-5">
            <p className="text-[13px] font-medium" style={{ color: 'var(--final-cta-muted)' }}>{t('builder.preview')}</p>
            <p className="mt-2 font-display text-[clamp(1.1rem,1.6vw,1.35rem)] leading-snug" aria-live="polite">{message}</p>
          </div>
          <button type="submit" className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center rounded-sm bg-[var(--final-cta-button-bg)] px-8 text-[15px] font-medium text-[var(--final-cta-button-text)] transition-colors hover:bg-[var(--final-cta-button-hover-bg)] hover:text-[var(--final-cta-button-hover-text)] sm:w-auto">
            {t('builder.send')}<NewTab />
          </button>
        </form>
      </div>
    </section>
  );
}

export function Footer() {
  const { t } = useLanguage();
  const nav = t('navigation');
  const emailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent(t('contact.emailSubject'))}`;
  return (
    <footer data-on-dark className="pb-8 pt-16" style={{ backgroundColor: 'var(--footer-bg)', color: 'var(--footer-text)' }}>
      <div className="wrap grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <Logo onDark className="h-14" />
          <p className="mt-5 max-w-xs text-[15px] leading-relaxed" style={{ color: 'var(--footer-muted)' }}>{t('footer.desc')}</p>
        </div>
        <nav aria-label={t('footer.explore')} className="md:col-span-3">
          <h2 className="text-[14px] font-medium" style={{ color: 'var(--footer-muted)' }}>{t('footer.explore')}</h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-6 md:block">
            {Array.isArray(nav) && nav.map((n) => (
              <li key={n.href}><a href={n.href} className="inline-flex min-h-[40px] items-center text-[15px] hover:text-[#C8AD78]">{n.label}</a></li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-4">
          <h2 className="text-[14px] font-medium" style={{ color: 'var(--footer-muted)' }}>{t('footer.contact')}</h2>
          <ul className="mt-3 text-[15px]">
            <li><a href={waHref(t('contact.whatsappMessage'))} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[40px] items-center hover:text-[#C8AD78]">WhatsApp<NewTab /></a></li>
            <li><a href={CONTACT.phoneHref} className="inline-flex min-h-[40px] items-center hover:text-[#C8AD78]">{CONTACT.phoneDisplay}</a></li>
            <li><a href={emailHref} className="inline-flex min-h-[40px] items-center break-all hover:text-[#C8AD78]">{CONTACT.email}</a></li>
            <li className="pt-2" style={{ color: 'var(--footer-muted)' }}>{t('footer.location')}</li>
          </ul>
        </div>
      </div>
      <div className="wrap mt-14 flex flex-col gap-4 border-t pt-6 text-[13px] md:flex-row md:items-center md:justify-between" style={{ borderColor: 'var(--footer-border)', color: 'var(--footer-muted)' }}>
        {/* El año se calcula al compilar y otra vez en el navegador: puede diferir. */}
        <p suppressHydrationWarning>© {new Date().getFullYear()} {t('brand')}</p>
        <div className="flex items-center gap-4" style={{ color: 'var(--footer-text)' }}>
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
