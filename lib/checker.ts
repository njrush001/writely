import {
  ACADEMIC,
  APOSTROPHES,
  BUSINESS,
  CLARITY,
  FORMAL_CONTRACTIONS,
  INFORMAL,
  INTENSIFIERS,
  JARGON,
  SPELLING,
} from "./phrases";
import {
  GRAMMAR_RULES,
  PUNCTUATION_RULES,
  addConfusedWordChecks,
  addDoublePunctuationCheck,
  addLongSentenceCheck,
  addMissingSpaceAfterPunctuationCheck,
  addMissingSpaceBeforePunctuationCheck,
  addRepeatedWordChecks,
  addPassiveVoiceCheck,
  addCommaSpliceCheck,
  addWordyPhraseCheck,
  addHedgingCheck,
  addRedundantPairCheck,
  addSecondPersonCheck,
  type RegexRule,
} from "./rules";
import type { Category, Goals, Issue } from "./types";

type Candidate = Omit<Issue, "id">;
type TextRange = [number, number];

const CATEGORY_ORDER: Record<Category, number> = {
  correctness: 0,
  clarity: 1,
  delivery: 2,
};

const PROTECTED_PATTERNS = [
  /https?:\/\/[^\s<>()]+/gi,
  /\bwww\.[^\s]+/gi,
  /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g,
  /\b(?:e\.g|i\.e|etc|vs|Mr|Mrs|Ms|Dr|Prof|St|Jr|Sr|No|Fig|Inc|Ltd|a\.m|p\.m)\./gi,
  /\b(?:[A-Za-z]\.){2,}/g,
  /\b\d+(?:[.,:])\d+\b/g,
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phraseRegex(phrase: string): RegExp {
  const parts = phrase
    .trim()
    .split(/\s+/)
    .map((part) => escapeRegExp(part).replace(/'/g, "['’]"));
  return new RegExp(`\\b${parts.join("\\s+")}\\b`, "gi");
}

function applyCase(original: string, replacement: string): string {
  if (!replacement) return replacement;
  const first = original[0];
  if (!first) return replacement;
  const startsUpper =
    first !== first.toLowerCase() && first === first.toUpperCase();
  if (!startsUpper) return replacement;
  const upper = replacement[0].toUpperCase() + replacement.slice(1);
  return original.length > 2 && original === original.toUpperCase()
    ? upper.toUpperCase()
    : upper;
}

function getProtectedRanges(text: string): TextRange[] {
  const ranges: TextRange[] = [];
  for (const pattern of PROTECTED_PATTERNS) {
    for (const match of text.matchAll(pattern)) {
      ranges.push([match.index, match.index + match[0].length]);
    }
  }
  return ranges;
}

function overlapsRange(start: number, end: number, ranges: TextRange[]): boolean {
  return ranges.some(([from, to]) => start < to && end > from);
}

function addMap(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
  map: Record<string, string>,
  category: Category,
  rule: string,
  message: (original: string, replacement: string) => string,
): void {
  for (const [phrase, plainReplacement] of Object.entries(map)) {
    for (const match of text.matchAll(phraseRegex(phrase))) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(start, end, ranges)) continue;
      const original = match[0];
      const replacement = applyCase(original, plainReplacement);
      if (replacement === original) continue;
      candidates.push({
        start,
        end,
        category,
        rule,
        message: message(original, replacement),
        original,
        replacement,
      });
    }
  }
}

function addRegexRule(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
  config: RegexRule,
): void {
  const regex = new RegExp(
    config.regex.source,
    config.regex.flags.includes("g")
      ? config.regex.flags
      : `${config.regex.flags}g`,
  );
  for (const match of text.matchAll(regex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    if (config.when && !config.when(match, text)) continue;
    const original = match[0];
    const replacement = applyCase(original, config.replacement(match, text));
    if (!replacement || replacement === original) continue;
    candidates.push({
      start,
      end,
      category: config.category,
      rule: config.rule,
      message: config.message(match, replacement),
      original,
      replacement,
    });
  }
}

function addSentenceCapitalization(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const sentenceStart = /(^[\\s]*|[.!?][“”"]?\\s+)([a-z])(?=[a-z])/g;
  for (const match of text.matchAll(sentenceStart)) {
    const start = match.index + match[1].length;
    const inProtectedContext = ranges.some(
      ([from, to]) => from < start + 1 && to > Math.max(0, start - 3),
    );
    if (inProtectedContext) continue;
    const original = match[2];
    candidates.push({
      start,
      end: start + 1,
      category: "correctness",
      rule: "Capitalization",
      message: "Start each sentence with a capital letter.",
      original,
      replacement: original.toUpperCase(),
    });
  }
}

function slug(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export function checkText(
  text: string,
  goals: Goals,
  dictionary: string[] = [],
): Issue[] {
  if (!text.trim()) return [];

  const ranges = getProtectedRanges(text);
  const candidates: Candidate[] = [];

  const ignored = new Set(dictionary.map((word) => word.toLowerCase()));
  const spelling = Object.fromEntries(
    Object.entries(SPELLING).filter(([word]) => !ignored.has(word.toLowerCase())),
  );

  addMap(
    candidates,
    text,
    ranges,
    spelling,
    "correctness",
    "Spelling",
    (original, replacement) =>
      `“${original}” is misspelled. Use “${replacement}” instead.`,
  );

  addMap(
    candidates,
    text,
    ranges,
    APOSTROPHES,
    "correctness",
    "Apostrophe",
    (_original, replacement) => `Add the missing apostrophe: “${replacement}.”`,
  );

  for (const rule of GRAMMAR_RULES) {
    addRegexRule(candidates, text, ranges, rule);
  }

  addRepeatedWordChecks(candidates, text, ranges);
  addConfusedWordChecks(candidates, text, ranges, goals);
  addLongSentenceCheck(candidates, text, ranges);
  addDoublePunctuationCheck(candidates, text, ranges);
  addMissingSpaceAfterPunctuationCheck(candidates, text, ranges);
  addMissingSpaceBeforePunctuationCheck(candidates, text, ranges);
  addPassiveVoiceCheck(candidates, text, ranges);
  addCommaSpliceCheck(candidates, text, ranges);
  addWordyPhraseCheck(candidates, text, ranges);
  addHedgingCheck(candidates, text, ranges, goals);
  addRedundantPairCheck(candidates, text, ranges);
  addSecondPersonCheck(candidates, text, ranges, goals);

  for (const rule of PUNCTUATION_RULES) {
    addRegexRule(candidates, text, ranges, rule);
  }

  addSentenceCapitalization(candidates, text, ranges);

  addMap(
    candidates,
    text,
    ranges,
    CLARITY,
    "clarity",
    "Conciseness",
    (original, replacement) =>
      `“${original}” can be said more directly. Try “${replacement}.”`,
  );

  if (goals.domain === "business") {
    addMap(
      candidates,
      text,
      ranges,
      BUSINESS,
      "clarity",
      "Business clarity",
      (original, replacement) =>
        `Try the more direct wording “${replacement}” instead of “${original}.”`,
    );
  }

  if (goals.domain === "academic") {
    addMap(
      candidates,
      text,
      ranges,
      ACADEMIC,
      "clarity",
      "Academic style",
      (original, replacement) =>
        `For academic writing, “${replacement}” is a more precise choice than “${original}.”`,
    );
  }

  if (goals.audience === "general") {
    addMap(
      candidates,
      text,
      ranges,
      JARGON,
      "clarity",
      "Plain language",
      (original, replacement) =>
        `A general audience may not know “${original}.” Try “${replacement}.”`,
    );
  }

  addMap(
    candidates,
    text,
    ranges,
    INTENSIFIERS,
    "delivery",
    "Word choice",
    (original, replacement) =>
      `“${original}” is weaker than “${replacement}.” A stronger word sounds more confident.`,
  );

  if (goals.formality === "formal") {
    addMap(
      candidates,
      text,
      ranges,
      FORMAL_CONTRACTIONS,
      "delivery",
      "Formal tone",
      (original, replacement) =>
        `Avoid contractions in formal writing. Use “${replacement}” instead of “${original}.”`,
    );
  }

  if (goals.formality === "informal") {
    addMap(
      candidates,
      text,
      ranges,
      INFORMAL,
      "delivery",
      "Conversational tone",
      (original, replacement) =>
        `For a more conversational tone, try “${replacement}” instead of “${original}.”`,
    );
  }

  candidates.sort((a, b) => {
    if (a.start !== b.start) return a.start - b.start;
    const categoryDiff = CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category];
    if (categoryDiff !== 0) return categoryDiff;
    const lengthDiff = b.end - b.start - (a.end - a.start);
    if (lengthDiff !== 0) return lengthDiff;
    return a.rule.localeCompare(b.rule);
  });

  const accepted: Issue[] = [];
  for (const candidate of candidates) {
    const overlaps = accepted.some(
      (issue) => candidate.start < issue.end && candidate.end > issue.start,
    );
    if (overlaps) continue;
    accepted.push({
      ...candidate,
      id: `${slug(candidate.rule)}-${candidate.start}-${candidate.end}`,
    });
  }

  return accepted.sort(
    (a, b) =>
      a.start - b.start ||
      CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] ||
      b.end - a.end,
  );
}
