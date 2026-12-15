import { Link } from 'react-router-dom';
import Button from '../components/Button.jsx';

export default function NotFoundPage() {
  return <div className="page-shell grid min-h-[65vh] place-items-center py-16 text-center"><div><span className="text-6xl">🥐</span><p className="mt-5 text-xs font-bold uppercase tracking-[.2em] text-cocoa">404 · Crumbs!</p><h1 className="mt-3 font-display text-5xl">This page wandered off.</h1><p className="mx-auto mt-4 max-w-md text-ink/60">We couldn't find what you're looking for. Let's get you back to the good stuff.</p><Link to="/" className="mt-7 inline-block"><Button>Back to the bakery</Button></Link></div></div>;
}
