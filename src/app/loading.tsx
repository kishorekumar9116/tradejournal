export default function Loading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-9 w-56 bg-secondary/60 rounded-lg" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-32 bg-card border border-border rounded-2xl p-6" />
        ))}
      </div>
      <div className="h-80 bg-card border border-border rounded-2xl" />
    </div>
  );
}
