import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';
import ProductCard from '../components/ProductCard.jsx';
import HeroCarousel from '../components/HeroCarousel.jsx';
import ValuePropositions from '../components/ValuePropositions.jsx';
import ReviewSlider from '../components/ReviewSlider.jsx';

const heroSlides = [
  {
    id: 'morning-bakes',
    eyebrow: 'Baked fresh every morning',
    heading: 'A little whisk of wonder.',
    subtitle: 'Thoughtful pastries, made slowly and shared generously. Find your new favorite in the case.',
    ctaText: "Shop today's bakes",
    ctaLink: '/shop',
    image: '/images/hero-bread-1440.webp',
    imageSrcSet: '/images/hero-bread-640.webp 640w, /images/hero-bread-1440.webp 1440w',
    mobileImageSrcSet: '/images/hero-bread-320.webp 320w, /images/hero-bread-640.webp 640w, /images/hero-bread-960.webp 960w',
    overlay: 'bg-[linear-gradient(90deg,rgba(41,34,30,.78)_0%,rgba(41,34,30,.42)_48%,rgba(41,34,30,.08)_100%)]',
  },
  {
    id: 'celebration-cakes',
    eyebrow: 'Made for your sweetest moments',
    heading: 'Make the celebration delicious.',
    subtitle: 'Elegant celebration cakes and handcrafted details, designed for birthdays, weddings, and everything worth gathering for.',
    ctaText: 'Explore celebration cakes',
    ctaLink: '/shop?category=Cakes',
    image: '/images/hero-cake-1440.webp',
    imageSrcSet: '/images/hero-cake-640.webp 640w, /images/hero-cake-1440.webp 1440w',
    mobileImageSrcSet: '/images/hero-cake-320.webp 320w, /images/hero-cake-640.webp 640w, /images/hero-cake-960.webp 960w',
    overlay: 'bg-[linear-gradient(90deg,rgba(70,43,32,.76)_0%,rgba(70,43,32,.38)_52%,rgba(70,43,32,.05)_100%)]',
  },
  {
    id: 'seasonal-pastries',
    eyebrow: 'This week in the bakery',
    heading: 'Meet your new morning ritual.',
    subtitle: 'Flaky, buttery, and baked in small batches. Discover the seasonal pastries waiting in our bakery case.',
    ctaText: 'Browse pastries',
    ctaLink: '/shop?category=Pastries',
    image: '/images/seasonal-pastries.svg',
    overlay: 'bg-[linear-gradient(90deg,rgba(55,39,31,.82)_0%,rgba(55,39,31,.42)_50%,rgba(55,39,31,.08)_100%)]',
  },
];

const favorites = [
  { name: 'Cloud Nine Croissant', category: 'Cultured butter · flaky layers', price: 5.5, emoji: '🥐', isFeatured: true },
  { name: 'Strawberry Shortcake', category: 'Vanilla cream · local berries', price: 8, emoji: '🍰' },
  { name: 'Sunday Morning Bun', category: 'Cinnamon · orange sugar', price: 4.75, emoji: '🥮' },
];

export default function HomePage() {
  return (
    <>
      <HeroCarousel slides={heroSlides} />
      <section className="bg-[#f7eee5] py-20"><div className="page-shell"><div className="mb-10 flex items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">A few house favorites</p><h2 className="mt-3 font-display text-4xl">The good stuff.</h2></div><Link to="/shop" className="hidden items-center gap-2 text-sm font-semibold sm:flex">See everything <ArrowRight size={16} /></Link></div><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{favorites.map((product, index) => <ProductCard key={product.name} product={product} index={index} />)}</div><Link to="/shop" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold sm:hidden">See everything <ArrowRight size={16} /></Link></div></section>
      <section id="story" className="page-shell grid gap-10 py-24 md:grid-cols-2 md:items-center"><div className="pastry-art grid aspect-square max-h-[440px] place-items-center rounded-[32px]"><span className="text-8xl">🧁</span></div><div><p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">A neighborhood kind of bakery</p><h2 className="mt-4 font-display text-4xl leading-tight">Good things take time.<br />So we take our time.</h2><p className="mt-5 max-w-lg leading-7 text-ink/65">We believe the best days begin with warm pastry and a reason to slow down. Every batch is mixed, folded, and finished by hand with ingredients we feel good about.</p><Link to="/shop" className="mt-7 inline-block"><Button variant="secondary">Meet your next treat</Button></Link></div></section>
      <ValuePropositions />
      <ReviewSlider />
    </>
  );
}
