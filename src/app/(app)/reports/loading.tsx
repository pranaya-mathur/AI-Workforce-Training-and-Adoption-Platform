export default function ReportsLoading() {
  return (
    <div className="min-h-full bg-gradient-to-b from-muted/30 via-background to-background">
      <div className="mx-auto max-w-[1400px] animate-pulse space-y-8 p-4 lg:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row">
          <div className="space-y-3">
            <div className="h-10 w-10 rounded-xl bg-muted" />
            <div className="h-9 w-72 rounded-lg bg-muted" />
            <div className="h-4 w-full max-w-lg rounded bg-muted" />
          </div>
          <div className="flex gap-2">
            <div className="h-10 w-36 rounded-lg bg-muted" />
            <div className="h-10 w-40 rounded-lg bg-muted" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-muted" />
          ))}
        </div>
        <div className="grid gap-6 xl:grid-cols-5">
          <div className="h-[420px] rounded-2xl bg-muted xl:col-span-3" />
          <div className="h-[420px] rounded-2xl bg-muted xl:col-span-2" />
        </div>
        <div className="h-[480px] rounded-2xl bg-muted" />
      </div>
    </div>
  );
}
