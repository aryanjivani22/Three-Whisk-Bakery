import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import HeroSlide from './HeroSlide.jsx';

export default function HeroCarousel({ slides, interval = 6500 }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStart = useRef(null);
  const resumeTimer = useRef(null);

  const pauseTemporarily = () => {
    setPaused(true);
    window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), interval);
  };

  const goTo = (index) => {
    pauseTemporarily();
    setActiveIndex((index + slides.length) % slides.length);
  };

  useEffect(() => {
    if (paused || slides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % slides.length);
    }, interval);
    return () => window.clearInterval(timer);
  }, [paused, slides.length, interval]);

  useEffect(() => () => window.clearTimeout(resumeTimer.current), []);

  const onTouchStart = (event) => {
    touchStart.current = event.touches[0].clientX;
  };

  const onTouchEnd = (event) => {
    if (touchStart.current === null) return;
    const distance = touchStart.current - event.changedTouches[0].clientX;
    touchStart.current = null;
    if (Math.abs(distance) < 45) return;
    goTo(activeIndex + (distance > 0 ? 1 : -1));
  };

  return (
    <section
      className="relative h-[520px] w-full overflow-hidden bg-ink sm:h-[580px] lg:h-[620px]"
      aria-roledescription="carousel"
      aria-label="Featured bakery promotions"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {slides.map((slide, index) => (
        <HeroSlide key={slide.id} slide={slide} active={index === activeIndex} index={index} />
      ))}

      <button
        type="button"
        onClick={() => goTo(activeIndex - 1)}
        className="absolute left-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-ink/20 text-white backdrop-blur-md transition hover:bg-white hover:text-ink focus:outline-none focus:ring-4 focus:ring-white/40 sm:left-6 sm:h-12 sm:w-12"
        aria-label="Previous promotion"
      >
        <ChevronLeft size={22} />
      </button>
      <button
        type="button"
        onClick={() => goTo(activeIndex + 1)}
        className="absolute right-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/30 bg-ink/20 text-white backdrop-blur-md transition hover:bg-white hover:text-ink focus:outline-none focus:ring-4 focus:ring-white/40 sm:right-6 sm:h-12 sm:w-12"
        aria-label="Next promotion"
      >
        <ChevronRight size={22} />
      </button>

      <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-ink/20 px-3 py-2 backdrop-blur-md" role="tablist" aria-label="Choose promotion">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={index === activeIndex}
            aria-label={`Show ${slide.heading}`}
            onClick={() => goTo(index)}
            className="grid h-6 min-w-6 place-items-center rounded-full focus:outline-none focus:ring-2 focus:ring-white"
          >
            <span className={`block h-2 rounded-full transition-all duration-300 ${index === activeIndex ? 'w-7 bg-white' : 'w-2 bg-white/55 hover:bg-white/85'}`} />
          </button>
        ))}
      </div>

      <p className="sr-only" aria-live="polite">Slide {activeIndex + 1} of {slides.length}</p>
    </section>
  );
}
