import type { Category, Goals, Issue } from "./types";

type Candidate = Omit<Issue, "id">;
type TextRange = [number, number];

function overlapsRange(start: number, end: number, ranges: TextRange[]): boolean {
  return ranges.some(([from, to]) => start < to && end > from);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function applyCase(original: string, replacement: string): string {
  if (!replacement) return replacement;
  const first = original[0];
  if (!first) return replacement;
  const startsUpper = first !== first.toLowerCase() && first === first.toUpperCase();
  if (!startsUpper) return replacement;
  const upper = replacement[0].toUpperCase() + replacement.slice(1);
  return original.length > 2 && original === original.toUpperCase()
    ? upper.toUpperCase()
    : upper;
}

export interface RegexRule {
  regex: RegExp;
  category: Category;
  rule: string;
  replacement: (match: RegExpExecArray, text: string) => string;
  message: (match: RegExpExecArray, replacement: string) => string;
  when?: (match: RegExpExecArray, text: string) => boolean;
}

const GERUNDS: Record<string, string> = {
  hear: "hearing",
  meet: "meeting",
  see: "seeing",
  receive: "receiving",
  get: "getting",
  work: "working",
  learn: "learning",
  talk: "talking",
  visit: "visiting",
  read: "reading",
  attend: "attending",
  join: "joining",
  partner: "partnering",
};

const SUBJUNCTIVE_CONTEXT = /\b(?:if|wish|as if|as though)\s+$/i;

export const GRAMMAR_RULES: RegexRule[] = [
  {
    regex: /\b(could|would|should|must|might|may)\s+of\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} have`,
    message: (m, r) => `Use “${m[1]} have” instead of “${m[0]}.”`,
    when: (m, text) => !/^\s+course\b/i.test(text.slice(m.index + m[0].length)),
  },
  {
    regex: /\b(couldn't|wouldn't|shouldn't|mustn't)\s+of\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} have`,
    message: (m, r) => `Use “${r}” instead of “${m[0]}.”`,
  },
  {
    regex:
      /\b(he|she|it|this|that|everyone|everybody|nobody|someone|somebody)\s+don['’]t\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) =>
      `${m[1]} doesn${m[0].includes("’") ? "’" : "'"}t`,
    message: (m, r) => `Match the verb to the subject: “${r}.”`,
  },
  {
    regex: /\b(they|we|you|these|those)\s+was\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} were`,
    message: (m, r) => `Use “were” with a plural subject: “${r}.”`,
  },
  {
    regex: /\b(he|she|it)\s+were\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} was`,
    message: (m, r) => `Use “was” with a singular subject: “${r}.”`,
    when: (m, text) =>
      !SUBJUNCTIVE_CONTEXT.test(text.slice(Math.max(0, m.index - 18), m.index)),
  },
  {
    regex:
      /\bthere\s+is\s+(many|several|numerous|various|two|three|four|five|six|seven|eight|nine|ten)\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `there are ${m[1]}`,
    message: (m, r) => `Use “there are” with a plural noun: “${r}.”`,
  },
  {
    regex: /\bthe\s+reason\s+is\s+because\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: () => "the reason is that",
    message: () => "Use “that” after “the reason is.”",
  },
  {
    regex: /\bcould\s+care\s+less\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: () => "couldn't care less",
    message: () => "The idiom is “couldn't care less.”",
  },
  {
    regex: /\bfor\s+all\s+intensive\s+purposes\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: () => "for all intents and purposes",
    message: () => "The standard phrase is “for all intents and purposes.”",
  },
  {
    regex: /\bbetween\s+you\s+and\s+I\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: () => "between you and me",
    message: () => "Use the object pronoun “me” after “between.”",
  },
  {
    regex:
      /\byour\s+(going|coming|doing|making|taking|looking|trying|using|planning|welcome|free)\b(?=\s+(?:to|for|a|an|the|this|that|with|in|on|at|from|by|now|today|tomorrow|next|really|so|very)\b|[,.!?]|$)/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `you're ${m[1]}`,
    message: (m, r) => `Use “you're” (you are) instead of “your”: “${r}.”`,
  },
  {
    regex: /\byour\s+right\b(?=\s*[,.!?]|$)/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: () => "you're right",
    message: (m, r) => `Use “you're” (you are) instead of “your”: “${r}.”`,
  },
  {
    regex:
      /\bits\s+(a|an|been|going|not|time|important|clear|possible|hard|easy|worth|because|really|so|just|still|already|always|never|too|the best|the only|the first)\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `it's ${m[1]}`,
    message: (m, r) => `Use “it's” (it is or it has) instead of “its”: “${r}.”`,
  },
  {
    regex:
      /\bless\s+(people|items|things|options|ways|words|errors|issues|steps|files|students|employees|customers|users|days|minutes|hours|dollars)\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `fewer ${m[1]}`,
    message: (m, r) => `Use “fewer” for things you can count: “${r}.”`,
  },
  {
    regex:
      /\b(look|looks|looking|looked)\s+forward\s+to\s+(hear|meet|see|receive|get|work|learn|talk|visit|read|attend|join|partner)\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} forward to ${GERUNDS[m[2].toLowerCase()]}`,
    message: (_m, r) =>
      `Use the -ing form after “look forward to”: “${r}.”`,
  },
  {
    regex: /\bdifferent\s+than\b/gi,
    category: "correctness",
    rule: "Word choice",
    replacement: () => "different from",
    message: () => "Use “different from” in standard writing.",
  },
  {
    regex: /\b(doesn't|don't|didn't)\s+have\s+no\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} have any`,
    message: (m, r) => `Avoid the double negative: “${r}.”`,
  },
  {
    regex: /\birregardless\b/gi,
    category: "correctness",
    rule: "Word choice",
    replacement: () => "regardless",
    message: () => "“Irregardless” is not standard. Use “regardless.”",
  },
  {
    regex:
      /\bamount\s+of\s+(people|students|employees|customers|users|items|things|files|options|ways|errors|issues|steps)\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `number of ${m[1]}`,
    message: (m, r) => `Use “number of” for things you can count: “${r}.”`,
  },
  {
    regex: /\b(we|they|you|I)\s+has\b/gi,
    category: "correctness",
    rule: "Grammar",
    replacement: (m) => `${m[1]} have`,
    message: (m, r) => `Match the verb to the subject: “${r}.”`,
  },
];

export const PUNCTUATION_RULES: RegexRule[] = [
  {
    regex:
      /\b(However|Therefore|Furthermore|Moreover|Meanwhile|Nevertheless|Nonetheless|Consequently|Additionally|Fortunately|Unfortunately|Instead|Similarly|Basically|Honestly)\b(\s+)(?![,;:])(?=(?:I|we|you|they|he|she|it|this|that|these|those|the|a|an|our|my|your|their|his|her|its|there|everyone|everybody|someone|somebody|most|some|many|few|all|both|each|one|in|on|at|for|with|without|by|after|before|when|if|while)\b)/gi,
    category: "correctness",
    rule: "Punctuation",
    replacement: (m) => `${m[1]},${m[2]}`,
    message: (m) => `Add a comma after “${m[1]}” when it introduces a sentence.`,
  },
  {
    regex: /[ \t]+([,.!?;:])(?![.,])/g,
    category: "correctness",
    rule: "Punctuation",
    replacement: (m) => m[1],
    message: (m) => `Remove the space before “${m[1]}.”`,
  },
  {
    regex: /([,;.!?])([A-Za-z])/g,
    category: "correctness",
    rule: "Punctuation",
    replacement: (m) => `${m[1]} ${m[2]}`,
    message: (m) => `Add a space after “${m[1]}.”`,
  },
  {
    regex: /([,;:!?])\1+/g,
    category: "correctness",
    rule: "Punctuation",
    replacement: (m) => m[1],
    message: () => "Use one punctuation mark instead of repeating it.",
  },
];

export const REPEATED_WORD_REGEX = /\b([A-Za-z]+(?:['’][A-Za-z]+)?)\s+\1\b/gi;

export function addRepeatedWordChecks(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const regex = new RegExp(
    REPEATED_WORD_REGEX.source,
    REPEATED_WORD_REGEX.flags.includes("g")
      ? REPEATED_WORD_REGEX.flags
      : `${REPEATED_WORD_REGEX.flags}g`,
  );
  for (const match of text.matchAll(regex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    const original = match[0];
    candidates.push({
      start,
      end,
      category: "correctness",
      rule: "Repeated word",
      message: `“${original}” repeats the same word. Remove the duplicate.`,
      original,
      replacement: original.replace(/\s+/g, " "),
    });
  }
}

export const CONFUSED_WORDS: Record<string, string> = {
  their: "there",
  there: "their",
  theyre: "they're",
  your: "you're",
  youre: "you're",
  its: "it's",
  itS: "its",
  to: "too",
  too: "to",
  then: "than",
  than: "then",
  were: "were",
  weRe: "we're",
  could: "could've",
  couldve: "could have",
  would: "would've",
  wouldve: "would have",
  should: "should've",
  shouldve: "should have",
};

export function addConfusedWordChecks(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
  goals: Goals,
): void {
  const lower = text.toLowerCase();
  for (const [word, suggested] of Object.entries(CONFUSED_WORDS)) {
    const wordRegex = new RegExp(`\\b${escapeRegExp(word)}\\b`, "gi");
    for (const match of text.matchAll(wordRegex)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(start, end, ranges)) continue;
      const original = match[0];
      if (original.toLowerCase() === suggested.toLowerCase()) continue;
      const context = lower.slice(
        Math.max(0, start - 12),
        Math.min(lower.length, end + 12),
      );
      const likely = likelyCorrection(original, suggested, context);
      if (!likely) continue;
      const replacement = applyCase(original, likely);
      if (replacement === original) continue;
      candidates.push({
        start,
        end,
        category: "correctness",
        rule: "Confused word",
        message: `Did you mean “${replacement}” instead of “${original}”?`,
        original,
        replacement,
      });
    }
  }
}

function likelyCorrection(
  original: string,
  suggested: string,
  context: string,
): string | null {
  const before = context.slice(0, context.indexOf(original));
  const after = context.slice(context.indexOf(original) + original.length);
  const beforeLower = before.trimEnd().toLowerCase();
  const afterLower = after.trimStart().toLowerCase();

  if (original.toLowerCase() === "its") {
    if (/\b(the|your|my|our|his|her|each|every|any|some|a|an|that|this|all)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(is|was|has|will|would|could|should|hasn|wasn|isn|aren|don|doesn|didn|won|can|shouldn|couldn|wouldn|must|shall)\b/i.test(afterLower)) {
      return suggested;
    }
    if (/['’]/.test(after)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "it's") {
    if (/^[\s]*(the|your|my|our|his|her|each|every|any|some|a|an|that|this|all)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(belong|owns|has|have|contain|contains|had|held)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "to") {
    if (/^[\s]*(too|also|as well|excessive|over|more than)\b/i.test(afterLower)) {
      return suggested;
    }
    if (/\bbe\b/i.test(beforeLower) && /o\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "too") {
    if (/^[\s]*(go|come|want|like|need|have|get|bring|send|pay|give|allow|let)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "then") {
    if (/\b(if|when|before|after|once|until|unless|consider|suppose|imagine)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/\b(compare|rather|different|more|less|sooner|later|faster|slower|better|worse)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "than") {
    if (/\b(more|less|rather|other|better|worse|faster|slower|sooner|later|different|older|younger|taller|shorter|bigger|smaller|cheaper|dearer)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "your") {
    if (
      /^[\s]*(going|coming|doing|making|taking|looking|trying|using|planning|welcome|free|right|being|leaving|arriving|holding|seeing|having|thinking|knowing|believing|wanting|needing|getting|giving)\b/i.test(afterLower)
    ) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "you're") {
    if (/\b(your|you|you've|you'll|you'd)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(a|an|the|my|our|their|his|her|its|some|any|all)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "their") {
    if (/^[\s]*(is|are|was|were|has|have|had|will|would|could|should|may|might|must|shall|can)\b/i.test(afterLower)) {
      return suggested;
    }
    if (/\b(are|is|was|were|has|have|had|will|would|could|should|may|might|must|shall|can)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "there") {
    if (/^[\s]*(is|are|was|were|has|have|had|will|would|could|should|may|might|must|shall|can)\b/i.test(afterLower)) {
      return suggested;
    }
    if (
      /\b(go|come|be|seen|exist|live|stay|put|place|has|have|had|will|would|could|should|may|might|must|shall|can)\b/i.test(
        beforeLower,
      )
    ) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "they're") {
    if (/\b(they|their|theirs)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(a|an|the|some|any|all|most|many|few|several)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "we're") {
    if (/\b(we|our|ours)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(a|an|the|some|any|all|most|many|few|several)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "were") {
    if (
      /^[\s]*(a|an|the|this|that|these|those|my|our|their|his|her|its|each|every|some|any|all|most|many|few|several|no|one|ones)\b/i.test(
        beforeLower,
      )
    ) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "we're") {
    if (/\b(we|our|ours|us)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "could") {
    if (/\b(couldn|wouldn|shouldn|mustn|can't|won't)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(have|had|has|hasn|hadn|having)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "could've") {
    if (/\b(could|would|should|must|may|might|can)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "would") {
    if (/\b(couldn|wouldn|shouldn|mustn|can't|won't)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(have|had|has|hasn|hadn|having)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "would've") {
    if (/\b(could|would|should|must|may|might|can)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "should") {
    if (/\b(couldn|wouldn|shouldn|mustn|can't|won't)\b/i.test(beforeLower)) {
      return suggested;
    }
    if (/^[\s]*(have|had|has|hasn|hadn|having)\b/i.test(afterLower)) {
      return suggested;
    }
  }

  if (original.toLowerCase() === "should've") {
    if (/\b(could|would|should|must|may|might|can)\b/i.test(beforeLower)) {
      return suggested;
    }
  }

  return null;
}

export function addLongSentenceCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const sentences = text.match(/[^.!?]*[.!?]+/g) ?? [];
  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if (trimmed.length < 160) continue;
    const firstSpace = trimmed.indexOf(" ");
    const sentenceStart = text.indexOf(trimmed);
    if (sentenceStart < 0) continue;
    const sentenceEnd = sentenceStart + trimmed.length;
    if (overlapsRange(sentenceStart, sentenceEnd, ranges)) continue;
    candidates.push({
      start: sentenceStart,
      end: sentenceEnd,
      category: "clarity",
      rule: "Long sentence",
      message: `This sentence is long and may be hard to read. Break it into shorter sentences.`,
      original: trimmed,
      replacement: trimmed,
    });
  }
}

export function addDoublePunctuationCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const doubleRegex = /([,;!?.])\1{1,}/g;
  for (const match of text.matchAll(doubleRegex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    const original = match[0];
    candidates.push({
      start,
      end,
      category: "correctness",
      rule: "Punctuation",
      message: `Use one “${match[1]}” instead of “${original}”.`,
      original,
      replacement: original[0],
    });
  }
}

export function addMissingSpaceAfterPunctuationCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const regex = /([.!?,;:])(?![ \t])([A-Za-z])/g;
  for (const match of text.matchAll(regex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    const original = match[0];
    const replacement = `${match[1]} ${match[2]}`;
    candidates.push({
      start,
      end,
      category: "correctness",
      rule: "Punctuation",
      message: `Add a space after “${match[1]}”.`,
      original,
      replacement,
    });
  }
}

export function addMissingSpaceBeforePunctuationCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const regex = /[a-zA-Z0-9]([ \t]+)([,.!?;:])(?!\s)/g;
  for (const match of text.matchAll(regex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    const original = match[0];
    const replacement = `${match[1]}${match[2]}`;
    candidates.push({
      start,
      end,
      category: "correctness",
      rule: "Punctuation",
      message: `Remove the space before “${match[2]}”.`,
      original,
      replacement,
    });
  }
}

export function addPassiveVoiceCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const passiveRegex =
    /\b(am|is|are|was|were|been|being|be)\s+\b(?:[A-Za-z]+(?:['’][A-Za-z]+)?)\s+(?:ed|en|t|ne)\b/gi;
  for (const match of text.matchAll(passiveRegex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    const original = match[0];
    const verb = match[2]?.toLowerCase() ?? "";
    if (!verb || verb.endsWith("eed") || verb.endsWith("neet")) continue;
    candidates.push({
      start,
      end,
      category: "clarity",
      rule: "Passive voice",
      message: `“${original}” is passive. Make the subject do the action to be more direct.`,
      original,
      replacement: original,
    });
  }
}

export function addCommaSpliceCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const spliceRegex = /[a-z][.!?][\s]+(?:and|but|or|so|yet|for|nor)[\s]+[A-Z]/g;
  for (const match of text.matchAll(spliceRegex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    candidates.push({
      start,
      end,
      category: "correctness",
      rule: "Punctuation",
      message: `Two complete sentences are joined by “${match[1].trim()}.” Use a semicolon or split them into separate sentences.`,
      original: match[0],
      replacement: match[0],
    });
  }
}

export function addWordyPhraseCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const wordyPairs: Record<string, string> = {
    "due to the fact that": "because",
    "in the event that": "if",
    "in the event of": "if",
    "at this point in time": "now",
    "at the present time": "now",
    "in the near future": "soon",
    "has the capacity to": "can",
    "has the ability to": "can",
    "have the ability to": "can",
    "make a decision": "decide",
    "take into consideration": "consider",
    "give consideration to": "consider",
    "make an attempt": "try",
    "give an indication of": "show",
    "for the purpose of": "for",
    "with the exception of": "except for",
    "in close proximity to": "near",
    "in the amount of": "for",
    "on the occasion of": "when",
    "subsequent to": "after",
    "prior to": "before",
    "in the absence of": "without",
    "in possession of": "have",
    "in accordance with": "by",
    "with regard to": "about",
    "with respect to": "about",
    "in reference to": "about",
    "in terms of": "about",
    "a large number of": "many",
    "a significant number of": "many",
    "a great deal of": "much",
    "a considerable amount of": "much",
    "in order to": "to",
    "in order for": "for",
    "in order that": "so that",
    "each and every one": "every",
    "each and every": "every",
    "first and foremost": "first",
    "whether or not": "whether",
    "true and accurate": "accurate",
    "any and all": "any",
  };
  for (const [phrase, suggested] of Object.entries(wordyPairs)) {
    const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
    for (const match of text.matchAll(re)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(start, end, ranges)) continue;
      const original = match[0];
      const replacement = applyCase(original, suggested);
      if (replacement === original) continue;
      candidates.push({
        start,
        end,
        category: "clarity",
        rule: "Wordy phrasing",
        message: `“${original}” is wordy. Try “${replacement}” instead.`,
        original,
        replacement,
      });
    }
  }
}

export function addHedgingCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
  goals: Goals,
): void {
  const hedges: Record<string, string> = {
    perhaps: "",
    maybe: "",
    possibly: "",
    probably: "",
    hopefully: "",
    presumably: "",
    seemingly: "",
    arguably: "",
    somewhat: "",
    quite: "",
    rather: "",
    "a little": "",
    "to some extent": "",
    "kind of": "",
    "sort of": "",
    "i think": "",
    "i believe": "",
    "we think": "",
    "we believe": "",
    "i feel": "",
    "we feel": "",
    "it seems": "",
    "it appears": "",
    "it looks like": "",
  };
  if (goals.formality === "neutral" && goals.domain === "general") return;
  for (const [phrase, _suggested] of Object.entries(hedges)) {
    const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
    for (const match of text.matchAll(re)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(start, end, ranges)) continue;
      const original = match[0];
      if (original.toLowerCase() === "i think" || original.toLowerCase() === "i believe") {
        candidates.push({
          start,
          end,
          category: "delivery",
          rule: "Hedging",
          message: `“${original}” weakens the statement. Remove the hedge and state it directly.`,
          original,
          replacement: "",
        });
      } else {
        candidates.push({
          start,
          end,
          category: "delivery",
          rule: "Hedging",
          message: `“${original}” hedges the claim. Remove it to sound more direct.`,
          original,
          replacement: "",
        });
      }
    }
  }
}

export function addRedundantPairCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
): void {
  const pairs: Record<string, string> = {
    "each and every": "every",
    "first and foremost": "first",
    "true and accurate": "accurate",
    "any and all": "any",
    "full and complete": "complete",
    "terms and conditions": "terms",
    "null and void": "void",
    "cease and desist": "stop",
    "fit and proper": "proper",
    "free and clear": "free",
    "laws and regulations": "rules",
    "problems and issues": "problems",
    "costs and expenses": "costs",
    "questions and answers": "questions",
    "facts and circumstances": "facts",
    "hope and trust": "hope",
    "supply and demand": "supply",
  };
  for (const [phrase, suggested] of Object.entries(pairs)) {
    const re = new RegExp(`\\b${escapeRegExp(phrase)}\\b`, "gi");
    for (const match of text.matchAll(re)) {
      const start = match.index;
      const end = start + match[0].length;
      if (overlapsRange(start, end, ranges)) continue;
      const original = match[0];
      const replacement = applyCase(original, suggested);
      if (replacement === original) continue;
      candidates.push({
        start,
        end,
        category: "clarity",
        rule: "Redundant pair",
        message: `“${original}” repeats the same idea. Use “${replacement}.”`,
        original,
        replacement,
      });
    }
  }
}

export function addSecondPersonCheck(
  candidates: Candidate[],
  text: string,
  ranges: TextRange[],
  goals: Goals,
): void {
  if (goals.domain !== "academic") return;
  const youRegex = /\b(you|your|yours|yourself|yourselfs)\b/gi;
  for (const match of text.matchAll(youRegex)) {
    const start = match.index;
    const end = start + match[0].length;
    if (overlapsRange(start, end, ranges)) continue;
    candidates.push({
      start,
      end,
      category: "delivery",
      rule: "Academic style",
      message: `Avoid “${match[0]}” in academic writing. Use the subject or a passive construction instead.`,
      original: match[0],
      replacement: match[0],
    });
  }
}
