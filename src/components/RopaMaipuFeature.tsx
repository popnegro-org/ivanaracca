import React from 'react';

export default function RopaMaipuFeature() {
  return (
    <section
      aria-labelledby="ropa-maipu-title"
      className="border-y border-brand-brown/10 bg-brand-white py-14 md:py-20"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 md:flex-row md:items-center md:justify-between md:px-10 lg:px-20">
        <div className="max-w-2xl space-y-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-brand-brown">
            Otro proyecto del atelier
          </p>
          <h2 id="ropa-maipu-title" className="font-serif text-2xl font-light tracking-wide text-brand-black md:text-3xl">
            Ropa Maipú <span className="block text-base italic text-brand-black/60 md:inline md:text-lg">by Ivana Racca</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-brand-black/70">
            Un espacio complementario para descubrir prendas seleccionadas y darles una nueva oportunidad.
          </p>
        </div>
        <a
          href="https://ropamaipu.vercel.app/"
          className="inline-flex w-fit items-center gap-3 border border-brand-black px-5 py-3 font-mono text-[10px] uppercase tracking-widest text-brand-black transition-colors hover:bg-brand-black hover:text-brand-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown focus-visible:ring-offset-2"
        >
          Conocé Ropa Maipú <span aria-hidden="true">→</span>
        </a>
      </div>
    </section>
  );
}
