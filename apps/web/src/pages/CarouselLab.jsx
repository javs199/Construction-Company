import React from 'react';
import { LightboxProvider } from '@/components/site/Lightbox';
import Carousel from '@/components/site/Carousel';
import { GALLERIES } from '@/data/photos';

// Solo en desarrollo: prueba el carrusel con 1, 2, 3, 4 y 10 fotos originales.
const SETS = [1, 2, 3, 4, 10];

export default function CarouselLab() {
  return (
    <LightboxProvider>
      <main className="bg-background py-10 text-foreground">
        {SETS.map((count) => (
          <section key={count} data-count={count} className="py-8">
            <h2 className="wrap mb-4 font-display text-2xl">{count} {count === 1 ? 'foto' : 'fotos'}</h2>
            <Carousel keys={GALLERIES.carabao.slice(0, count)} ariaLabel={`Prueba con ${count} fotos`} />
          </section>
        ))}
      </main>
    </LightboxProvider>
  );
}
