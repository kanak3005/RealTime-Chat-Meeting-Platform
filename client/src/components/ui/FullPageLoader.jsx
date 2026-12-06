export default function FullPageLoader({ label = "Loading…" }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-ivory"
    >
      <div className="flex flex-col items-center gap-3">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-charcoal/20 border-t-charcoal" />
        <span className="text-sm text-charcoal/70">{label}</span>
      </div>
    </div>
  );
}