export default function Input({ label, id, error, className = '', ...props }) {
  const inputId = id || props.name;
  return (
    <div className="space-y-2">
      {label && <label htmlFor={inputId} className="block text-sm font-semibold text-ink">{label}</label>}
      <input id={inputId} className={`w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-cocoa focus:ring-2 focus:ring-cocoa/10 ${error ? 'border-red-400' : 'border-ink/15'} ${className}`} aria-invalid={Boolean(error)} {...props} />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
