export default function DashboardLoading() {
  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
      <div className="h-8 w-48 rounded-xl bg-white/[0.05]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-32 rounded-2xl glass border border-white/[0.06]" />
        ))}
      </div>
      <div className="h-72 rounded-2xl glass border border-white/[0.06]" />
    </div>
  );
}
