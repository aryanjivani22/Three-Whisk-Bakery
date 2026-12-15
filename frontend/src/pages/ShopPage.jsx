import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Loader from '../components/Loader.jsx';
import ProductCard from '../components/ProductCard.jsx';
import useProducts from '../hooks/useProducts.js';

const starterProducts = [
  { _id: 'croissant', name: 'Cloud Nine Croissant', category: 'Pastries', price: 5.5, emoji: '🥐', isFeatured: true },
  { _id: 'shortcake', name: 'Strawberry Shortcake', category: 'Cakes', price: 8, emoji: '🍰' },
  { _id: 'morning-bun', name: 'Sunday Morning Bun', category: 'Pastries', price: 4.75, emoji: '🥮' },
  { _id: 'cookie', name: 'Brown Butter Cookie', category: 'Cookies', price: 3.5, emoji: '🍪' },
];

export default function ShopPage() {
  const [searchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();
  const category = (searchParams.get('category') || '').trim();
  const params = useMemo(() => ({ limit: 12 }), []);
  const { products, loading, error } = useProducts(params);
  const items = (products.length ? products : starterProducts).filter((product) => {
    const matchesQuery = !query || `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = !category || (product.category || '').toLowerCase() === category.toLowerCase();
    return matchesQuery && matchesCategory;
  });

  const heading = query ? `Results for “${query}”` : category ? category : 'The bakery case';

  return (
    <div className="page-shell py-16">
      <div className="max-w-xl">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">Straight from our oven</p>
        <h1 className="mt-3 font-display text-5xl">{heading}</h1>
        <p className="mt-4 leading-7 text-ink/60">A little something for your everyday, or your next very special occasion.</p>
      </div>
      {loading ? <Loader label="Gathering today's bakes…" /> : (
        <>
          {error && <p className="mt-8 rounded-xl bg-rose/20 p-4 text-sm text-cocoa">Showing a few sample bakes while the shop API is unavailable.</p>}
          {items.length ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product, index) => <ProductCard key={product._id || product.id || product.name} product={product} index={index} />)}
            </div>
          ) : (
            <div className="mt-10 rounded-[28px] border border-dashed border-ink/15 bg-white p-10 text-center"><p className="font-display text-2xl">No bakes found.</p><p className="mt-2 text-sm text-ink/55">Try a different search or browse all categories.</p></div>
          )}
        </>
      )}
    </div>
  );
}
