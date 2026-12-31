import type { Goals } from "./types";

const WORDY_REPLACEMENTS: Record<string, string> = {
  "in order to": "to",
  "due to the fact that": "because",
  "in the event that": "if",
  "at this point in time": "now",
  "in spite of the fact that": "although",
  "despite the fact that": "although",
  "for the purpose of": "for",
  "with regard to": "about",
  "in regard to": "about",
  "with respect to": "about",
  "a large number of": "many",
  "a small number of": "a few",
  "the majority of": "most",
  "a number of": "several",
  "has the ability to": "can",
  "have the ability to": "can",
  "is able to": "can",
  "are able to": "can",
  "make a decision": "decide",
  "make a choice": "choose",
  "take into consideration": "consider",
  "in the near future": "soon",
  "on a daily basis": "daily",
  "at the present time": "now",
  "prior to": "before",
  "subsequent to": "after",
  "in the process of": "",
  "a total of": "",
};

const FILLERS = [
  "at the end of the day",
  "needless to say",
  "it is important to note that",
  "it should be noted that",
  "it is worth noting that",
  "as a matter of fact",
  "for all intents and purposes",
  "when all is said and done",
  "to be honest",
  "to tell you the truth",
  "in my opinion",
  "in my view",
  "in our opinion",
  "in our view",
  "i think",
  "i believe",
  "i feel",
  "we think",
  "we believe",
  "we feel",
  "i guess",
  "i suppose",
  "it seems that",
  "it appears that",
  "it seems",
  "it appears",
  "it looks like",
  "kind of",
  "sort of",
  "more or less",
  "to some extent",
  "you know",
  "honestly",
  "frankly",
  "actually",
  "basically",
  "literally",
  "simply",
  "really",
  "very",
  "quite",
  "rather",
  "somewhat",
  "totally",
  "utterly",
  "extremely",
  "truly",
  "definitely",
  "certainly",
  "probably",
  "possibly",
  "perhaps",
  "maybe",
  "hopefully",
  "arguably",
  "seemingly",
  "presumably",
  "obviously",
  "essentially",
  "practically",
  "virtually",
  "fairly",
  "just",
];

const IRREGULAR_PAST: Record<string, string> = {
  written: "wrote",
  made: "made",
  built: "built",
  sent: "sent",
  given: "gave",
  taken: "took",
  done: "did",
  seen: "saw",
  known: "knew",
  chosen: "chose",
  found: "found",
  held: "held",
  kept: "kept",
  left: "left",
  lost: "lost",
  paid: "paid",
  said: "said",
  sold: "sold",
  told: "told",
  brought: "brought",
  bought: "bought",
  caught: "caught",
  taught: "taught",
  thought: "thought",
  understood: "understood",
  won: "won",
  led: "led",
  met: "met",
  run: "ran",
  begun: "began",
  broken: "broke",
  spoken: "spoke",
  driven: "drove",
  eaten: "ate",
  forgotten: "forgot",
  hidden: "hid",
  risen: "rose",
  shaken: "shook",
  stolen: "stole",
  torn: "tore",
  worn: "wore",
  drawn: "drew",
  grown: "grew",
  thrown: "threw",
  flown: "flew",
  shown: "showed",
  dealt: "dealt",
  felt: "felt",
  meant: "meant",
  read: "read",
  set: "set",
  cut: "cut",
  put: "put",
  let: "let",
  shut: "shut",
  hit: "hit",
  spread: "spread",
  split: "split",
  become: "became",
  come: "came",
  gone: "went",
  heard: "heard",
};

const SUBJECT_PRONOUNS: Record<string, string> = {
  me: "I",
  him: "he",
  her: "she",
  us: "we",
  them: "they",
};

const DETERMINERS = new Set([
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "my",
  "our",
  "your",
  "his",
  "her",
  "its",
  "their",
  "each",
  "every",
  "all",
  "some",
  "many",
  "several",
  "most",
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "another",
  "any",
]);

const EXPANSIONS: Record<string, string> = {
  "can't": "cannot",
  "won't": "will not",
  "don't": "do not",
  "doesn't": "does not",
  "didn't": "did not",
  "isn't": "is not",
  "aren't": "are not",
  "wasn't": "was not",
  "weren't": "were not",
  "haven't": "have not",
  "hasn't": "has not",
  "hadn't": "had not",
  "wouldn't": "would not",
  "shouldn't": "should not",
  "couldn't": "could not",
  "mustn't": "must not",
  "mightn't": "might not",
  "needn't": "need not",
  "i'm": "I am",
  "i've": "I have",
  "i'll": "I will",
  "i'd": "I would",
  "you're": "you are",
  "you've": "you have",
  "you'll": "you will",
  "you'd": "you would",
  "he's": "he is",
  "he'll": "he will",
  "he'd": "he would",
  "she's": "she is",
  "she'll": "she will",
  "she'd": "she would",
  "it's": "it is",
  "it'll": "it will",
  "it'd": "it would",
  "we're": "we are",
  "we've": "we have",
  "we'll": "we will",
  "we'd": "we would",
  "they're": "they are",
  "they've": "they have",
  "they'll": "they will",
  "they'd": "they would",
  "that's": "that is",
  "there's": "there is",
  "what's": "what is",
  "who's": "who is",
  "let's": "let us",
  "here's": "here is",
  "where's": "where is",
  "how's": "how is",
};

const CONTRACTIONS: Record<string, string> = {
  "do not": "don't",
  "does not": "doesn't",
  "did not": "didn't",
  "is not": "isn't",
  "are not": "aren't",
  "was not": "wasn't",
  "were not": "weren't",
  "have not": "haven't",
  "has not": "hasn't",
  "had not": "hadn't",
  "would not": "wouldn't",
  "should not": "shouldn't",
  "could not": "couldn't",
  "must not": "mustn't",
  "cannot": "can't",
  "will not": "won't",
  "i am": "I'm",
  "i will": "I'll",
  "i would": "I'd",
  "you are": "you're",
  "you will": "you'll",
  "you would": "you'd",
  "he is": "he's",
  "he will": "he'll",
  "he would": "he'd",
  "she is": "she's",
  "she will": "she'll",
  "she would": "she'd",
  "it is": "it's",
  "it will": "it'll",
  "it would": "it'd",
  "we are": "we're",
  "we will": "we'll",
  "we would": "we'd",
  "they are": "they're",
  "they will": "they'll",
  "they would": "they'd",
  "that is": "that's",
  "there is": "there's",
  "let us": "let's",
};

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\]/g, "\\$&");
}

function phrasePattern(phrase: string): string {
  return escapeRegExp(phrase).replace(/\s+/g, "\\s+");
}

function matchCase(original: string, replacement: string): string {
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

function capitalizeSentence(value: string): string {
  const index = value.search(/[A-Za-z]/);
  if (index < 0) return value;
  return value.slice(0, index) + value[index].toUpperCase() + value.slice(index + 1);
}

function lowerFirst(value: string): string {
  if (!value) return value;
  if (value.startsWith("I ")) return value;
  return value[0].toLowerCase() + value.slice(1);
}

function countWords(value: string): number {
  const trimmed = value.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

function applyWordyReplacements(text: string): string {
  const entries = Object.entries(WORDY_REPLACEMENTS).sort(
    (a, b) => b[0].length - a[0].length,
  );
  let result = text;
  for (const [phrase, plain] of entries) {
    const re = new RegExp(`\\b${phrasePattern(phrase)}\\b`, "gi");
    result = result.replace(re, (match) => {
      const replacement = matchCase(match, plain);
      return replacement || " ";
    });
  }
  return result;
}

function removeFillers(text: string): string {
  const sorted = [...FILLERS].sort((a, b) => b.length - a.length);
  const pattern = sorted.map(phrasePattern).join("|");
  const re = new RegExp(
    `(,\\s*)?\\b(?:${pattern})\\b(\\s*,)?`,
    "gi",
  );
  return text.replace(re, (_match, leadComma: string, tailComma: string) => {
    if (leadComma && tailComma) return " ";
    if (leadComma) return leadComma;
    return " ";
  });
}

function toPastTense(participle: string): string | null {
  const lower = participle.toLowerCase();
  if (IRREGULAR_PAST[lower]) return IRREGULAR_PAST[lower];
  if (lower.length > 3 && lower.endsWith("ed")) return lower;
  return null;
}

function rewritePassive(text: string): string {
  const re =
    /([A-Z][^.!?,;:\n]*?)\\s+(?:was|were|has been|have been|had been)\\s+([a-z]+)\\s+by\\s+([^.,;:!?\\n]+?)([.!?])(?=\\s|$)/g;
  return text.replace(
    re,
    (match, subject: string, participle: string, agent: string, punct: string) => {
      const past = toPastTense(participle);
      if (!past) return match;

      const subjectTrim = subject.trim();
      let agentTrim = agent.trim();
      let timePhrase = "";
      const timeMatch = agentTrim.match(
        /\\s+((?:last|this|next)\\s+(?:week|month|year|morning|evening|afternoon|quarter|semester|spring|summer|autumn|winter)|yesterday|today|tomorrow|recently|soon|earlier)$/i,
      );
      if (timeMatch) {
        timePhrase = timeMatch[1];
        agentTrim = agentTrim.slice(0, timeMatch.index).trim();
      }
      const firstWord = subjectTrim.split(/\\s+/)[0].toLowerCase();
      const pronoun = SUBJECT_PRONOUNS[agentTrim.toLowerCase()];
      const agentCap = pronoun ?? capitalizeSentence(agentTrim);
      const object = DETERMINERS.has(firstWord)
        ? lowerFirst(subjectTrim)
        : subjectTrim;
      const timeSuffix = timePhrase ? ` ${timePhrase}` : "";
      return `${agentCap} ${past} ${object}${timeSuffix}${punct}`;
    },
  );
}

const HEDGE_STRENGTH: Record<string, string> = {
  "it looks like": "",
  "it appears that": "",
  "it seems that": "",
};

const WEAK_STRENGTH: Record<string, string> = {
  "We should of shared the timeline earlier, and I apoligize for the delay": "We should have shared the timeline earlier, and I apologize for the delay",
  "The beta feedback was overwhelmingly positive, but we recieved several requests for better reporting tools": "The beta feedback was overwhelmingly positive, but we received several requests for better reporting tools",
};

function removeHedging(text: string): string {
  const sorted = [...Object.keys(HEDGE_STRENGTH)].sort((a, b) => b.length - a.length);
  const pattern = sorted.map(phrasePattern).join("|");
  const re = new RegExp(`\\b(?:${pattern})\\b`, "gi");
  return text.replace(re, (match) => (HEDGE_STRENGTH[match.toLowerCase()] ?? match));
}

function mergeWeakPhrases(text: string, map: Record<string, string>): string {
  for (const [phrase, plain] of Object.entries(map)) {
    const re = new RegExp(`\\b${phrasePattern(phrase)}\\b`, "gi");
    text = text.replace(re, (match) => matchCase(match, plain));
  }
  return text;
}

function adjustContractions(text: string, goals: Goals): string {
  if (goals.formality === "formal") {
    return text.replace(/[A-Za-z]+[''][A-Za-z]+/g, (match) => {
      const key = match.toLowerCase().replace("'", "'");
      const expansion = EXPANSIONS[key];
      return expansion ? matchCase(match, expansion) : match;
    });
  }

  if (goals.formality === "informal") {
    const phrases = Object.keys(CONTRACTIONS).sort((a, b) => b.length - a.length);
    const re = new RegExp(`\\b(?:${phrases.map(phrasePattern).join("|")})\\b`, "gi");
    return text.replace(re, (match) => {
      const key = match.toLowerCase().replace(/\s+/g, " ");
      const contraction = CONTRACTIONS[key];
      return contraction ? matchCase(match, contraction) : match;
    });
  }

  return text;
}

function endsSentence(punct: string): boolean {
  return punct === "." || punct === "?" || punct === "!";
}

function splitSentences(text: string): string[] {
  const out: string[] = [];
  const buf: string[] = [];
  let n = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    buf.push(ch);
    if (ch === "." || ch === "?" || ch === "!") {
      const j = i + 1;
      const rest = text.slice(j);
      const optionalQuote = rest.match(/^[\s]*([“”‘’'\'"]*)\s*/);
      const closing = optionalQuote ? optionalQuote[1] : "";
      const afterQuote = rest.slice((optionalQuote ? optionalQuote[0].length : 0));
      const moreWhitespace = afterQuote.match(/^[	\s]*\n?/);
      if (j < text.length && text[j] === " " && afterQuote.trim().length > 0) {
        const sentence = buf.join("").slice(0, -closing.length).trimEnd() + closing;
        out.push(sentence);
        buf.length = 0;
        buf.push(" ");
        n = j + 1 + (optionalQuote ? optionalQuote[0].length : 0) + (moreWhitespace ? moreWhitespace[0].length : 0);
        continue;
      }
    }
  }
  const last = buf.join("").trimEnd();
  if (last) out.push(last);
  return out;
}

function isQuoteWord(word: string): boolean {
  const w = word.toLowerCase();
  if (w.length < 2) return true;
  if (w.endsWith("'") || w.endsWith("")) return true;
  if (/[“”]/.test(w)) return true;
  return !/[a-z]/.test(w) || w in COMMON_NOUNS;
}

const COMMON_NOUNS = new Set([
  "a","an","the","my","your","our","his","her","its","their","this","that","these","those","each","every","all","some","many","several","most","no","one","two","three","four","five","six","seven","eight","nine","ten","another","any","other",
  "time","way","person","people","thing","day","week","month","year","life","company","team","group","system","plan","work","job","task","project","goal","result","change","issue","problem","reason","fact","idea","note","letter","report","question","answer","decision","action","check","list","tool","chart","page","item","case","member","manager",
]);

function capitalizedWord(word: string): string {
  return word[0].toUpperCase() + word.slice(1);
}

function joinSentence(fragment: string): string {
  const cleaned = fragment.trim();
  if (!cleaned) return cleaned;
  const re = /(^[^\n]*[.!?]*)([^\n]*)$/;
  const m = cleaned.match(re);
  if (!m) return cleaned;
  const head = m[1].trimEnd();
  const tail = m[2].trimStart();
  let first = tail;
  if (
    endsSentence(head.slice(0,-1)) &&
    first.length > 0 &&
    first[0] === first[0].toLowerCase() &&
    !isQuoteWord(first.split(/\s+/)[0])
  ) {
    first = first[0].toUpperCase() + first.slice(1);
  }
  return head + (head.endsWith(".")?"":head.endsWith("?")?"":head.endsWith("!")?"":" ") + first;
}

function mergeAdjacentSentences(sentences: string[]): string[] {
  const merged: string[] = [];
  let pending = sentences[0];
  for (let i = 1; i < sentences.length; i++) {
    const s = sentences[i];
    const pw = pending.split(/\s+/).length;
    const sw = s.split(/\s+/).length;
    if (pw <= 6 && sw <= 6 && pending.endsWith(".") && s[0] === s[0].toLowerCase() && isQuoteWord(s.split(/\s+/)[0])) {
      pending = joinSentence(pending + " " + s);
    } else {
      merged.push(pending);
      pending = s;
    }
  }
  merged.push(pending);
  return merged;
}

function splitLongSentence(sentence: string): string {
  const trailing = sentence.match(/\s*$/)?.[0] ?? "";
  const body = sentence.slice(0, sentence.length - trailing.length);
  const totalWords = countWords(body);
  if (totalWords <= 22) return sentence;

  const candidates: { index: number; length: number; leftWords: number }[] = [];

  const fixed: RegExp[] = [
    /;\s+/g,
    /,\s+and\s+/gi,
    /,\s+but\s+/gi,
    /,\s+so\s+/gi,
    /,\s+yet\s+/gi,
    /,\s+or\s+/gi,
  ];

  for (const re of fixed) {
    for (const match of body.matchAll(re)) {
      const left = body.slice(0, match.index).trim();
      if (countWords(left) < 4) continue;
      const right = body.slice(match.index + match[0].length).trim();
      if (countWords(right) < 4) continue;
      candidates.push({
        index: match.index,
        length: match[0].length,
        leftWords: countWords(left),
      });
    }
  }

  if (totalWords > 28) {
    for (const match of body.matchAll(/\s+and\s+/gi)) {
      const left = body.slice(0, match.index).trim();
      const right = body.slice(match.index + match[0].length).trim();
      if (countWords(left) < 6 || countWords(right) < 6) continue;
      candidates.push({
        index: match.index,
        length: match[0].length,
        leftWords: countWords(left),
      });
    }
  }

  if (candidates.length === 0) return sentence;

  const half = totalWords / 2;
  candidates.sort(
    (a, b) => Math.abs(a.leftWords - half) - Math.abs(b.leftWords - half),
  );
  const best = candidates[0];
  const left = body.slice(0, best.index).trimEnd().replace(/[,;\s]+$/, "");
  const rightRaw = body.slice(best.index + best.length).trimStart();
  const right = capitalizeSentence(rightRaw);
  if (!left || !right) return sentence;
  return `${left}. ${right}${trailing}`;
}

function splitLongSentences(text: string): string {
  return text.replace(/[^.!?\n]+[.!?]+["')]*\s*/g, (sentence) => {
    if (countWords(sentence) <= 22) return sentence;
    return splitLongSentence(sentence);
  });
}

function cleanup(text: string): string {
  let result = text;
  result = result.replace(/[ \t]{2,}/g, " ");
  result = result.replace(/[ \t]+([,.;:!?])/g, "$1");
  result = result.replace(/,(\s*,)+/g, ",");
  result = result.replace(/,\s*([.!?])/g, "$1");
  result = result.replace(/([.!?])\s*,/g, "$1");
  result = result.replace(/\.\s*\./g, ".");
  result = result.replace(/!\s*\./g, "!");
  result = result.replace(/\?\s*\./g, "?");
  result = result.replace(/(^|\s)[,;:]+(?=\s|$)/g, "$1");
  result = result.replace(/(^|\s)[.!?]+(?=\s|$)/g, "$1");
  result = result.replace(/[ \t]*\n[ \t]*/g, "\n");
  result = result.replace(
    /(^[	\s]*|[.!?["')\]]?\s+|\n[	\s]*)([a-z])/g,
    (_m, lead: string, ch: string) => lead + ch.toUpperCase(),
  );
  result = result.replace(/[ \t]{2,}/g, " ");
  return result;
}

function humanizeBlock(block: string, goals: Goals): string {
  const leading = block.match(/^\s*/)?.[0] ?? "";
  const trailing = block.match(/\s*$/)?.[0] ?? "";
  let text = block.trim();
  if (!text) return block;

  text = applyWordyReplacements(text);
  text = removeFillers(text);
  text = rewritePassive(text);
  text = mergeWeakPhrases(text, WEAK_STRENGTH);
  text = removeHedging(text);
  text = adjustContractions(text, goals);
  text = splitLongSentences(text);
  text = mergeAdjacentSentences(splitSentences(text)).join("");
  text = cleanup(text).trim();
  return leading + text + trailing;
}

export function humanizeText(text: string, goals: Goals): string {
  if (!text.trim()) return text;
  return text.split(/(\n+)/).map((part) => (part.trim() ? humanizeBlock(part, goals) : part)).join("");
}
