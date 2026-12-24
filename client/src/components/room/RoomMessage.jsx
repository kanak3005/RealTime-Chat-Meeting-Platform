//Purpose: Room ke bahar wali screens (joining, failed, disconnected) ek hi card se dikhata hai.
export default function RoomMessage({ title, text, loading = false, children }) {
  return (
    <div className="flex min-h-[60dvh] items-center justify-center">
      <div
        aria-live="polite"
        className="w-full max-w-md rounded-2xl border border-sand bg-cream p-8 text-center"
      >
        {loading && (
          <span className="mx-auto mb-4 block size-8 animate-spin rounded-full border-2 border-sand border-t-terracotta" />
        )}
        <h1 className="text-xl font-semibold text-charcoal">{title}</h1>
        {text && <p className="mt-2 text-sm text-charcoal/70">{text}</p>}
        {children && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>
        )}
      </div>
    </div>
  );
}