import type { Goals } from "./types";

// Wordy phrases and AI clichés. Longer phrases are applied before shorter ones
// so that overlapping entries resolve to the most specific rewrite.
const PHRASE_REPLACEMENTS: Record<string, string> = {
  // Plain-language swaps.
  "in order to": "to",
  "due to the fact that": "because",
  "owing to the fact that": "because",
  "for the reason that": "because",
  "in light of the fact that": "because",
  "in view of the fact that": "because",
  "in the event that": "if",
  "in the event of": "if",
  "at this point in time": "now",
  "at this moment in time": "now",
  "at the present time": "now",
  "in the near future": "soon",
  "in the not too distant future": "soon",
  "in spite of the fact that": "although",
  "despite the fact that": "although",
  "for the purpose of": "for",
  "with regard to": "about",
  "with regards to": "regarding",
  "in regard to": "about",
  "in regards to": "regarding",
  "with respect to": "about",
  "in reference to": "about",
  "in relation to": "about",
  "in terms of": "for",
  "for all intents and purposes": "in effect",
  "with the exception of": "except",
  "in addition to": "besides",
  "as a consequence of": "because of",
  "as a result of": "because of",
  "on a daily basis": "daily",
  "on a weekly basis": "weekly",
  "on a monthly basis": "monthly",
  "on an annual basis": "yearly",
  "on a regular basis": "regularly",
  "prior to": "before",
  "in advance of": "before",
  "subsequent to": "after",
  "in the course of": "during",
  "in the process of": "",
  "a total of": "",
  "a large number of": "many",
  "a small number of": "a few",
  "a great deal of": "much",
  "a wide range of": "many",
  "a wide variety of": "many",
  "a variety of": "many",
  "a plethora of": "many",
  "an abundance of": "many",
  "plenty of": "many",
  "lots of": "many",
  "a lot of": "many",
  "the vast majority of": "most",
  "the majority of": "most",
  "a number of": "several",
  "has the ability to": "can",
  "have the ability to": "can",
  "is able to": "can",
  "are able to": "can",
  "is capable of": "can",
  "are capable of": "can",
  "make a decision": "decide",
  "make a choice": "choose",
  "take into consideration": "consider",
  "take into account": "consider",
  "give consideration to": "consider",
  "come to the conclusion that": "conclude that",
  "arrive at the conclusion that": "conclude that",
  "is of the opinion that": "thinks that",
  "are of the opinion that": "think that",
  "the fact that": "that",
  "each and every": "each",
  "first and foremost": "first",
  "until such time as": "until",
  "on the occasion of": "when",
  "at such time as": "when",
  "on the same page": "in agreement",
  "touch base": "talk",
  "reach out to": "contact",
  "reach out": "contact",
  "think outside the box": "think creatively",
  "in today's fast-paced world": "today",
  "in the ever-evolving landscape of": "in",
  "in the modern era": "today",
  "it goes without saying that": "",
  "as previously mentioned": "",
  "as mentioned earlier": "",
  "needless to say": "",
  "it is important to note that": "",
  "it should be noted that": "",
  "it is worth noting that": "",
  "it is clear that": "",
  "it is evident that": "",
  "it can be seen that": "",
  "in conclusion": "",
  "in summary": "",
  "to sum up": "",
  "to summarize": "",
  "all in all": "",
  "that being said": "",
  "having said that": "",

  // Word upgrades and AI favorite verbs.
  "utilize": "use",
  "utilizes": "uses",
  "utilized": "used",
  "utilizing": "using",
  "utilise": "use",
  "utilises": "uses",
  "utilised": "used",
  "utilising": "using",
  "leverage": "use",
  "leverages": "uses",
  "leveraged": "used",
  "leveraging": "using",
  "facilitate": "help",
  "facilitates": "helps",
  "facilitated": "helped",
  "facilitating": "helping",
  "endeavor to": "try to",
  "endeavour to": "try to",
  "ascertain": "find out",
  "subsequently": "later",
  "consequently": "so",
  "furthermore": "also",
  "moreover": "also",
  "additionally": "also",
  "delve deeper into": "explore",
  "delve into": "look at",
  "delves into": "looks at",
  "delved into": "looked at",
  "delving into": "looking at",
  "cutting-edge": "new",
  "state-of-the-art": "new",
  "game-changer": "big change",
  "game changer": "big change",
  "paradigm shift": "major change",
  "seamless": "smooth",
  "seamlessly": "smoothly",
  "robust": "strong",
  "streamline": "simplify",
  "streamlines": "simplifies",
  "streamlined": "simplified",
  "empower": "help",
  "empowers": "helps",
  "empowered": "helped",

  // Common grammar slips.
  "should of": "should have",
  "could of": "could have",
  "would of": "would have",
  "must of": "must have",
  "might of": "might have",
  "irregardless": "regardless",
  "could care less": "couldn't care less",
  "for all intensive purposes": "for all intents and purposes",
  "alot": "a lot",
  "definately": "definitely",
  "recieve": "receive",
  "recieved": "received",
  "seperate": "separate",
  "occured": "occurred",
  "apoligize": "apologize",
  "becuase": "because",
  "adress": "address",
  "arguement": "argument",
  "calender": "calendar",
  "commitee": "committee",
  "enviroment": "environment",
  "goverment": "government",
  "neccessary": "necessary",
  "necesary": "necessary",
  "occassion": "occasion",
  "priviledge": "privilege",
  "publically": "publicly",
  "recomend": "recommend",
  "refered": "referred",
};

const FILLERS = [
  "at the end of the day",
  "it is important to note that",
  "it should be noted that",
  "it is worth noting that",
  "as a matter of fact",
  "for all intents and purposes",
  "when all is said and done",
  "it goes without saying",
  "as you know",
  "to be honest",
  "to tell you the truth",
  "in my opinion",
  "in my view",
  "in our opinion",
  "in our view",
  "it seems to me that",
  "it seems to me",
  "i think that",
  "i believe that",
  "i feel that",
  "we think that",
  "we believe that",
  "we feel that",
  "i guess that",
  "i suppose that",
  "i think",
  "i believe",
  "i feel",
  "we think",
  "we believe",
  "we feel",
  "i guess",
  "i suppose",
  "i guess",
  "i suppose",
  "it seems that",
  "it appears that",
  "it seems like",
  "it looks like",
  "it seems",
  "it appears",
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
  "obviously",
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

const ABBREVIATIONS = new Set([
  "mr",
  "mrs",
  "ms",
  "dr",
  "prof",
  "sr",
  "jr",
  "st",
  "vs",
  "etc",
  "e.g",
  "i.e",
  "no",
  "fig",
  "inc",
  "ltd",
  "co",
]);

const SORTED_REPLACEMENTS = Object.entries(PHRASE_REPLACEMENTS).sort(
  (a, b) => b[0].length - a[0].length,
);

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function phrasePattern(phrase: string): string {
  return escapeRegExp(phrase).replace(/\s+/g, "\\s+");
}

function matchCase(original: string, replacement: string): string {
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

function capitalizeSentence(value: string): string {
  const index = value.search(/[A-Za-z]/);
  if (index < 0) return value;
  return (
    value.slice(0, index) + value[index].toUpperCase() + value.slice(index + 1)
  );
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

function applyReplacements(text: string): string {
  let result = text;
  for (const [phrase, plain] of SORTED_REPLACEMENTS) {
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
  const re = new RegExp(`(,\\s*)?\\b(?:${pattern})\\b(\\s*,)?`, "gi");
  return text.replace(re, " ");
}

function toPastTense(participle: string): string | null {
  const lower = participle.toLowerCase();
  if (IRREGULAR_PAST[lower]) return IRREGULAR_PAST[lower];
  if (lower.length > 3 && lower.endsWith("ed")) return lower;
  return null;
}

// Rewrite a simple passive sentence that names an agent with "by".
// It only rewrites a whole sentence, so it never swallows a second clause.
function rewritePassiveSentence(sentence: string): string {
  const trimmed = sentence.trim();
  const match = trimmed.match(
    /^([A-Z][^,.!?;:\n]*?)\s+(?:was|were|has been|have been|had been)\s+([a-z]+)\s+by\s+([^,.!?;:\n]+?)([.!?]+["')\]]*)$/,
  );
  if (!match) return sentence;

  const subjectTrim = match[1].trim();
  const participle = match[2];
  const punct = match[4];
  let agentTrim = match[3].trim();

  // Do not rewrite when the agent contains another clause or verb.
  if (/\b(?:and|or)\b/i.test(agentTrim)) return sentence;
  if (
    /\b(?:was|were|is|are|been|will|would|can|could|should|must|may|might|have|has|had)\b/i.test(
      agentTrim,
    )
  ) {
    return sentence;
  }

  const past = toPastTense(participle);
  if (!past) return sentence;

  let timePhrase = "";
  const timeMatch = agentTrim.match(
    /\s+((?:last|this|next)\s+(?:week|month|year|morning|evening|afternoon|quarter|semester|spring|summer|autumn|winter)|yesterday|today|tomorrow|recently|soon|earlier)$/i,
  );
  if (timeMatch) {
    timePhrase = timeMatch[1];
    agentTrim = agentTrim.slice(0, timeMatch.index).trim();
  }

  const firstWord = subjectTrim.split(/\s+/)[0].toLowerCase();
  const pronoun = SUBJECT_PRONOUNS[agentTrim.toLowerCase()];
  const agentCap = capitalizeSentence(pronoun ?? agentTrim);
  const object = DETERMINERS.has(firstWord)
    ? lowerFirst(subjectTrim)
    : subjectTrim;
  const timeSuffix = timePhrase ? ` ${timePhrase}` : "";
  return `${agentCap} ${past} ${object}${timeSuffix}${punct}`;
}

// Contractions.
function adjustContractions(text: string, goals: Goals): string {
  if (goals.formality === "formal") {
    return text.replace(/[A-Za-z]+['\u2019][A-Za-z]+/g, (match) => {
      const key = match.toLowerCase().replace(/[\u2018\u2019]/g, "'");
      const expansion = EXPANSIONS[key];
      return expansion ? matchCase(match, expansion) : match;
    });
  }

  if (goals.formality === "informal") {
    const phrases = Object.keys(CONTRACTIONS).sort(
      (a, b) => b.length - a.length,
    );
    const re = new RegExp(
      `\\b(?:${phrases.map(phrasePattern).join("|")})\\b`,
      "gi",
    );
    return text.replace(re, (match) => {
      const key = match.toLowerCase().replace(/\s+/g, " ");
      const contraction = CONTRACTIONS[key];
      return contraction ? matchCase(match, contraction) : match;
    });
  }

  return text;
}

// Sentence splitter. It avoids splitting on abbreviations ("Dr."), initials and
// decimal numbers ("3.5").
function splitSentences(text: string): string[] {
  const sentences: string[] = [];
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch !== "." && ch !== "!" && ch !== "?") continue;

    let j = i + 1;
    while (j < text.length && /[.!?"')\]\u201C\u201D\u2018\u2019]/.test(text[j])) {
      j++;
    }
    if (j < text.length && !/\s/.test(text[j])) {
      i = j - 1;
      continue;
    }

    if (ch === ".") {
      const before = text.slice(start, i);
      const lastWord = (before.match(/([A-Za-z.]+)$/)?.[1] ?? "").replace(
        /\./g,
        "",
      );
      if (lastWord && ABBREVIATIONS.has(lastWord.toLowerCase())) {
        i = j - 1;
        continue;
      }
      if (/\d$/.test(before) && /\d/.test(text[j] ?? "")) {
        i = j - 1;
        continue;
      }
      if (lastWord.length === 1 && lastWord === lastWord.toUpperCase()) {
        i = j - 1;
        continue;
      }
    }

    const sentence = text.slice(start, j).trim();
    if (sentence) sentences.push(sentence);
    start = j;
    i = j - 1;
  }
  const rest = text.slice(start).trim();
  if (rest) sentences.push(rest);
  return sentences;
}

const MAX_SENTENCE_WORDS = 24;

function splitLongSentence(sentence: string): string[] {
  const trimmed = sentence.trim();
  if (countWords(trimmed) <= MAX_SENTENCE_WORDS) return [trimmed];

  const ending = trimmed.match(/([.!?]+["')\]]*)$/)?.[1] ?? ".";
  const body = trimmed.slice(0, trimmed.length - ending.length).trimEnd();
  const totalWords = countWords(body);

  const candidates: { index: number; length: number; leftWords: number }[] = [];

  const fixed: RegExp[] = [
    /;\s+/g,
    /:\s+/g,
    /,\s+and\s+/gi,
    /,\s+but\s+/gi,
    /,\s+so\s+/gi,
    /,\s+yet\s+/gi,
    /,\s+or\s+/gi,
  ];

  for (const re of fixed) {
    for (const match of body.matchAll(re)) {
      const left = body.slice(0, match.index).trim();
      const right = body.slice(match.index + match[0].length).trim();
      if (countWords(left) < 4 || countWords(right) < 4) continue;
      candidates.push({
        index: match.index,
        length: match[0].length,
        leftWords: countWords(left),
      });
    }
  }

  if (totalWords > 30) {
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

  if (candidates.length === 0) return [trimmed];

  const half = totalWords / 2;
  candidates.sort(
    (a, b) => Math.abs(a.leftWords - half) - Math.abs(b.leftWords - half),
  );
  const best = candidates[0];
  const leftRaw = body.slice(0, best.index).trimEnd().replace(/[,;:\s]+$/, "");
  const rightRaw = body
    .slice(best.index + best.length)
    .trimStart()
    .replace(/^[,;:\s]+/, "");
  if (!leftRaw || !rightRaw) return [trimmed];

  const leftSentence = `${capitalizeSentence(leftRaw)}.`;
  const rightSentence = `${capitalizeSentence(rightRaw)}${ending}`;
  return [leftSentence, rightSentence];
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
  result = result.replace(/(^|[\s(])i(?=[\s,;:!?)']|$)/g, "$1I");
  result = result.replace(/[ \t]{2,}/g, " ");
  return result.trim();
}

function humanizeBlock(block: string, goals: Goals): string {
  const leading = block.match(/^\s*/)?.[0] ?? "";
  const trailing = block.match(/\s*$/)?.[0] ?? "";
  let text = block.trim();
  if (!text) return block;

  text = text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"');
  text = applyReplacements(text);
  text = removeFillers(text);
  // A second pass catches phrases that only become visible after a filler is
  // removed, such as "It is very important to note that".
  text = applyReplacements(text);
  text = removeFillers(text);
  text = adjustContractions(text, goals);

  const sentences = splitSentences(text);
  const out: string[] = [];
  for (const sentence of sentences) {
    if (!sentence.trim()) continue;
    const active = rewritePassiveSentence(sentence);
    for (const part of splitLongSentence(active)) {
      const cleaned = cleanup(part);
      if (cleaned) out.push(capitalizeSentence(cleaned));
    }
  }

  return leading + out.join(" ") + trailing;
}

/**
 * Rewrites text with local rules only: cuts filler and AI clichés, swaps wordy
 * phrases and common grammar slips, turns simple passive sentences into active
 * ones, splits long sentences, and adjusts contractions to the tone goal. No
 * network calls and no keys.
 */
export function humanizeText(text: string, goals: Goals): string {
  if (!text.trim()) return text;
  return text
    .split(/(\n+)/)
    .map((part) => (part.trim() ? humanizeBlock(part, goals) : part))
    .join("");
}
