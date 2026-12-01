/** Compare a learner's transcript with a model sentence for repeat practice (SPEAKING.md §2.8). */

export type RepeatWord = { text: string; ok: boolean };

export type RepeatResult = {
  words: RepeatWord[];
  total: number;
  matched: number;
  complete: boolean;
  gaps: string[];
  extra: string[];
};

const EXPANSIONS = new Map<string, string[]>([
  ["i'm", ['i', 'am']],
  ["it's", ['it', 'is']],
  ["that's", ['that', 'is']],
  ["there's", ['there', 'is']],
  ["he's", ['he', 'is']],
  ["she's", ['she', 'is']],
  ["what's", ['what', 'is']],
  ["i've", ['i', 'have']],
  ["we've", ['we', 'have']],
  ["they've", ['they', 'have']],
  ["you've", ['you', 'have']],
  ["i'd", ['i', 'would']],
  ["i'll", ['i', 'will']],
  ["we're", ['we', 'are']],
  ["they're", ['they', 'are']],
  ["you're", ['you', 'are']],
  ["don't", ['do', 'not']],
  ["doesn't", ['does', 'not']],
  ["didn't", ['did', 'not']],
  ["isn't", ['is', 'not']],
  ["aren't", ['are', 'not']],
  ["can't", ['can', 'not']],
  ['cannot', ['can', 'not']],
  ["won't", ['will', 'not']],
  ["wasn't", ['was', 'not']],
]);

const NUMBERS = new Map([
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty',
].map((word, value) => [word, String(value)]));

function repeatTokens(text: string): string[] {
  const clean = text.toLowerCase()
    .replace(/[‘’]/g, "'")
    .replace(/\p{Pd}/gu, ' ')
    .replace(/[^\p{L}\p{M}\p{N}'\s]/gu, '')
    // Keep apostrophes only between word characters.
    .replace(/([\p{L}\p{M}\p{N}])(')(?=[\p{L}\p{M}\p{N}])|'/gu, '$1$2');
  return (clean.match(/\S+/g) ?? []).flatMap((word) => EXPANSIONS.get(word) ?? [NUMBERS.get(word) ?? word]);
}

function matchKey(word: string): string {
  return word === 'an' || word === 'the' ? 'a' : word;
}

function align(target: string[], said: string[]) {
  // Each cell is the length of the longest common subsequence of the two suffixes.
  const lengths = Array.from({ length: target.length + 1 }, () => new Uint32Array(said.length + 1));
  for (let i = target.length - 1; i >= 0; i--) {
    for (let j = said.length - 1; j >= 0; j--) {
      lengths[i][j] = target[i] === said[j]
        ? 1 + lengths[i + 1][j + 1]
        : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }

  const targetMatches = new Uint8Array(target.length);
  const saidMatches = new Uint8Array(said.length);
  let nextSaid = 0;
  for (let i = 0; i < target.length && lengths[i][nextSaid] > 0; i++) {
    const best = lengths[i][nextSaid];
    // Take this target token if it can start an optimal alignment. The first
    // suitable spoken token leaves the widest choice for the remaining words.
    for (let j = nextSaid; lengths[i][j] === best; j++) {
      if (target[i] !== said[j]) continue;
      targetMatches[i] = 1;
      saidMatches[j] = 1;
      nextSaid = j + 1;
      break;
    }
  }
  return { targetMatches, saidMatches };
}

export function compareRepeat(target: string, said: string): RepeatResult {
  const targetWords = (target.match(/\S+/g) ?? []).map((text) => ({ text, tokens: repeatTokens(text) }));
  const saidTokens = repeatTokens(said);
  const { targetMatches, saidMatches } = align(
    targetWords.flatMap(({ tokens }) => tokens.map(matchKey)),
    saidTokens.map(matchKey),
  );

  const gaps: string[] = [];
  let gap: string[] = [];
  let matched = 0;
  let offset = 0;
  const words = targetWords.map(({ text, tokens }) => {
    const ok = tokens.every((_, index) => targetMatches[offset + index] === 1);
    offset += tokens.length;
    if (ok) {
      matched++;
      if (gap.length > 0) gaps.push(gap.join(' '));
      gap = [];
    } else {
      // Keep contractions and hyphenated words intact in the learner's feedback.
      gap.push(text.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, ''));
    }
    return { text, ok };
  });
  if (gap.length > 0) gaps.push(gap.join(' '));

  const total = words.length;
  return { words, total, matched, complete: matched === total, gaps, extra: saidTokens.filter((_, i) => !saidMatches[i]) };
}
