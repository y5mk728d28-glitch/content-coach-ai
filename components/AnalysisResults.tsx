import type { AnalysisResult } from "@/lib/types";

interface AnalysisResultsProps {
  analysis: AnalysisResult;
}

export default function AnalysisResults({ analysis }: AnalysisResultsProps) {
  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">2. Que esta funcionando y que no</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="Vistas totales" value={analysis.totalViews.toLocaleString()} />
        <Stat
          label="Engagement promedio"
          value={`${(analysis.avgEngagementRate * 100).toFixed(2)}%`}
        />
        <Stat label="Mejor duracion" value={analysis.bestDurationBucket} />
      </div>

      {analysis.insights.length > 0 && (
        <ul className="flex flex-col gap-2 rounded-lg bg-blue-50 p-4 text-sm text-blue-900 dark:bg-blue-950 dark:text-blue-100">
          {analysis.insights.map((insight, i) => (
            <li key={i}>• {insight}</li>
          ))}
        </ul>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <RankedList title="Lo que funciona" rows={analysis.topPerformers} tone="good" />
        <RankedList title="Lo que no funciona" rows={analysis.bottomPerformers} tone="bad" />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}

function RankedList({
  title,
  rows,
  tone,
}: {
  title: string;
  rows: AnalysisResult["topPerformers"];
  tone: "good" | "bad";
}) {
  return (
    <div className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
      <h3
        className={`mb-2 text-sm font-semibold ${
          tone === "good" ? "text-green-600" : "text-red-600"
        }`}
      >
        {title}
      </h3>
      <ol className="flex flex-col gap-2 text-sm">
        {rows.map((row, i) => (
          <li key={i} className="flex flex-col">
            <span className="font-medium">{row.title}</span>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              {row.platform} · {row.views.toLocaleString()} vistas · {row.engagementScore}% engagement
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
