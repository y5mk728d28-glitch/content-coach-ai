"use client";

import { useState } from "react";
import type { AnalysisResult, GeneratedIdea } from "@/lib/types";

interface IdeaGeneratorProps {
  analysis: AnalysisResult;
}

export default function IdeaGenerator({ analysis }: IdeaGeneratorProps) {
  const [context, setContext] = useState("");
  const [ideas, setIdeas] = useState<GeneratedIdea[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setLoading(true);
    setError(null);
    setIdeas(null);
    try {
      const res = await fetch("/api/generate-ideas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analysis, context }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "Error al generar ideas.");
      }
      setIdeas(data.ideas);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error desconocido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">3. Ideas y guion para tu proximo video</h2>
      <textarea
        value={context}
        onChange={(e) => setContext(e.target.value)}
        rows={3}
        placeholder="Contexto opcional: nicho, audiencia, algo que quieras contar, producto que quieras promocionar..."
        className="w-full rounded-lg border border-zinc-300 bg-white p-3 text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      <button
        type="button"
        onClick={generate}
        disabled={loading}
        className="w-fit rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {loading ? "Generando..." : "Generar ideas con IA"}
      </button>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">
          {error}
        </p>
      )}

      {ideas && (
        <div className="flex flex-col gap-4">
          {ideas.map((idea, i) => (
            <div
              key={i}
              className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
            >
              <h3 className="text-base font-semibold">{idea.title}</h3>
              <p className="mt-1 text-sm italic text-zinc-600 dark:text-zinc-400">
                Gancho (0-3s): &quot;{idea.hook}&quot;
              </p>
              <p className="mt-2 text-sm text-zinc-700 dark:text-zinc-300">
                {idea.reasoning}
              </p>

              <div className="mt-3">
                <h4 className="text-sm font-semibold">Preguntas clave del guion</h4>
                <ul className="mt-1 list-disc pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                  {idea.scriptQuestions.map((q, j) => (
                    <li key={j}>{q}</li>
                  ))}
                </ul>
              </div>

              <div className="mt-3">
                <h4 className="text-sm font-semibold">Estructura del guion</h4>
                <ol className="mt-1 list-decimal pl-5 text-sm text-zinc-700 dark:text-zinc-300">
                  {idea.scriptOutline.map((point, j) => (
                    <li key={j}>{point}</li>
                  ))}
                </ol>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
