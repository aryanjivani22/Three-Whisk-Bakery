export default function Loader({ label = 'Loading', fullScreen = false }) {
  return (
    <div className={`flex items-center justify-center gap-3 text-sm text-cocoa ${fullScreen ? 'min-h-screen' : 'py-12'}`} role="status" aria-live="polite">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-cocoa/20 border-t-cocoa" />
      <span>{label}</span>
    </div>
  );
}
