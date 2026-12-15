import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-ink text-white">
      <div className="page-shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_.7fr_.7fr_1fr]">
        <div>
          <Link to="/" className="inline-flex items-center gap-3" aria-label="Three Whisk Bakery home">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-rose/25 text-xl text-rose">✳</span>
            <span className="font-display text-xl">three whisk<span className="block font-sans text-[9px] font-bold tracking-[.24em] text-rose">BAKERY</span></span>
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-white/60">Thoughtful pastries and celebration cakes, baked fresh in small batches with ingredients we believe in.</p>
          <div className="mt-6 flex gap-2">
            <a href="https://www.instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-white/12 text-white/75 transition hover:border-rose/50 hover:bg-rose/10 hover:text-white"><Instagram size={17} /></a>
            <a href="https://www.facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-white/12 text-white/75 transition hover:border-rose/50 hover:bg-rose/10 hover:text-white"><Facebook size={17} /></a>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-rose">Explore</p>
          <nav className="mt-5 grid gap-3 text-sm text-white/65" aria-label="Footer shop navigation">
            <Link className="transition hover:text-white" to="/">Home</Link>
            <Link className="transition hover:text-white" to="/shop">Shop</Link>
            <Link className="transition hover:text-white" to="/categories">Categories</Link>
            <Link className="transition hover:text-white" to="/about">About Us</Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-rose">Help</p>
          <nav className="mt-5 grid gap-3 text-sm text-white/65" aria-label="Footer help navigation">
            <Link className="transition hover:text-white" to="/contact">Contact</Link>
            <Link className="transition hover:text-white" to="/login">Sign in</Link>
            <Link className="transition hover:text-white" to="/cart">Your cart</Link>
            <Link className="transition hover:text-white" to="/admin/login">Admin</Link>
          </nav>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-[.18em] text-rose">Visit us</p>
          <address className="mt-5 grid gap-3 text-sm not-italic text-white/65">
            <span className="flex gap-2"><MapPin className="mt-0.5 shrink-0" size={15} /> 18 Whisk Street, Bakery District</span>
            <a className="flex gap-2 transition hover:text-white" href="tel:+15550128888"><Phone className="shrink-0" size={15} /> (555) 012-8888</a>
            <a className="flex gap-2 transition hover:text-white" href="mailto:hello@threewhiskbakery.com"><Mail className="shrink-0" size={15} /> hello@threewhiskbakery.com</a>
          </address>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="page-shell flex flex-col gap-2 py-5 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Three Whisk Bakery. All rights reserved.</p>
          <p>Fresh bakes, made with care.</p>
        </div>
      </div>
    </footer>
  );
}
