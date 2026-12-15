import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, Search, ShoppingBag, UserRound, X } from 'lucide-react';
import useAuth from '../hooks/useAuth.js';

const navClass = ({ isActive }) =>
  `relative py-2 text-sm font-medium transition-colors after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-cocoa after:transition-transform hover:text-cocoa hover:after:scale-x-100 ${isActive ? 'text-cocoa after:scale-x-100' : 'text-ink/70'}`;

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/shop', label: 'Shop' },
  { to: '/categories', label: 'Categories' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const closeOnResize = () => {
      if (window.innerWidth >= 1024) setMenuOpen(false);
    };
    window.addEventListener('resize', closeOnResize);
    return () => window.removeEventListener('resize', closeOnResize);
  }, []);

  const submitSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    setMenuOpen(false);
    navigate(value ? `/shop?q=${encodeURIComponent(value)}` : '/shop');
  };

  return (
    <header className="sticky top-0 z-50 border-b border-ink/8 bg-cream/95 backdrop-blur-xl">
      <div className="page-shell">
        <div className="flex h-[76px] items-center gap-4 lg:h-[84px] lg:gap-7">
          <button
            type="button"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink transition hover:bg-rose/20 lg:hidden"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <Link to="/" className="flex shrink-0 items-center gap-3" aria-label="Three Whisk Bakery home" onClick={() => setMenuOpen(false)}>
            <span className="grid h-10 w-10 place-items-center rounded-full bg-rose/45 text-xl text-cocoa shadow-[inset_0_0_0_1px_rgba(118,81,62,.08)]">✳</span>
            <span className="hidden font-display text-lg font-semibold leading-[1.05] sm:block">three whisk<span className="block font-sans text-[10px] font-bold tracking-[.24em] text-cocoa">BAKERY</span></span>
          </Link>

          <form onSubmit={submitSearch} className="mx-auto hidden max-w-[420px] flex-1 md:block" role="search">
            <label className="relative block">
              <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" size={18} />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                type="search"
                placeholder="Search pastries, cakes…"
                className="h-11 w-full rounded-full border border-ink/10 bg-white py-2 pl-11 pr-4 text-sm outline-none transition placeholder:text-ink/35 focus:border-cocoa/50 focus:ring-4 focus:ring-rose/15"
                aria-label="Search products"
              />
            </label>
          </form>

          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <Link
              to={isAuthenticated ? '/account' : '/login'}
              className="grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-rose/20 hover:text-cocoa"
              aria-label={isAuthenticated ? `Account for ${user?.name || 'customer'}` : 'Sign in to your account'}
            >
              <UserRound size={20} />
            </Link>
            <Link
              to="/cart"
              className="relative grid h-11 w-11 place-items-center rounded-full text-ink transition hover:bg-rose/20 hover:text-cocoa"
              aria-label="View shopping cart"
            >
              <ShoppingBag size={20} />
            </Link>
          </div>
        </div>

        <nav className="hidden h-12 items-center justify-center gap-9 border-t border-ink/5 lg:flex" aria-label="Main navigation">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navClass}>{link.label}</NavLink>
          ))}
        </nav>

        {menuOpen && (
          <div className="border-t border-ink/5 pb-5 lg:hidden">
            <form onSubmit={submitSearch} className="py-4 md:hidden" role="search">
              <label className="relative block">
                <Search className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" size={18} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  type="search"
                  placeholder="Search pastries, cakes…"
                  className="h-12 w-full rounded-full border border-ink/10 bg-white pl-11 pr-4 text-sm outline-none focus:border-cocoa/50"
                  aria-label="Search products"
                />
              </label>
            </form>
            <nav className="grid" aria-label="Mobile navigation">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) => `border-b border-ink/5 py-3.5 text-sm font-semibold ${isActive ? 'text-cocoa' : 'text-ink/75'}`}
                >
                  {link.label}
                </NavLink>
              ))}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
