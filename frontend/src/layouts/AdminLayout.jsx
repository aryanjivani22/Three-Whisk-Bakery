import { LayoutDashboard, LogOut, Store } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';
import Button from '../components/Button.jsx';

export default function AdminLayout() {
  const { user, logout } = useAuth();
  return (
    <div className="min-h-screen bg-cream md:grid md:grid-cols-[250px_1fr]">
      <aside className="flex flex-col border-b border-ink/10 bg-white p-5 md:min-h-screen md:border-b-0 md:border-r">
        <Link to="/" className="mb-8 font-display text-xl">three whisk<span className="block font-sans text-[10px] tracking-[.25em] text-cocoa">ADMIN STUDIO</span></Link>
        <div className="flex gap-2 rounded-xl bg-cream p-3 text-sm font-medium"><LayoutDashboard size={18} /> Overview</div>
        <div className="mt-auto hidden pt-8 md:block"><p className="truncate text-xs text-ink/55">Signed in as {user?.name}</p><Button variant="secondary" className="mt-3 w-full" onClick={logout}><LogOut size={16} className="mr-2" /> Sign out</Button></div>
      </aside>
      <div className="min-w-0"><header className="flex h-[72px] items-center justify-between border-b border-ink/10 bg-white px-6 md:px-10"><p className="text-sm text-ink/55">Store management</p><Link to="/" className="inline-flex items-center gap-2 text-sm"><Store size={16} /> View store</Link></header><main className="admin-grid min-h-[calc(100vh-72px)] p-6 md:p-10"><Outlet /></main></div>
    </div>
  );
}
