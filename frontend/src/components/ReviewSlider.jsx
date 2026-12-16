import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ReviewCard from './ReviewCard.jsx';

const reviews = [
	{
		id: 'maya',
		name: 'Maya Richardson',
		rating: 5,
		description:
			'The croissants were beautifully flaky and somehow even better warm. It felt like opening a tiny bakery in my own kitchen.',
		avatar:
			'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=160&h=160&q=80',
	},
	{
		id: 'daniel',
		name: 'Daniel Carter',
		rating: 5,
		description:
			'Our celebration cake was both stunning and genuinely delicious. Every detail looked thoughtful, and the whole family came back for seconds.',
		avatar:
			'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=160&h=160&q=80',
	},
	{
		id: 'priya',
		name: 'Priya Shah',
		rating: 5,
		description:
			'From ordering to delivery, everything felt easy and personal. The seasonal pastry box made an ordinary Sunday feel special.',
		avatar:
			'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&h=160&q=80',
	},
];

export default function ReviewSlider({ interval = 6000 }) {
	const [activeIndex, setActiveIndex] = useState(0);
	const [paused, setPaused] = useState(false);

	useEffect(() => {
		if (paused) return undefined;
		const timer = window.setInterval(
			() => setActiveIndex((current) => (current + 1) % reviews.length),
			interval
		);
		return () => window.clearInterval(timer);
	}, [paused, interval]);

	const goTo = (index) => setActiveIndex((index + reviews.length) % reviews.length);

	return (
		<section
			className="bg-[#f7eee5] py-20"
			aria-roledescription="carousel"
			aria-label="Customer review demonstrations"
			onMouseEnter={() => setPaused(true)}
			onMouseLeave={() => setPaused(false)}
			onFocusCapture={() => setPaused(true)}
			onBlurCapture={() => setPaused(false)}
		>
			<div className="page-shell">
				<div className="mb-9 text-center">
					<p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">
						Kind words
					</p>
					<h2 className="mt-3 font-display text-4xl text-ink">
						Loved, one slice at a time.
					</h2>
					<p className="mt-3 text-sm text-ink/75">
						Sample customer stories for demonstration
					</p>
				</div>

				<div className="relative flex items-center gap-3 sm:gap-5">
					<button
						type="button"
						onClick={() => goTo(activeIndex - 1)}
						className="absolute left-0 z-10 grid h-11 w-11 -translate-x-1/3 place-items-center rounded-full border border-ink/10 bg-white text-ink shadow-md transition hover:bg-ink hover:text-white sm:-translate-x-1/2 lg:h-12 lg:w-12"
						aria-label="Previous customer review"
					>
						<ChevronLeft size={21} />
					</button>

					<div className="w-full px-3 sm:px-8">
						<div key={reviews[activeIndex].id} className="review-enter">
							<ReviewCard review={reviews[activeIndex]} />
						</div>
					</div>

					<button
						type="button"
						onClick={() => goTo(activeIndex + 1)}
						className="absolute right-0 z-10 grid h-11 w-11 translate-x-1/3 place-items-center rounded-full border border-ink/10 bg-white text-ink shadow-md transition hover:bg-ink hover:text-white sm:translate-x-1/2 lg:h-12 lg:w-12"
						aria-label="Next customer review"
					>
						<ChevronRight size={21} />
					</button>
				</div>

				<div
					className="mt-7 flex justify-center gap-2"
					role="tablist"
					aria-label="Choose customer review"
				>
					{reviews.map((review, index) => (
						<button
							key={review.id}
							type="button"
							role="tab"
							aria-selected={index === activeIndex}
							aria-label={`Show review by ${review.name}`}
							onClick={() => goTo(index)}
							className="grid h-6 min-w-6 place-items-center rounded-full"
						>
							<span className={`block h-2 rounded-full transition-all ${
								index === activeIndex
									? 'w-7 bg-cocoa'
									: 'w-2 bg-cocoa/25 hover:bg-cocoa/50'
							}`} />
						</button>
					))}
				</div>
			</div>
		</section>
	);
}
