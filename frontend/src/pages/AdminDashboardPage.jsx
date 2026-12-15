import { ArrowUpRight, Boxes, CircleDollarSign, ClipboardList, Users } from 'lucide-react';

const metrics = [
  { label: 'Gross sales', value: '$0.00', icon: CircleDollarSign, note: 'Connect orders to see sales' },
  { label: 'Orders', value: '0', icon: ClipboardList, note: 'Your next order is around the corner' },
  { label: 'Products', value: '0', icon: Boxes, note: 'Add your first bake to the catalog' },
  { label: 'Customers', value: '0', icon: Users, note: 'Customer insights appear here' },
];

export default function AdminDashboardPage() {
  return <div className="mx-auto max-w-6xl"><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-[.18em] text-cocoa">Tuesday at the bakery</p><h1 className="mt-2 font-display text-4xl">Your little corner.</h1><p className="mt-2 text-sm text-ink/55">A snapshot of what’s happening with your store.</p></div><button type="button" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">Add a product <ArrowUpRight size={15} className="ml-2 inline" /></button></div><div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, icon: Icon, note }) => <article key={label} className="rounded-2xl border border-ink/5 bg-white/90 p-5"><div className="flex items-center justify-between"><span className="text-sm text-ink/60">{label}</span><Icon size={18} className="text-cocoa" /></div><p className="mt-5 font-display text-3xl">{value}</p><p className="mt-2 text-xs text-ink/45">{note}</p></article>)}</div><section className="mt-6 rounded-2xl border border-ink/5 bg-white/90 p-6"><h2 className="font-display text-2xl">Getting started</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-ink/60">Your admin foundation is ready. Connect product management, orders, inventory, and customer insights to bring this dashboard to life.</p></section></div>;
}
