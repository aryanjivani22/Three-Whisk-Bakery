export default function ValuePropositionCard({ icon: Icon, title, description }) {
  return (
    <article className="group flex min-h-44 items-start gap-4 rounded-[24px] border border-ink/7 bg-white p-6 transition duration-300 hover:-translate-y-1.5 hover:border-cocoa/20 hover:shadow-soft">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-rose/20 text-cocoa transition duration-300 group-hover:rotate-3 group-hover:bg-cocoa group-hover:text-white">
        <Icon size={22} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <div>
        <h3 className="font-display text-xl text-ink">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink/55">{description}</p>
      </div>
    </article>
  );
}
