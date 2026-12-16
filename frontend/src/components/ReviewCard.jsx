import { Quote, Star } from 'lucide-react';

export default function ReviewCard({ review }) {
  return (
    <article className="relative mx-auto w-full max-w-3xl rounded-[32px] border border-ink/7 bg-white px-6 py-8 text-center shadow-[0_16px_50px_rgba(67,45,32,.07)] sm:px-12 sm:py-10">
      <Quote className="absolute left-6 top-6 text-rose/70" size={32} aria-hidden="true" />
      <img
        src={review.avatar}
        alt=""
        width="64"
        height="64"
        loading="lazy"
        decoding="async"
        className="mx-auto h-16 w-16 rounded-full object-cover ring-4 ring-rose/20"
      />
      <div className="mt-4 flex justify-center gap-1 text-[#c28a48]" role="img" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: 5 }).map((_, index) => (
          <Star key={index} size={16} fill={index < review.rating ? 'currentColor' : 'none'} strokeWidth={1.5} aria-hidden="true" />
        ))}
      </div>
      <blockquote className="mt-5 font-display text-2xl leading-relaxed text-ink sm:text-3xl">
        “{review.description}”
      </blockquote>
      <p className="mt-5 text-sm font-bold text-cocoa">{review.name}</p>
      <p className="mt-1 text-xs uppercase tracking-[.16em] text-ink/70">Demonstration review</p>
    </article>
  );
}
