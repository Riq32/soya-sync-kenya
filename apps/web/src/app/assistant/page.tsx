"use client";

import { useState } from "react";
import { AgronomistResponse, askAgronomist } from "@/lib/api";

const SAMPLE_PROMPTS = [
  "What moisture and protein thresholds are required for KS EAS 762 Grade 1?",
  "How should I inoculate KALRO SB19 seed with Biofix before planting in Siaya?",
  "What is the mandatory KEPHIS Pre-Harvest Interval before soybean harvest?",
];

export default function AgronomistAssistantPage() {
  const [county, setCounty] = useState("Siaya");
  const [question, setQuestion] = useState(SAMPLE_PROMPTS[0]);
  const [result, setResult] = useState<AgronomistResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!question.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const response = await askAgronomist(question, county);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 px-4 py-8">
      <header className="border-b border-slate-200 pb-4">
        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
          AMAZON BEDROCK • KEBS EAS 762 &amp; KALRO RAG
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          SoyaSync Field Agronomist &amp; Compliance Assistant
        </h1>
      </header>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => setQuestion(prompt)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-left text-xs text-slate-700 hover:border-emerald-800"
          >
            {prompt}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-3">
          <label className="text-sm font-medium text-slate-700" htmlFor="county-select">
            County Context:
          </label>
          <select
            id="county-select"
            value={county}
            onChange={(e) => setCounty(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="Bungoma">Bungoma</option>
            <option value="Kakamega">Kakamega</option>
            <option value="Busia">Busia</option>
            <option value="Siaya">Siaya</option>
          </select>
        </div>

        <textarea
          rows={3}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          className="w-full rounded-xl border border-slate-300 p-3 text-sm text-slate-900 focus:border-emerald-800 focus:outline-none"
          placeholder="Ask about KEBS EAS 762 grading, KALRO cultivars, or MRL compliance..."
        />

        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
        >
          {loading ? "Querying Bedrock..." : "Ask Compliance Agronomist"}
        </button>
      </form>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
          {error}
        </div>
      )}

      {result && (
        <section className="space-y-4 rounded-2xl border border-emerald-900/15 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between border-b pb-3 text-xs text-slate-500">
            <span className="font-semibold text-emerald-900">VERIFIED PROTOCOL GUIDANCE</span>
            <span className="font-mono">{result.modelId}</span>
          </div>
          <div className="whitespace-pre-line text-sm leading-relaxed text-slate-800">
            {result.answer}
          </div>
          <div className="flex flex-wrap gap-2 border-t pt-3">
            {result.citations.map((cite) => (
              <span
                key={cite.code}
                className="rounded bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
              >
                {cite.code}: {cite.title}
              </span>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
