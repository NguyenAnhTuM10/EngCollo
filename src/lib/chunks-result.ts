import { PATTERN_BY_ID } from '../data/patterns.ts';
import { usesPhrase } from './offline.ts';
import { lowerSupport, SUPPORT_LABEL, topicProgress, type SupportLevel } from './sentence.ts';
import type { BuiltSentence, JoinedSentence } from './types.ts';

type Next = { label: string; reason: string } & (
  | { kind: 'practice'; phrase: string }
  | { kind: 'retry'; support: SupportLevel }
  | { kind: 'pick' }
);

type SummaryInput = {
  chosen: readonly string[];
  transcript: string;
  support: SupportLevel;
  built: Readonly<Record<string, BuiltSentence>>;
  joined?: JoinedSentence;
  unitPhrases: readonly string[];
  learned: readonly string[];
  learnedBefore: readonly string[];
  builtThisTurn: readonly string[];
  canRetry: boolean;
};

function nextSuggestion(missing: string | undefined, support: SupportLevel, canRetry: boolean, remaining: number): Next | null {
  if (missing) {
    return {
      kind: 'practice', phrase: missing, label: `Luyện sâu: ${missing}`,
      reason: 'Luyện thêm để dễ nhớ cụm này khi nói.',
    };
  }
  const lower = lowerSupport(support);
  if (canRetry && lower !== support) {
    return {
      kind: 'retry', support: lower, label: `Lần sau thử mức ${SUPPORT_LABEL[lower]}`,
      reason: 'Bạn đã dùng đủ các cụm đã chọn trong lượt này.',
    };
  }
  if (remaining > 0) {
    return {
      kind: 'pick', label: `Học cụm khác · còn ${remaining} cụm`,
      reason: 'Thêm cách diễn đạt cho câu hỏi này.',
    };
  }
  return null;
}

/** The chunks result uses the same phrase matching as the recording checklist. */
export function chunkTurnSummary(input: SummaryInput) {
  const { chosen, transcript, support, built, joined, unitPhrases, learned, learnedBefore, builtThisTurn, canRetry } = input;
  const said = new Set(chosen.filter((phrase) => usesPhrase(transcript, phrase)));
  const patterns = new Set<string>();
  for (const phrase of said) {
    const pattern = PATTERN_BY_ID[built[phrase]?.patternId];
    if (pattern) patterns.add(pattern.cue);
  }
  const connector = joined?.connector;
  const spokenWords = ` ${transcript.toLowerCase().replace(/[^a-z]+/g, ' ')} `;
  const connectorSaid = connector && spokenWords.includes(` ${connector} `);
  const acknowledged = chosen.filter((phrase) =>
    builtThisTurn.includes(phrase) || (learned.includes(phrase) && !learnedBefore.includes(phrase)),
  );
  const topic = topicProgress(unitPhrases, learned);
  return {
    phraseLine: `${said.size}/${chosen.length} cụm`,
    patterns: [...patterns],
    connectorLine: connectorSaid ? `1 ý nối: ${connector}` : 'Chưa có ý nối',
    supportLine: `Mức hỗ trợ: ${SUPPORT_LABEL[support]}`,
    acknowledged,
    topic,
    retrySupport: lowerSupport(support),
    next: nextSuggestion(chosen.find((phrase) => !said.has(phrase)), support, canRetry, topic.total - topic.done),
  };
}

export type ChunkTurnSummary = ReturnType<typeof chunkTurnSummary>;
