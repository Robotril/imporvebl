export default function Loading() {
  return (
    <main className="frame pt-28" aria-busy="true" aria-label="Loading results">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="hidden space-y-4 lg:col-span-3 lg:block">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-12" />)}</div>
        <div className="space-y-6 lg:col-span-6">
          <div className="skeleton h-12 w-2/3" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="grid grid-cols-[112px_1fr] gap-6">
              <div className="skeleton aspect-square" />
              <div className="space-y-3"><div className="skeleton h-6 w-1/2" /><div className="skeleton h-4 w-1/3" /><div className="skeleton h-4 w-full" /></div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
