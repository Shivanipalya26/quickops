interface SummaryCardsProps {
  total: number;
  assigned: number;
  unassigned: number;
}

function StatCard({ title, value }: { title: string; value: number }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
    </article>
  );
}

export default function SummaryCards({
  total,
  assigned,
  unassigned,
}: SummaryCardsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-3">
      <StatCard title="Total requests" value={total} />
      <StatCard title="Assigned" value={assigned} />
      <StatCard title="Unassigned" value={unassigned} />
    </section>
  );
}
