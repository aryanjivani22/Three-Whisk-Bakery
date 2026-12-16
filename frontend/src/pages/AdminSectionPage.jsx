import { ArrowRight, Package, Settings, ClipboardList, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const sectionContent = {
  Products: {
    icon: Package,
    description: 'Keep product details and your bakery catalog in one place.',
    status: 'Your product workspace is ready.',
  },
  Orders: {
    icon: ClipboardList,
    description: 'Review incoming orders and keep each bake moving smoothly.',
    status: 'New orders will appear here.',
  },
  'Staff Management': {
    icon: Users,
    description: 'Keep track of the people who help run your bakery.',
    status: 'Staff accounts are provisioned securely by an administrator.',
  },
  Settings: {
    icon: Settings,
    description: 'Your bakery workspace preferences and account details.',
    status: 'There are no settings to update yet.',
  },
};

export default function AdminSectionPage({ section }) {
  const { icon: Icon, description, status } = sectionContent[section];

  return (
    <div className="mx-auto max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-[.16em] text-cocoa">Bakery workspace</p>
      <h2 className="mt-2 font-display text-3xl sm:text-4xl">{section}</h2>
      <p className="mt-2 text-sm text-ink/55">{description}</p>
      <section className="mt-8 grid min-h-72 place-items-center rounded-2xl border border-ink/5 bg-white px-6 py-12 text-center shadow-[0_6px_25px_rgba(67,45,32,.025)]">
        <div className="max-w-md">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#f7f1ec] text-cocoa"><Icon size={23} strokeWidth={1.7} /></span>
          <h3 className="mt-5 font-display text-2xl">{status}</h3>
          <p className="mt-2 text-sm leading-6 text-ink/50">This area is part of your admin workspace. Its management tools will be available here as the store operations are connected.</p>
          <Link to="/admin" className="mt-5 inline-flex items-center gap-2 rounded-full border border-ink/10 px-4 py-2 text-xs font-semibold text-ink/65 transition hover:border-cocoa/30 hover:text-cocoa">
            Back to overview <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
}
