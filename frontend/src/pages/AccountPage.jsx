import { LogOut, ShoppingBag, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Button from '../components/Button.jsx';

export default function AccountPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const signOut = () => {
    logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="page-shell py-16">
      <div className="max-w-2xl">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-cocoa">My account</p>
        <h1 className="mt-3 font-display text-5xl">Hello, {user?.name || 'baker'}.</h1>
        <p className="mt-3 text-ink/55">{user?.email}</p>
      </div>
      <div className="mt-9 grid gap-5 sm:grid-cols-2">
        <Link to="/cart" className="rounded-[28px] bg-white p-7 shadow-soft transition hover:-translate-y-1"><ShoppingBag className="text-cocoa" /><h2 className="mt-5 font-display text-2xl">My cart</h2><p className="mt-2 text-sm text-ink/55">Review your current bakery order.</p></Link>
        <div className="rounded-[28px] bg-white p-7 shadow-soft"><UserRound className="text-cocoa" /><h2 className="mt-5 font-display text-2xl">Account details</h2><p className="mt-2 text-sm text-ink/55">Signed in as {user?.role || 'customer'}.</p></div>
      </div>
      <Button variant="secondary" className="mt-7" onClick={signOut}><LogOut size={16} className="mr-2" />Sign out</Button>
    </div>
  );
}
