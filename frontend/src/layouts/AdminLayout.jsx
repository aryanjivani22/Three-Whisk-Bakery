import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldCheck,
  Store,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import useStaffAuth from '../hooks/useStaffAuth.js';

const navigation = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Categories', to: '/admin/categories', icon: FolderKanban },
  { label: 'Products', to: '/admin/products', icon: Package },
  { label: 'Orders', to: '/admin/orders', icon: ClipboardList },
  { label: 'Staff Management', to: '/admin/staff', icon: Users },
  { label: 'Settings', to: '/admin/settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useStaffAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const visibleNavigation = navigation.filter(({ label }) => {
    if (user?.role === 'admin') return true;
    if (user?.role === 'manager') return ['Dashboard', 'Categories', 'Products'].includes(label);
    return label === 'Dashboard';
  });
  const activeSection = visibleNavigation.find(({ to, end }) => (
    end ? location.pathname === to : location.pathname.startsWith(to)
  ))?.label || 'Dashboard';
  const initials = user?.name?.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'S';

  const signOut = async () => {
    setLogoutError('');
    try {
      await logout();
      navigate('/admin/login', { replace: true });
    } catch (error) {
      setLogoutError(error.message || 'Could not end the session. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f5f2] text-ink md:flex">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-20 bg-ink/35 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[270px] flex-col border-r border-ink/10 bg-white px-5 py-6 transition-transform md:static md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between">
          <Link to="/" className="font-display text-xl leading-tight">
            three whisk
            <span className="mt-1 block font-sans text-[10px] font-bold uppercase tracking-[.24em] text-cocoa">Bakery Admin</span>
          </Link>
          <button type="button" className="rounded-lg p-2 text-ink/60 hover:bg-cream md:hidden" aria-label="Close menu" onClick={() => setSidebarOpen(false)}>
            <X size={19} />
          </button>
        </div>

        <div className="mt-10">
          <p className="px-3 text-[10px] font-bold uppercase tracking-[.18em] text-ink/40">Workspace</p>
          <nav aria-label="Admin navigation" className="mt-3 space-y-1">
            {visibleNavigation.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition ${isActive ? 'bg-[#f5ede7] text-cocoa' : 'text-ink/65 hover:bg-cream hover:text-ink'}`}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{label}</span>
                {location.pathname === to && <ChevronRight className="ml-auto" size={15} />}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto rounded-2xl bg-[#f7f5f2] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-ink/75">
            <ShieldCheck size={16} className="text-sage" />
            Staff workspace
          </div>
          <p className="mt-2 text-xs leading-5 text-ink/50">Your session is protected and only available to signed-in staff.</p>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-10 flex h-[72px] items-center justify-between border-b border-ink/10 bg-white/95 px-4 backdrop-blur sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-3">
            <button type="button" aria-label="Open navigation" aria-expanded={sidebarOpen} className="rounded-lg p-2 hover:bg-cream md:hidden" onClick={() => setSidebarOpen(true)}>
              <Menu size={20} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[.16em] text-ink/40">Bakery operations</p>
              <h1 className="truncate text-sm font-semibold text-ink sm:text-base">{activeSection}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link to="/" className="hidden items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink/65 transition hover:border-cocoa/30 hover:text-cocoa sm:inline-flex">
              <Store size={15} />
              View store
            </Link>
            <div className="relative">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={profileOpen}
                onClick={() => setProfileOpen((open) => !open)}
                className="flex items-center gap-2 rounded-full p-1.5 pr-2 transition hover:bg-cream sm:gap-3 sm:pr-3"
              >
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f1dfd4] text-xs font-bold text-cocoa">{initials}</span>
                <span className="hidden max-w-32 text-left sm:block">
                  <span className="block truncate text-xs font-semibold">{user?.name}</span>
                  <span className="block text-[10px] capitalize text-ink/45">{user?.role}</span>
                </span>
                <ChevronDown size={15} className="text-ink/50" />
              </button>
              {profileOpen && (
                <div role="menu" className="absolute right-0 top-12 z-20 w-60 rounded-2xl border border-ink/10 bg-white p-2 shadow-soft">
                  <div className="border-b border-ink/5 px-3 py-2">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-ink/50">{user?.email}</p>
                  </div>
                  {logoutError && <p role="alert" className="px-3 pt-2 text-xs text-red-700">{logoutError}</p>}
                  <button type="button" role="menuitem" onClick={signOut} className="mt-1 flex min-h-10 w-full items-center gap-2 rounded-xl px-3 text-sm font-medium text-red-700 hover:bg-red-50">
                    <LogOut size={16} />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="min-h-[calc(100vh-72px)] p-4 sm:p-7 lg:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
