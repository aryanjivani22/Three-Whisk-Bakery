import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  PackagePlus,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import useStaffAuth from '../hooks/useStaffAuth.js';

const metrics = [
  { label: 'Gross sales', value: '$0.00', icon: CircleDollarSign, note: 'Sales to date' },
  { label: 'Orders', value: '0', icon: ClipboardList, note: 'No orders to review', href: '/admin/orders' },
  { label: 'Products', value: '0', icon: Boxes, note: 'Build your catalog', href: '/admin/products' },
  { label: 'Team members', value: '—', icon: Users, note: 'Manage staff access', href: '/admin/staff' },
];

export default function AdminDashboardPage() {
  const { user } = useStaffAuth();
  const today = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date());

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">{today} · Bakery overview</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl">Good to have you, {user?.name?.split(' ')[0] || 'team'}.</h2>
          <p className="mt-2 text-sm text-ink/55">Here’s a little snapshot of your bakery today.</p>
        </div>
        <Link to="/admin/products" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-ink px-5 text-sm font-semibold text-white transition hover:bg-cocoa">
          <PackagePlus size={16} />
          Add a product
          <ArrowUpRight size={15} />
        </Link>
      </div>

      <section aria-label="Store metrics" className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({ label, value, icon: Icon, note, href }) => {
          const content = (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink/60">{label}</span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#f7f1ec] text-cocoa"><Icon size={18} /></span>
              </div>
              <p className="mt-5 font-display text-3xl">{value}</p>
              <p className="mt-1 text-xs text-ink/45">{note}</p>
            </>
          );
          const classes = 'block rounded-2xl border border-ink/5 bg-white p-5 shadow-[0_6px_25px_rgba(67,45,32,.025)] transition hover:border-cocoa/20';
          return href
            ? <Link key={label} to={href} className={classes}>{content}</Link>
            : <article key={label} className={classes}>{content}</article>;
        })}
      </section>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl border border-ink/5 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl">Store activity</h3>
              <p className="mt-1 text-xs text-ink/45">A quick look at what needs your attention.</p>
            </div>
            <span className="rounded-full bg-cream px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-ink/50">Today</span>
          </div>
          <div className="mt-6 grid min-h-48 place-items-center rounded-xl border border-dashed border-ink/10 bg-[#fdfcfb] px-5 text-center">
            <div>
              <span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#f7f1ec] text-cocoa"><ClipboardList size={20} /></span>
              <p className="mt-3 text-sm font-semibold">Your day is off to a quiet start</p>
              <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-ink/45">New orders and store activity will show up here when they arrive.</p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-ink/5 bg-white p-5 sm:p-6">
          <div>
            <h3 className="font-display text-xl">Quick actions</h3>
            <p className="mt-1 text-xs text-ink/45">Jump into the parts of your store you use most.</p>
          </div>
          <div className="mt-5 space-y-2">
            <Link to="/admin/products" className="group flex items-center justify-between rounded-xl border border-ink/5 p-3.5 transition hover:border-cocoa/20 hover:bg-cream/60">
              <span className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f7f1ec] text-cocoa"><PackagePlus size={17} /></span><span><span className="block text-sm font-semibold">Update your catalog</span><span className="mt-0.5 block text-xs text-ink/45">Add or edit bakery products</span></span></span>
              <ArrowRight size={16} className="text-ink/35 transition group-hover:translate-x-1 group-hover:text-cocoa" />
            </Link>
            <Link to="/admin/orders" className="group flex items-center justify-between rounded-xl border border-ink/5 p-3.5 transition hover:border-cocoa/20 hover:bg-cream/60">
              <span className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f7f1ec] text-cocoa"><ClipboardList size={17} /></span><span><span className="block text-sm font-semibold">Review orders</span><span className="mt-0.5 block text-xs text-ink/45">Keep each bake on schedule</span></span></span>
              <ArrowRight size={16} className="text-ink/35 transition group-hover:translate-x-1 group-hover:text-cocoa" />
            </Link>
            <Link to="/admin/staff" className="group flex items-center justify-between rounded-xl border border-ink/5 p-3.5 transition hover:border-cocoa/20 hover:bg-cream/60">
              <span className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-[#f7f1ec] text-cocoa"><Users size={17} /></span><span><span className="block text-sm font-semibold">Manage your team</span><span className="mt-0.5 block text-xs text-ink/45">Staff access and roles</span></span></span>
              <ArrowRight size={16} className="text-ink/35 transition group-hover:translate-x-1 group-hover:text-cocoa" />
            </Link>
          </div>
        </section>
      </div>
      <p className="mt-5 flex items-center gap-1 text-[11px] text-ink/40"><ArrowDownRight size={13} /> Summary numbers will update as store operations are connected.</p>
    </div>
  );
}
