import type { Issue } from "./types";

export interface WritingMetrics {
  score: number;
  correctness: number;
  clarity: number;
  delivery: number;
  words: number;
  characters: number;
  readingMinutes: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function getMetrics(text: string, issues: Issue[]): WritingMetrics {
  const words = countWords(text);
  const counts = { correctness: 0, clarity: 0, delivery: 0 };
  for (const issue of issues) counts[issue.category] += 1;

  const correctness = clamp(100 - counts.correctness * 7, 35, 100);
  const clarity = clamp(100 - counts.clarity * 6, 40, 100);
  const delivery = clamp(100 - counts.delivery * 5, 45, 100);
  const score =
    words === 0
      ? 100
      : Math.round(correctness * 0.45 + clarity * 0.3 + delivery * 0.25);

  return {
    score,
    correctness,
    clarity,
    delivery,
    words,
    characters: text.length,
    readingMinutes: words === 0 ? 0 : Math.max(1, Math.ceil(words / 220)),
  };
}

export function getScoreSummary(score: number, hasText: boolean): string {
  if (!hasText) return "Start writing to get feedback.";
  if (score >= 90) return "Your writing looks strong.";
  if (score >= 75) return "A few quick fixes will sharpen this.";
  if (score >= 50) return "Several edits will make this clearer.";
  return "Work through the suggestions to improve this draft.";
}
