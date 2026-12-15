import { ShoppingBag } from 'lucide-react';
import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';

export default function CartPage() {
  return (
    <div className="page-shell grid min-h-[62vh] place-items-center py-16">
      <div className="max-w-md text-center">
        <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-rose/25 text-cocoa"><ShoppingBag size={32} /></span>
        <h1 className="mt-6 font-display text-4xl">Your cart is waiting.</h1>
        <p className="mt-3 leading-7 text-ink/55">There are no treats in your bag yet. Browse the bakery case and find something lovely.</p>
        <Link to="/shop" className="mt-7 inline-block"><Button>Explore the shop</Button></Link>
      </div>
    </div>
  );
}
