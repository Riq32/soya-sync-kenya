import Link from "next/link";
import { fetchVerifiedLots } from "@/lib/api";

export default async function MarketplacePage() {
  const lots = await fetchVerifiedLots();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-slate-900">
        Verified Food-Grade Soybean Lots (KS EAS 762)
      </h1>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        {lots.map((lot) => (
          <div
            key={lot.batchId}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs font-semibold text-emerald-800">
                {lot.batchId}
              </span>
              <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-900">
                Grade Score: {lot.foodGradeScore}/100
              </span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-slate-900">
              {lot.poolName}
            </h2>
            <p className="text-sm text-slate-600">
              {lot.cultivar} • {lot.countyOrigin}
            </p>
            <div className="mt-4 flex items-center justify-between border-t pt-4 text-sm">
              <span>
                <strong>{lot.totalVolumeKg.toLocaleString()} kg</strong> ({lot.proteinPct}% protein)
              </span>
              <Link
                href={`/batch/${lot.batchId}`}
                className="font-semibold text-emerald-800 hover:underline"
              >
                Inspect QR Passport →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
