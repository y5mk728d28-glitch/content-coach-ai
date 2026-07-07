"use client";

import { useState } from "react";
import { SAMPLE_CSV } from "@/lib/sample-data";

interface DataInputProps {
  onAnalyze: (raw: string) => void;
}

export default function DataInput({ onAnalyze }: DataInputProps) {
  const [raw, setRaw] = useState("");

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">1. Pega el rendimiento de tus videos/posts</h2>
        <button
          type="button"
          onClick={() => setRaw(SAMPLE_CSV)}
          className="text-sm text-blue-600 hover:underline dark:text-blue-400"
        >
          Usar datos de ejemplo
        </button>
      </div>
      <p className="text-sm text-zinc-600 dark:text-zinc-400">
        Formato CSV con encabezado. Columnas: platform, title, views, likes,
        comments, shares, duration_sec. Puedes exportarlo desde YouTube
        Studio / Meta Business Suite o llenarlo a mano.
      </p>
      <textarea
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        rows={10}
        placeholder="platform,title,views,likes,comments,shares,duration_sec"
        className="w-full rounded-lg border border-zinc-300 bg-white p-3 font-mono text-sm text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
      />
      <button
        type="button"
        disabled={!raw.trim()}
        onClick={() => onAnalyze(raw)}
        className="w-fit rounded-lg bg-blue-600 px-4 py-2 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Analizar rendimiento
      </button>
    </div>
  );
}
