import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function HeroSlide({ slide, active, index }) {
  return (
    <article
      className={`absolute inset-0 overflow-hidden transition-opacity duration-700 ease-out ${active ? 'visible opacity-100' : 'invisible opacity-0'}`}
      aria-hidden={!active}
    >
      <picture className="absolute inset-0">
        {slide.mobileImageSrcSet && (
          <source media="(max-width: 767px)" srcSet={slide.mobileImageSrcSet} sizes="100vw" />
        )}
        <img
          src={slide.image}
          srcSet={slide.imageSrcSet}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
          loading={index === 0 ? 'eager' : 'lazy'}
          fetchpriority={index === 0 ? 'high' : 'low'}
          decoding={index === 0 ? 'sync' : 'async'}
          sizes="100vw"
        />
      </picture>
      <div className={`absolute inset-0 ${slide.overlay}`} />
      <div className="page-shell relative flex h-full items-center py-14 sm:py-16">
        <div className={`max-w-2xl text-left ${active ? 'hero-copy-active' : 'hero-copy-idle'}`}>
          {slide.eyebrow && (
            <p className="mb-5 inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.18em] text-white backdrop-blur-md">
              {slide.eyebrow}
            </p>
          )}
          <h1 className="max-w-[690px] font-display text-5xl leading-[1.02] tracking-tight text-white sm:text-6xl lg:text-[76px]">
            {slide.heading}
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-white/85 sm:text-lg sm:leading-8">
            {slide.subtitle}
          </p>
          <Link
            to={slide.ctaLink}
            tabIndex={active ? 0 : -1}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-bold text-ink shadow-[0_12px_35px_rgba(25,18,14,.18)] transition hover:-translate-y-0.5 hover:bg-cream focus:outline-none focus:ring-4 focus:ring-white/40"
          >
            {slide.ctaText}
            <ArrowRight size={17} className="ml-2" />
          </Link>
        </div>
      </div>
    </article>
  );
}
