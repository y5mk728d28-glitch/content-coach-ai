export type Platform = "youtube" | "facebook" | "instagram" | "tiktok" | "otro";

export interface ContentRow {
  platform: Platform;
  title: string;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  durationSec: number;
}

export interface AnalyzedRow extends ContentRow {
  engagementRate: number;
  engagementScore: number;
}

export interface AnalysisResult {
  rows: AnalyzedRow[];
  topPerformers: AnalyzedRow[];
  bottomPerformers: AnalyzedRow[];
  avgEngagementRate: number;
  avgViews: number;
  totalViews: number;
  bestDurationBucket: string;
  insights: string[];
}

export interface GeneratedIdea {
  title: string;
  hook: string;
  reasoning: string;
  scriptQuestions: string[];
  scriptOutline: string[];
}
