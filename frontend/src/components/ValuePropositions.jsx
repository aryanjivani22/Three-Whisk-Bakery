import { BadgeCheck, Headphones, ShieldCheck, Truck } from 'lucide-react';
import ValuePropositionCard from './ValuePropositionCard.jsx';

const values = [
  { icon: Truck, title: 'Free Shipping', description: 'Complimentary local delivery on qualifying bakery orders over $35.' },
  { icon: ShieldCheck, title: 'Secure Payments', description: 'Protected checkout and trusted payment methods for every purchase.' },
  { icon: BadgeCheck, title: 'Quality Products', description: 'Small-batch bakes made with thoughtful ingredients and careful craftsmanship.' },
  { icon: Headphones, title: 'Customer Support', description: 'Friendly help from our bakery team whenever you need it.' },
];

export default function ValuePropositions() {
  return (
    <section className="bg-white py-16" aria-labelledby="value-heading">
      <div className="page-shell">
        <div className="mb-8 text-center">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">The bakery promise</p>
          <h2 id="value-heading" className="mt-3 font-display text-4xl text-ink">Good service, baked in.</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => <ValuePropositionCard key={value.title} {...value} />)}
        </div>
      </div>
    </section>
  );
}
