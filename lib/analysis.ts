import type { AnalyzedRow, AnalysisResult, ContentRow, Platform } from "./types";

const KNOWN_PLATFORMS: Platform[] = ["youtube", "facebook", "instagram", "tiktok"];

function normalizePlatform(value: string): Platform {
  const v = value.trim().toLowerCase();
  return (KNOWN_PLATFORMS.find((p) => v.includes(p)) ?? "otro") as Platform;
}

function toNumber(value: string | undefined): number {
  if (!value) return 0;
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

/**
 * Parses a pasted CSV/TSV block. Header row required, order-independent.
 * Expected columns (any order, Spanish or English aliases):
 * platform/plataforma, title/titulo, views/vistas, likes,
 * comments/comentarios, shares/compartidos, duration_sec/duracion
 */
export function parseContentRows(raw: string): ContentRow[] {
  const lines = raw
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);
  if (lines.length < 2) return [];

  const delimiter = lines[0].includes("\t") ? "\t" : ",";
  const header = lines[0].split(delimiter).map((h) => h.trim().toLowerCase());

  const colIndex = (aliases: string[]) =>
    header.findIndex((h) => aliases.includes(h));

  const idx = {
    platform: colIndex(["platform", "plataforma", "red"]),
    title: colIndex(["title", "titulo", "título", "video"]),
    views: colIndex(["views", "vistas", "reproducciones"]),
    likes: colIndex(["likes", "me gusta"]),
    comments: colIndex(["comments", "comentarios"]),
    shares: colIndex(["shares", "compartidos", "compartir"]),
    duration: colIndex(["duration_sec", "duracion", "duración", "duration"]),
  };

  return lines.slice(1).map((line) => {
    const cols = line.split(delimiter).map((c) => c.trim());
    return {
      platform: normalizePlatform(idx.platform >= 0 ? cols[idx.platform] : ""),
      title: idx.title >= 0 ? cols[idx.title] : "(sin título)",
      views: toNumber(idx.views >= 0 ? cols[idx.views] : undefined),
      likes: toNumber(idx.likes >= 0 ? cols[idx.likes] : undefined),
      comments: toNumber(idx.comments >= 0 ? cols[idx.comments] : undefined),
      shares: toNumber(idx.shares >= 0 ? cols[idx.shares] : undefined),
      durationSec: toNumber(idx.duration >= 0 ? cols[idx.duration] : undefined),
    };
  });
}

function durationBucket(seconds: number): string {
  if (seconds <= 0) return "sin dato";
  if (seconds < 60) return "< 1 min";
  if (seconds < 180) return "1-3 min";
  if (seconds < 600) return "3-10 min";
  return "10+ min";
}

export function analyzeRows(rows: ContentRow[]): AnalysisResult {
  const analyzed: AnalyzedRow[] = rows.map((row) => {
    const engagementRate =
      row.views > 0 ? (row.likes + row.comments + row.shares) / row.views : 0;
    return {
      ...row,
      engagementRate,
      engagementScore: Math.round(engagementRate * 10000) / 100,
    };
  });

  const sorted = [...analyzed].sort(
    (a, b) => b.engagementRate - a.engagementRate
  );
  const topN = Math.max(1, Math.ceil(sorted.length * 0.25));
  const topPerformers = sorted.slice(0, topN);
  const bottomPerformers = sorted.slice(-topN).reverse();

  const totalViews = analyzed.reduce((sum, r) => sum + r.views, 0);
  const avgViews = analyzed.length ? totalViews / analyzed.length : 0;
  const avgEngagementRate = analyzed.length
    ? analyzed.reduce((sum, r) => sum + r.engagementRate, 0) / analyzed.length
    : 0;

  const bucketStats = new Map<string, { sum: number; count: number }>();
  for (const row of analyzed) {
    const bucket = durationBucket(row.durationSec);
    const stat = bucketStats.get(bucket) ?? { sum: 0, count: 0 };
    stat.sum += row.engagementRate;
    stat.count += 1;
    bucketStats.set(bucket, stat);
  }
  let bestDurationBucket = "sin dato";
  let bestAvg = -1;
  for (const [bucket, stat] of bucketStats) {
    const avg = stat.sum / stat.count;
    if (avg > bestAvg && bucket !== "sin dato") {
      bestAvg = avg;
      bestDurationBucket = bucket;
    }
  }

  const platformStats = new Map<string, { sum: number; count: number }>();
  for (const row of analyzed) {
    const stat = platformStats.get(row.platform) ?? { sum: 0, count: 0 };
    stat.sum += row.engagementRate;
    stat.count += 1;
    platformStats.set(row.platform, stat);
  }

  const insights: string[] = [];

  if (topPerformers.length > 0) {
    insights.push(
      `Tu mejor contenido ("${topPerformers[0].title}") tiene ${topPerformers[0].engagementScore}% de engagement, muy por encima del promedio de ${(avgEngagementRate * 100).toFixed(2)}%.`
    );
  }
  if (bottomPerformers.length > 0) {
    insights.push(
      `Tu contenido de menor rendimiento ("${bottomPerformers[0].title}") tiene solo ${bottomPerformers[0].engagementScore}% de engagement — revisa el gancho inicial y el tema.`
    );
  }
  if (bestDurationBucket !== "sin dato") {
    insights.push(
      `Los videos con duración "${bestDurationBucket}" tienden a generar más engagement en tus datos.`
    );
  }
  if (platformStats.size > 1) {
    const [bestPlatform] = [...platformStats.entries()].sort(
      (a, b) => b[1].sum / b[1].count - a[1].sum / a[1].count
    )[0];
    insights.push(
      `La plataforma con mejor desempeño promedio es ${bestPlatform}.`
    );
  }

  return {
    rows: analyzed,
    topPerformers,
    bottomPerformers,
    avgEngagementRate,
    avgViews,
    totalViews,
    bestDurationBucket,
    insights,
  };
}
