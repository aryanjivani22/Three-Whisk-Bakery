import { ArrowRight, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ProductCard from '../components/ProductCard.jsx';

const favorites = [
  { name: 'Cloud Nine Croissant', category: 'Cultured butter · flaky layers', price: 5.5, emoji: '🥐', isFeatured: true },
  { name: 'Strawberry Shortcake', category: 'Vanilla cream · local berries', price: 8, emoji: '🍰' },
  { name: 'Sunday Morning Bun', category: 'Cinnamon · orange sugar', price: 4.75, emoji: '🥮' },
];

export default function HomePage() {
  return (
    <>
      <section className="page-shell grid min-h-[620px] items-center gap-8 py-12 md:grid-cols-[1.02fr_.98fr] md:py-16">
        <div className="relative z-10 py-8 md:py-0"><p className="mb-6 inline-flex items-center gap-2 rounded-full bg-rose/20 px-4 py-2 text-xs font-bold uppercase tracking-[.16em] text-cocoa"><Sparkles size={14} /> Your neighborhood bakehouse</p><h1 className="max-w-[620px] font-display text-5xl leading-[1.08] tracking-tight sm:text-6xl lg:text-[72px]">A little <em className="font-medium text-cocoa">whisk</em> of wonder.</h1><p className="mt-6 max-w-md text-base leading-7 text-ink/65">Thoughtful pastries, made slowly and shared generously. Find your new favorite in the case.</p><div className="mt-8 flex flex-wrap gap-3"><Link to="/shop"><Button>Shop today's bakes <ArrowRight size={16} className="ml-2" /></Button></Link><a href="#story"><Button variant="secondary">Our little story</Button></a></div><p className="mt-10 flex items-center gap-2 text-xs text-ink/50"><Heart size={14} className="text-cocoa" /> Made fresh every morning, just for you.</p></div>
        <div className="hero-art relative mx-auto grid aspect-[.93] w-full max-w-[500px] place-items-center overflow-hidden rounded-[42%_42%_30px_30px] shadow-soft"><div className="absolute inset-5 rounded-[42%_42%_22px_22px] border border-white/35" /><div className="relative grid h-64 w-64 place-items-center rounded-full bg-[#fff4e6]/70 shadow-[0_25px_70px_rgba(95,55,34,.2)] sm:h-80 sm:w-80"><span className="text-[140px] drop-shadow-xl sm:text-[180px]" aria-label="Fresh pastry">🥐</span></div><div className="absolute bottom-8 left-5 rotate-[-5deg] rounded-2xl bg-white/80 px-5 py-3 shadow-lg backdrop-blur"><p className="font-display text-lg">Baked with a little magic</p><p className="text-xs text-ink/55">Small batch · always fresh</p></div><span className="absolute right-8 top-10 text-4xl text-white/80">✳</span></div>
      </section>
      <section className="bg-[#f7eee5] py-20"><div className="page-shell"><div className="mb-10 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">A few house favorites</p><h2 className="mt-3 font-display text-4xl">The good stuff.</h2></div><Link to="/shop" className="hidden items-center gap-2 text-sm font-semibold sm:flex">See everything <ArrowRight size={16} /></Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{favorites.map((product, index) => <ProductCard key={product.name} product={product} index={index} />)}</div><Link to="/shop" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold sm:hidden">See everything <ArrowRight size={16} /></Link></div></section>
      <section id="story" className="page-shell grid gap-10 py-24 md:grid-cols-2 md:items-center"><div className="pastry-art grid aspect-square max-h-[440px] place-items-center rounded-[32px]"><span className="text-8xl">🧁</span></div><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">A neighborhood kind of bakery</p><h2 className="mt-4 font-display text-4xl leading-tight">Good things take time.<br />So we take our time.</h2><p className="mt-5 max-w-lg leading-7 text-ink/65">We believe the best days begin with warm pastry and a reason to slow down. Every batch is mixed, folded, and finished by hand with ingredients we feel good about.</p><Link to="/shop" className="mt-7 inline-block"><Button variant="secondary">Meet your next treat</Button></Link></div></section>
    </>
  );
}
