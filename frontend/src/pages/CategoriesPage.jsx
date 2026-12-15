import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const categories = [
  { name: 'Pastries', emoji: '🥐', description: 'Flaky, buttery favorites for slow mornings.', count: '8 fresh picks' },
  { name: 'Cakes', emoji: '🍰', description: 'Celebration-worthy slices and whole cakes.', count: '6 fresh picks' },
  { name: 'Cookies', emoji: '🍪', description: 'Golden edges and soft centers, baked daily.', count: '10 fresh picks' },
  { name: 'Breads', emoji: '🥖', description: 'Naturally leavened loaves and savory bakes.', count: '5 fresh picks' },
];

export default function CategoriesPage() {
  return (
    <div className="page-shell py-16">
      <div className="max-w-xl">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">Find your favorite</p>
        <h1 className="mt-3 font-display text-5xl">Shop by category</h1>
        <p className="mt-4 leading-7 text-ink/60">Explore the bakery case by the kind of treat you are craving.</p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => (
          <Link key={category.name} to={`/shop?category=${encodeURIComponent(category.name)}`} className="group rounded-[28px] border border-ink/8 bg-white p-6 transition hover:-translate-y-1 hover:border-cocoa/20 hover:shadow-soft">
            <span className="grid aspect-square max-h-40 place-items-center rounded-3xl bg-[#f7eee5] text-7xl transition duration-300 group-hover:scale-[1.02]">{category.emoji}</span>
            <h2 className="mt-5 font-display text-2xl">{category.name}</h2>
            <p className="mt-2 min-h-12 text-sm leading-6 text-ink/55">{category.description}</p>
            <span className="mt-5 flex items-center justify-between text-xs font-bold uppercase tracking-wider text-cocoa"><span>{category.count}</span><ArrowRight size={16} /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
