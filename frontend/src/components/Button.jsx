export default function Button({ children, variant = 'primary', className = '', type = 'button', ...props }) {
  const styles = {
    primary: 'bg-ink text-white hover:bg-cocoa',
    secondary: 'border border-ink/15 bg-white text-ink hover:border-cocoa hover:text-cocoa',
    light: 'bg-white text-ink hover:bg-cream',
  };
  return (
    <button type={type} className={`inline-flex min-h-12 items-center justify-center rounded-full px-6 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${styles[variant] || styles.primary} ${className}`} {...props}>
      {children}
    </button>
  );
}
