import { Heart, Sparkles } from 'lucide-react';

export default function AboutPage() {
  return (
    <div>
      <section className="page-shell grid min-h-[520px] items-center gap-10 py-16 md:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">Our bakery</p>
          <h1 className="mt-4 max-w-lg font-display text-5xl leading-tight sm:text-6xl">Made slowly, shared generously.</h1>
          <p className="mt-6 max-w-lg leading-8 text-ink/65">Three Whisk began with a simple belief: everyday moments deserve something beautiful. We bake in small batches, use thoughtful ingredients, and finish every pastry by hand.</p>
        </div>
        <div className="pastry-art grid aspect-square max-h-[480px] place-items-center rounded-[40px]">
          <span className="text-9xl drop-shadow-lg">🧁</span>
        </div>
      </section>
      <section className="bg-[#f7eee5] py-16">
        <div className="page-shell grid gap-5 md:grid-cols-2">
          <article className="rounded-[28px] bg-white p-8"><Heart className="text-cocoa" /><h2 className="mt-5 font-display text-3xl">Ingredients with intention</h2><p className="mt-3 leading-7 text-ink/60">Cultured butter, local grains, seasonal fruit, and real vanilla. We choose ingredients for flavor and quality, not shortcuts.</p></article>
          <article className="rounded-[28px] bg-white p-8"><Sparkles className="text-cocoa" /><h2 className="mt-5 font-display text-3xl">A little neighborhood magic</h2><p className="mt-3 leading-7 text-ink/60">We welcome regulars by name and celebrate every birthday, quiet Sunday, and spontaneous reason to share something sweet.</p></article>
        </div>
      </section>
    </div>
  );
}
