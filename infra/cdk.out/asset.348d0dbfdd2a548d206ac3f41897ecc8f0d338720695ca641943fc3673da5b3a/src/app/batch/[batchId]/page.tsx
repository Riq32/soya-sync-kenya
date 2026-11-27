import { fetchBatchPassport } from "@/lib/api";

interface CustodyTimelineEvent {
  stage: string;
  location: string;
  verifiedBy: string;
  date: string;
  eventHash?: string;
}

export default async function BatchPassportPage({
  params,
}: {
  params: Promise<{ batchId: string }>;
}) {
  const { batchId } = await params;
  const passport = await fetchBatchPassport(batchId);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              KS EAS 762 GRADE 1 • SCORE {passport.foodGradeScore}/100
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900">
              {passport.poolName}
            </h1>
            <p className="text-sm text-slate-600">
              Batch ID: <strong>{passport.batchId}</strong> • {passport.countyOrigin}
            </p>
          </div>
          <div className="text-right text-sm">
            <p className="font-semibold text-slate-900">
              {passport.totalVolumeKg.toLocaleString()} kg
            </p>
            <p className="text-slate-600">
              Protein {passport.proteinPct}% • Moisture {passport.moisturePct}%
            </p>
          </div>
        </div>

        <div className="mt-4 break-all rounded-lg bg-slate-50 p-3 font-mono text-xs text-slate-700">
          Contract SHA-256: {passport.contractHash}
        </div>

        <h2 className="mt-6 text-lg font-semibold text-slate-900">
          Chain of Custody &amp; MRL Audit Trail
        </h2>
        <ol className="mt-4 space-y-4 border-l-2 border-emerald-700 pl-4">
          {passport.timeline.map((event: CustodyTimelineEvent, idx: number) => (
            <li key={idx} className="relative">
              <p className="text-xs font-medium text-emerald-800">{event.date}</p>
              <p className="font-semibold text-slate-900">{event.stage}</p>
              <p className="text-sm text-slate-600">
                {event.location} — {event.verifiedBy}
              </p>
              {event.eventHash && (
                <p className="mt-1 font-mono text-[11px] text-slate-400">
                  Hash: {event.eventHash.slice(0, 24)}...
                </p>
              )}
            </li>
          ))}
        </ol>
      </div>
    </main>
  );
}
