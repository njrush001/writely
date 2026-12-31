export type Category = "correctness" | "clarity" | "delivery";

export type Tab = "all" | Category;

export interface Issue {
  id: string;
  category: Category;
  rule: string;
  message: string;
  start: number;
  end: number;
  original: string;
  replacement: string;
}

export type Formality = "neutral" | "formal" | "informal";
export type Domain = "general" | "business" | "academic";
export type Audience = "general" | "knowledgeable" | "expert";

export interface Goals {
  formality: Formality;
  domain: Domain;
  audience: Audience;
}

export const DEFAULT_GOALS: Goals = {
  formality: "neutral",
  domain: "business",
  audience: "knowledgeable",
};

export const CATEGORY_LABELS: Record<Category, string> = {
  correctness: "Correctness",
  clarity: "Clarity",
  delivery: "Delivery",
};

export const GOAL_LABELS = {
  formality: {
    neutral: "Neutral tone",
    formal: "Formal tone",
    informal: "Informal tone",
  },
  domain: {
    general: "General writing",
    business: "Business writing",
    academic: "Academic writing",
  },
  audience: {
    general: "General audience",
    knowledgeable: "Knowledgeable audience",
    expert: "Expert audience",
  },
} as const;

export function issueKey(issue: Pick<Issue, "rule" | "original">): string {
  return `${issue.rule}|${issue.original.toLowerCase()}`;
}
