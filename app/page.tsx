"use client";

import { useState } from "react";
import DataInput from "@/components/DataInput";
import AnalysisResults from "@/components/AnalysisResults";
import IdeaGenerator from "@/components/IdeaGenerator";
import { parseContentRows, analyzeRows } from "@/lib/analysis";
import type { AnalysisResult } from "@/lib/types";

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  function handleAnalyze(raw: string) {
    const rows = parseContentRows(raw);
    if (rows.length === 0) {
      setParseError(
        "No se pudieron leer filas. Revisa que incluyas el encabezado y al menos una fila de datos."
      );
      setAnalysis(null);
      return;
    }
    setParseError(null);
    setAnalysis(analyzeRows(rows));
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-6 py-12">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold">Content Coach AI</h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Tu guionista y editor de contenido: analiza el rendimiento de tus
          videos y posts, y te ayuda a planear el siguiente con ideas y guion.
        </p>
      </header>

      <DataInput onAnalyze={handleAnalyze} />

      {parseError && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
          {parseError}
        </p>
      )}

      {analysis && (
        <>
          <AnalysisResults analysis={analysis} />
          <IdeaGenerator analysis={analysis} />
        </>
      )}
    </div>
  );
}
