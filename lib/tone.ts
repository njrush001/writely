export type ToneName =
  | "Friendly"
  | "Confident"
  | "Formal"
  | "Casual"
  | "Tentative"
  | "Neutral";

export interface ToneSlice {
  name: ToneName;
  value: number;
}

export interface ToneResult {
  name: ToneName;
  description: string;
  confidence: number;
  breakdown: ToneSlice[];
  enoughText: boolean;
}

const TONE_DESCRIPTIONS: Record<ToneName, string> = {
  Friendly: "Warm, positive, and approachable.",
  Confident: "Direct, assured, and decisive.",
  Formal: "Polished, precise, and professional.",
  Casual: "Relaxed, conversational, and easygoing.",
  Tentative: "Cautious and soft in tone.",
  Neutral: "Balanced, clear, and easy to read.",
};

const FRIENDLY = [
  /\b(?:happy|glad|excited|thanks|thank you|appreciate|welcome|love|wonderful|great|enjoy|hope|friendly|warm|cheers|delighted|awesome|fantastic|pleasure)\b/gi,
  /\blooking forward\b/gi,
  /\bbest\b/gi,
];

const CONFIDENT = [
  /\b(?:confident|certain|committed|definitely|clearly|ensure|deliver|ready|proven|success|proud|absolutely|must|recommend|decided|focus|strong|promise|guarantee|will|best)\b/gi,
  /\b(?:make sure|without a doubt|i know)\b/gi,
];

const FORMAL = [
  /\b(?:furthermore|moreover|therefore|regarding|sincerely|kindly|pursuant|aforementioned|subsequently|commence|endeavor|hereby|respective|respectively|thereof|whereby|notwithstanding|ascertain|facilitate|utilize|approximately|sufficient|numerous|additional|assistance|inquire|purchase)\b/gi,
  /\b(?:prior to|in accordance with|with regard to)\b/gi,
];

const CASUAL = [
  /\b(?:hey|hi|guys|cool|stuff|gonna|wanna|kinda|lots of|super|yeah|okay|ok|folks|awesome|cheers)\b/gi,
  /\b(?:no worries|hang out|catch up|by the way)\b/gi,
];

const TENTATIVE = [
  /\b(?:maybe|perhaps|possibly|might|seem|seems|seemingly|appear|appears|hopefully|probably|somewhat)\b/gi,
  /\b(?:kind of|sort of|i think|we think|i guess|try to|trying to|could be|may be)\b/gi,
];

function countMatches(text: string, patterns: RegExp[]): number {
  return patterns.reduce(
    (total, pattern) => total + (text.match(pattern)?.length ?? 0),
    0,
  );
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function detectTone(text: string): ToneResult {
  const words = text.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) ?? [];
  if (words.length < 4) {
    return {
      name: "Neutral",
      description: "Write a little more to see your tone.",
      confidence: 0,
      breakdown: [],
      enoughText: false,
    };
  }

  const sentences = text
    .split(/[.!?]+(?:\s+|$)/)
    .filter((part) => /[A-Za-z]/.test(part)).length;
  const averageSentence = words.length / Math.max(1, sentences);
  const contractions =
    text.match(/\b[A-Za-z]+['’](?:s|t|re|ve|ll|d|m)\b/gi)?.length ?? 0;
  const exclamations = text.match(/!/g)?.length ?? 0;

  const scores: Record<Exclude<ToneName, "Neutral">, number> = {
    Friendly:
      countMatches(text, FRIENDLY) * 1.8 + exclamations * 0.35,
    Confident:
      countMatches(text, CONFIDENT) * 1.25 +
      (averageSentence < 17 && sentences >= 2 ? 0.4 : 0),
    Formal:
      countMatches(text, FORMAL) * 2 +
      (averageSentence > 19 ? 0.8 : 0) -
      contractions * 0.25,
    Casual:
      countMatches(text, CASUAL) * 2 +
      contractions * 0.65 +
      exclamations * 0.25,
    Tentative: countMatches(text, TENTATIVE) * 1.7,
  };

  const ranked = (Object.entries(scores) as [Exclude<ToneName, "Neutral">, number][])
    .map(([name, value]) => ({ name, value: Math.max(0, value) }))
    .sort((a, b) => b.value - a.value);

  const top = ranked[0];
  const second = ranked[1];

  if (!top || top.value < 1.4) {
    return {
      name: "Neutral",
      description: TONE_DESCRIPTIONS.Neutral,
      confidence: 64,
      breakdown: [{ name: "Neutral", value: 100 }],
      enoughText: true,
    };
  }

  const confidence = Math.round(
    clamp(
      58 + (top.value - second.value) * 9 + Math.min(top.value * 2.2, 18),
      55,
      96,
    ),
  );

  const breakdown = ranked
    .slice(0, 3)
    .filter((item) => item.value > 0)
    .map((item) => ({
      name: item.name as ToneName,
      value: Math.max(10, Math.round((item.value / top.value) * 100)),
    }));

  return {
    name: top.name,
    description: TONE_DESCRIPTIONS[top.name],
    confidence,
    breakdown,
    enoughText: true,
  };
}
