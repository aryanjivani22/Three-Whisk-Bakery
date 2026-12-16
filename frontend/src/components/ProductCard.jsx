import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ProductCard({ product, index = 0 }) {
  const art = ['bg-[#f2d5c3]', 'bg-[#e4e6d9]', 'bg-[#f4e3b8]', 'bg-[#ead8dd]'][index % 4];
  const imageUrl = product.images?.[0]?.url || product.image?.url;
  const price = product.discountPrice ?? product.price;
  return (
    <article className="group overflow-hidden rounded-[26px] bg-white shadow-[0_8px_30px_rgba(67,45,32,.045)] transition hover:-translate-y-1 hover:shadow-soft">
      <div className={`relative grid aspect-[1.13] place-items-center ${art}`}>
        {imageUrl
          ? <img
            src={imageUrl}
            alt={product.name}
            width="640"
            height="566"
            loading="lazy"
            decoding="async"
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
          : <span className="text-7xl drop-shadow-sm transition duration-300 group-hover:scale-110" aria-hidden="true">{product.emoji || '🥐'}</span>}
        {product.isFeatured && <span className="absolute left-4 top-4 rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">Bestseller</span>}
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3"><div><h3 className="font-display text-xl">{product.name}</h3><p className="mt-1 text-sm text-ink/75">{product.category || 'Fresh from the oven'}</p></div><span className="whitespace-nowrap text-sm font-semibold">{product.discountPrice != null && <span className="mr-1 text-xs text-ink/50 line-through">${Number(product.price || 0).toFixed(2)}</span>}${Number(price || 0).toFixed(2)}</span></div>
        <Link to="/shop" className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cocoa">Discover <ArrowUpRight size={14} /></Link>
      </div>
    </article>
  );
}
