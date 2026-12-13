import React from 'react';
import { Helmet } from 'react-helmet';
import Seo from '@/components/Seo';
import { useLanguage } from '@/i18n/LanguageContext';
import Header from '@/components/site/Header';
import Hero from '@/components/site/Hero';
import StatementProjects from '@/components/site/StatementProjects';
import Carabao from '@/components/site/Carabao';
import Services from '@/components/site/Services';
import Pools from '@/components/site/Pools';
import Process from '@/components/site/Process';
import { Contact, Footer, RemoteOwners, Story } from '@/components/site/Closing';
import { LightboxProvider } from '@/components/site/Lightbox';

// Rediseño basado en Velar (composición, hero, galería, ritmo claro y oscuro)
// y Custom Spaces (tira de fotos arrastrable). Ver Rediseño/DESIGN.md.
export default function HomePage() {
  const { t } = useLanguage();
  return (
    <LightboxProvider>
      <div id="top" className="min-h-[100dvh] bg-background text-foreground">
        <Helmet>
          <title>{t('seo.title')}</title>
          <meta name="description" content={t('seo.description')} />
        </Helmet>
        <Seo title={t('seo.title')} description={t('seo.description')} siteName={t('brand')} imageAlt={t('seo.imageAlt')} />

        <a href="#main-content" className="sr-only focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-sm focus-visible:bg-primary focus-visible:px-4 focus-visible:py-3 focus-visible:text-primary-foreground">
          {t('accessibility.skipToMain')}
        </a>

        <Header />

        <main id="main-content">
          <Hero />
          <StatementProjects />
          <Carabao />
          <Services />
          <Pools />
          <Process />
          <RemoteOwners />
          <Story />
          <Contact />
        </main>
        <Footer />
      </div>
    </LightboxProvider>
  );
}
