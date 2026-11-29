import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Confetti } from '@/components/fun';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { ChunkTurnSummary } from '@/lib/chunks-result';
import { checkFrame, formatBand, type Band, type Level } from '@/lib/logic';
import { highlightSegments } from '@/lib/offline';
import { isPhraseSaved } from '@/lib/progress';
import { useStore } from '@/lib/store';
import { FIX_CATEGORIES, type Collocation, type Correction, type Fix, type Lesson, type TurnRequest } from '@/lib/types';

import { ChunksLearned, ChunksNext, ChunksUsed } from './chunks-result';
import { HelpLink, ReportAi, SampleNotice, SpeakButton, versionList, type VersionEntry } from './lesson';
import { Button, Card, Icon, Row, Sheet, T, Tag, type IconName } from './ui';

/** Long answers show a preview, with the whole text available in a sheet. */
const PREVIEW_WORDS = 25;
const PREVIEW_LINES = 4;
const CHUNKS_TRANSCRIPT_PREVIEW_CHARS = 35;
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export type ResultProps = {
  lessonId: string;
  lesson: Lesson;
  level: Level;
  targetBand: Band;
  nextBand: number;
  /** 1 for the first turn, 2–3 for "Nói lại". */
  attempt: number;
  /** XP this turn earned. */
  xp: number;
  transcript: string;
  correction: Correction;
  /** Phrases drawn from the answer (the learner saves them one by one). */
  collocations: Collocation[];
  chunks?: {
    summary: ChunkTurnSummary;
    topicTitle: string;
    onNext: (next: NonNullable<ChunkTurnSummary['next']>) => void;
  };
  /** "Cụm vừa bí": chosen or hinted phrases not said yet. */
  stuck: string[];
  /** Hints opened while recording this turn (0 on turns that did not use the recording screen). */
  hintsUsed: number;
  canPractice: boolean;
  onPractice: () => void;
  onExpand?: () => void;
  onReframe?: () => void;
  onPhraseSample?: () => void;
  onFreeBuild?: () => void;
  reportKind: TurnRequest['kind'];
  /** After "Nói lại": what got better since the turn before; null on the first turn. */
  compare: { gainedPhrases: string[]; gainedParts: string[]; wordDelta: number } | null;
};

/** K-01: the speaking turn is saved; the learner sees it, saves a phrase, and may study more. */
export function ResultBody(props: ResultProps) {
  const { lessonId, lesson, level, targetBand, nextBand, attempt, xp, transcript, correction, collocations, chunks } = props;
  const [phrase, setPhrase] = useState<Collocation | null>(null);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [second, setSecond] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const long = words(transcript) > PREVIEW_WORDS || Boolean(chunks && transcript.length > CHUNKS_TRANSCRIPT_PREVIEW_CHARS);
  const theme = useTheme();
  const ai = correction.source === 'ai';

  const open = (name: string) => setPhrase(collocations.find((c) => c.phrase === name) ?? null);
  const entries = versionList(correction, nextBand, targetBand);

  // One main suggestion; a second one only when asked for. The offline praise is canned text, so it
  // steps aside for a suggestion (SPEAKING.md: one praise and one thing to fix).
  const frameTip = checkFrame(transcript, lesson.part, level).find((p) => !p.done);
  const suggestions = [
    ...correction.fixes.map((f) => ({ kind: 'fix' as const, fix: f })),
    ...(frameTip ? [{ kind: 'tip' as const, tip: frameTip.tip }] : []),
  ].slice(0, 2);
  const showPraise = correction.praise && (ai || suggestions.length === 0);

  const versions = {
    entries,
    nextBand,
    ai,
    phrases: collocations.map((c) => c.phrase),
    onPhrase: open,
  };
  const missing = chunks?.summary.next?.kind === 'practice' ? chunks.summary.next.phrase : undefined;
  const sampleButton = <ExtraButton icon="book-open-variant" label="Bài mẫu" onPress={() => setSampleOpen(true)} />;
  const expandButton = props.onExpand
    ? <ExtraButton icon="arrow-expand-horizontal" label="Mở rộng câu" onPress={props.onExpand} />
    : null;
  const extraButtons = (
    <>
      {props.canPractice ? (
        <ExtraButton
          icon="puzzle"
          label={chunks ? 'Luyện sâu cụm' : 'Luyện kỹ cụm'}
          description={missing ? `Cụm còn thiếu: ${missing}` : undefined}
          onPress={props.onPractice}
        />
      ) : null}
      {props.onReframe || props.onPhraseSample ? (
        <>
          <Row style={styles.wrap}>
            {expandButton}
            {props.onReframe ? <ExtraButton icon="swap-horizontal" label="Đổi khung" onPress={props.onReframe} /> : null}
            {props.onPhraseSample ? <ExtraButton icon="text-box-outline" label="Bài mẫu từ cụm" onPress={props.onPhraseSample} /> : null}
          </Row>
          {sampleButton}
        </>
      ) : expandButton ? (
        <Row style={styles.wrap}>
          {sampleButton}
          {expandButton}
        </Row>
      ) : sampleButton}
      {props.onFreeBuild ? <ExtraButton icon="puzzle-outline" label="Ráp câu" onPress={props.onFreeBuild} /> : null}
    </>
  );

  const phrasePills = !ai && collocations.length > 0 ? (
    <View style={styles.tight}>
      <Row style={styles.wrap}>
        {collocations.map((c) => (
          <Pressable
            key={c.phrase}
            accessibilityRole="button"
            accessibilityLabel={`Xem cụm ${c.phrase}`}
            onPress={() => setPhrase(c)}
            style={[styles.pill, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <T kind={chunks ? 'bodyBold' : 'small'} color="primary" style={styles.bold}>
              {c.phrase}
            </T>
          </Pressable>
        ))}
      </Row>
    </View>
  ) : null;
  const hintCount = props.hintsUsed > 0 ? `Dùng ${props.hintsUsed} gợi ý` : null;
  const transcriptTextKind = chunks ? 'body' : 'small';

  return (
    <View style={styles.stack}>
      <Confetti />
      <Card tone="successSoft" style={[styles.banner, chunks && styles.tight]}>
        <Row>
          <Icon name="check-circle" color="success" />
          <T kind="bodyBold" color="success" style={styles.flex}>
            {attempt > 1 ? `Đã lưu lượt nói lần ${attempt}` : 'Đã lưu lượt nói'}
          </T>
          {xp > 0 ? <T kind="bodyBold" color="success">+{xp} XP</T> : null}
        </Row>
        {props.compare ? (
          <T kind={chunks ? 'body' : 'small'} color="success" numberOfLines={chunks ? 1 : undefined}>
            {compareLine(props.compare)}
          </T>
        ) : null}
        {chunks ? <ChunksLearned summary={chunks.summary} topicTitle={chunks.topicTitle} compact /> : null}
      </Card>

      {chunks ? <ChunksUsed summary={chunks.summary} /> : null}
      <Pressable
        accessibilityRole={long ? 'button' : 'text'}
        accessibilityLabel={long && chunks && hintCount
          ? `Đọc cả bài bạn đã nói. ${hintCount}`
          : long ? 'Đọc cả bài bạn đã nói' : undefined}
        disabled={!long}
        onPress={() => setTranscriptOpen(true)}
        style={chunks && long ? styles.transcriptLink : undefined}>
        <Row>
          <T kind={transcriptTextKind} color="textSecondary" numberOfLines={chunks || long ? 1 : 2} style={styles.flex}>
            <T kind={transcriptTextKind} color="textSecondary" style={styles.bold}>
              Bạn đã nói:{' '}
            </T>
            {transcript}
          </T>
          {long ? (
            <T kind={transcriptTextKind} color="primary" style={styles.bold}>
              Đọc cả bài ›
            </T>
          ) : null}
        </Row>
        {chunks && hintCount ? <T color="textSecondary">{hintCount}</T> : null}
      </Pressable>
      {!chunks && hintCount ? <T kind="small" color="textSecondary">{hintCount}</T> : null}
      <Sheet open={transcriptOpen} title="Bạn đã nói" onClose={() => setTranscriptOpen(false)}>
        <T>{transcript}</T>
      </Sheet>

      <VersionCard key={attempt} {...versions} compact={Boolean(chunks)} />
      {!ai && !chunks ? (
        <>
          <SampleNotice />
          {phrasePills}
        </>
      ) : null}

      <View style={styles.tight}>
        {showPraise ? (
          <T kind={chunks ? 'body' : 'small'} numberOfLines={chunks && suggestions.length > 0 ? 1 : 2}>
            {correction.praise}
          </T>
        ) : null}
        {suggestions.slice(0, second ? 2 : 1).map((s, i) => (
          <Suggestion key={i} item={s} compact={Boolean(chunks)} />
        ))}
        {suggestions.length > 1 && !second ? (
          <Pressable accessibilityRole="button" onPress={() => setSecond(true)} style={styles.link}>
            <T kind={chunks ? 'bodyBold' : 'small'} color="primary" style={styles.bold}>
              Xem góp ý thứ hai ›
            </T>
          </Pressable>
        ) : null}
      </View>

      {chunks && !ai ? (
        <>
          <SampleNotice />
          {phrasePills}
        </>
      ) : null}

      {chunks?.summary.next ? <ChunksNext next={chunks.summary.next} onNext={chunks.onNext} /> : null}
      <View style={styles.tight}>
        <T kind={chunks ? 'bodyBold' : 'caption'} color="textSecondary">Học thêm</T>
        {chunks ? extraButtons : <Row style={props.onFreeBuild ? styles.wrap : undefined}>{extraButtons}</Row>}
        {!chunks && props.canPractice && props.stuck.length > 0 ? (
          <T kind="small" color="textSecondary">
            Luyện kỹ cụm · cụm vừa bí: {props.stuck.slice(0, 2).join(', ')}
          </T>
        ) : null}
      </View>

      {ai ? <ReportAi lessonId={lessonId} kind={props.reportKind} aiText={reportText(correction)} /> : null}

      <SampleSheet open={sampleOpen} lesson={lesson} targetBand={targetBand} onClose={() => setSampleOpen(false)} />
      <PhraseSheet lessonId={lessonId} phrase={phrase} onClose={() => setPhrase(null)} />
    </View>
  );
}

/** The topic model answers (easy, and stronger for band 6+), opened from Học thêm only. */
export function SampleSheet({ open, lesson, targetBand, onClose }: { open: boolean; lesson: Lesson; targetBand: Band; onClose: () => void }) {
  return (
    <Sheet open={open} title="Bài mẫu" onClose={onClose}>
      <T kind="small" color="textSecondary">
        Đọc để lấy ý, rồi lần sau trả lời theo cách của bạn. Không cần giống bài mẫu.
      </T>
      <Card>
        <Row style={styles.between}>
          <Tag label="Mẫu dễ · khoảng 5.5" tone="success" />
          <SpeakButton text={lesson.sample.simple} />
        </Row>
        <T>{lesson.sample.simple}</T>
      </Card>
      {targetBand >= 6 ? (
        <Card>
          <Row style={styles.between}>
            <Tag label="Mẫu nâng cao · khoảng 7.0" />
            <SpeakButton text={lesson.sample.strong} />
          </Row>
          <T>{lesson.sample.strong}</T>
        </Card>
      ) : null}
    </Sheet>
  );
}

/** "So với lần trước: dùng thêm … · có thêm … · dài hơn N từ": gains only, never a drop or a penalty. */
export function compareLine(c: { gainedPhrases: string[]; gainedParts: string[]; wordDelta: number }): string {
  const bits = [
    ...(c.gainedPhrases.length > 0 ? [`dùng thêm ${c.gainedPhrases.join(', ')}`] : []),
    ...(c.gainedParts.length > 0 ? [`có thêm ${c.gainedParts.join(', ')}`] : []),
    ...(c.wordDelta > 0 ? [`dài hơn ${c.wordDelta} từ`] : []),
  ];
  return bits.length > 0 ? `So với lần trước: ${bits.join(' · ')}` : 'Lần này giống lần trước, thử theo mục tiêu nhé.';
}

const reportText = (c: Correction) =>
  [c.praise, c.natural, c.nextStep, c.target, ...c.fixes.map((f) => `${f.wrong} → ${f.right}: ${f.why}`)].join('\n');

/** One card, tabs "Bản tự nhiên" | "Bản nâng cấp · 6.0"; the far goal stays folded until asked for. */
function VersionCard({
  entries,
  nextBand,
  ai,
  phrases,
  onPhrase,
  compact = false,
}: {
  entries: VersionEntry[];
  nextBand: number;
  ai: boolean;
  phrases: string[];
  onPhrase: (phrase: string) => void;
  compact?: boolean;
}) {
  const theme = useTheme();
  const [showLater, setShowLater] = useState(false);
  const [at, setAt] = useState(0);
  const later = entries.filter((e) => e.later);
  const tabs = entries.filter((e) => !e.later || showLater);
  const tab = tabs[Math.min(at, tabs.length - 1)];
  const label = (e: VersionEntry, i: number) => (!ai ? e.short : i === 0 ? 'Bản tự nhiên' : e.later ? e.short : `Bản nâng cấp · ${formatBand(nextBand)}`);
  const long = words(tab.text) > PREVIEW_WORDS;
  const segments = ai ? highlightSegments(tab.text, phrases) : [{ text: tab.text }];

  return (
    <Card style={compact ? [styles.banner, styles.tight] : undefined}>
      {tabs.length > 1 ? (
        <View accessibilityRole="tablist" style={[styles.segments, compact && styles.compactSegments, { backgroundColor: theme.backgroundElement }]}>
          {tabs.map((e, i) => (
            <Pressable
              key={e.label}
              accessibilityRole="tab"
              accessibilityLabel={label(e, i)}
              accessibilityState={{ selected: i === at }}
              onPress={() => setAt(i)}
              style={[styles.segment, i === at && { backgroundColor: theme.card }]}>
              <T kind={compact ? 'bodyBold' : 'small'} color={i === at ? 'primary' : 'textSecondary'} style={[styles.bold, styles.centerText]}>
                {label(e, i)}
              </T>
            </Pressable>
          ))}
        </View>
      ) : (
        compact ? <T kind="bodyBold" color="primary">{tab.label}</T> : <Tag label={tab.label} tone={tab.tone} />
      )}
      <T numberOfLines={compact ? 3 : long ? PREVIEW_LINES : undefined}>
        {segments.map((s, i) =>
          s.phrase ? (
            <T
              key={i}
              accessibilityRole="button"
              accessibilityLabel={`Xem cụm ${s.phrase}`}
              onPress={() => onPhrase(s.phrase!)}
              style={[styles.mark, { backgroundColor: theme.successSoft, color: theme.success }]}>
              {s.text}
            </T>
          ) : (
            s.text
          ),
        )}
      </T>
      {!compact && ai && segments.some((s) => s.phrase) ? (
        <T kind="small" color="textSecondary">
          Chạm cụm tô màu để xem và lưu
        </T>
      ) : null}
      <Row style={compact ? styles.versionActions : styles.between}>
        <View style={styles.flex}>
          {later.length > 0 && !showLater ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                setShowLater(true);
                setAt(tabs.length);
              }}
              style={styles.link}>
              <T kind="small" color="primary" style={styles.bold}>
                ▸ Xem {later[0].label.split(' · ')[0].toLowerCase().replace('bài mẫu', 'mẫu')}
              </T>
            </Pressable>
          ) : null}
        </View>
        {long || (compact && tab.text.length > 100) ? (
          <HelpLink label="Đọc cả bài" title={tab.label} icon="text-box-outline">
            <SpeakButton text={tab.text} />
            <T>{tab.text}</T>
          </HelpLink>
        ) : null}
        <SpeakButton text={tab.text} />
      </Row>
    </Card>
  );
}

function Suggestion({ item, compact = false }: { item: { kind: 'fix'; fix: Fix } | { kind: 'tip'; tip: string }; compact?: boolean }) {
  const theme = useTheme();
  if (item.kind === 'tip') {
    return (
      <View style={[styles.suggest, { borderLeftColor: theme.primary }]}>
        <T kind="bodyBold" numberOfLines={compact ? 2 : undefined}>Lần sau thử: {item.tip}</T>
      </View>
    );
  }
  const { fix } = item;
  return (
    <View style={[styles.suggest, { borderLeftColor: theme.warning }]}>
      <Row style={styles.wrap}>
        <T kind="bodyBold" numberOfLines={compact ? 2 : undefined} style={compact ? styles.fullWidth : undefined}>
          Thử: <T kind="bodyBold" color="textSecondary" style={styles.strike}>{fix.wrong}</T> → {fix.right}
        </T>
        {!compact && fix.category && fix.category !== 'other' ? <Tag label={FIX_CATEGORIES[fix.category]} tone="warning" /> : null}
      </Row>
      <T kind={compact ? 'body' : 'small'} color="textSecondary">{fix.why}</T>
    </View>
  );
}

function ExtraButton({ icon, label, description, onPress }: {
  icon: IconName;
  label: string;
  description?: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  const title = <T kind="bodyBold" color="primary">{label}</T>;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.extra, { borderColor: theme.border, backgroundColor: theme.card, opacity: pressed ? 0.85 : 1 }]}>
      <Row style={styles.tightRow}>
        <Icon name={icon} size="sm" color="primary" />
        {description ? (
          <View style={styles.flex}>
            {title}
            <T color="textSecondary">{description}</T>
          </View>
        ) : title}
      </Row>
    </Pressable>
  );
}

/** K-02: one phrase, with meaning and example, saved to the notebook on request. */
export function PhraseSheet({ lessonId, phrase, onClose }: { lessonId: string; phrase: Collocation | null; onClose: () => void }) {
  const saved = useStore((s) => (phrase ? isPhraseSaved(s, lessonId, phrase.phrase) : false));
  const savePhrase = useStore((s) => s.savePhrase);
  return (
    <Sheet open={phrase !== null} title={phrase?.phrase ?? ''} onClose={onClose}>
      {phrase ? (
        <>
          <Row style={styles.between}>
            <T style={styles.flex}>{phrase.meaning}</T>
            <SpeakButton text={phrase.phrase} />
          </Row>
          <Card tone="backgroundElement">
            <T>
              {highlightSegments(phrase.example, [phrase.phrase]).map((s, i) =>
                s.phrase ? (
                  <T key={i} kind="bodyBold">
                    {s.text}
                  </T>
                ) : (
                  s.text
                ),
              )}
            </T>
            <Row style={styles.end}>
              <SpeakButton text={phrase.example} label="Nghe câu" />
            </Row>
          </Card>
          {phrase.fromYou ? (
            <T kind="small" color="textSecondary">
              Từ ý của bạn: “{phrase.fromYou}”
            </T>
          ) : null}
          <Button
            label={saved ? 'Đã lưu' : 'Lưu vào sổ tay'}
            icon={saved ? 'check' : 'bookmark-plus-outline'}
            disabled={saved}
            onPress={() => savePhrase(lessonId, phrase)}
          />
        </>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  stack: { gap: Spacing.two },
  flex: { flex: 1 },
  fullWidth: { width: '100%' },
  between: { justifyContent: 'space-between' },
  end: { justifyContent: 'flex-end' },
  wrap: { flexWrap: 'wrap' },
  tight: { gap: Spacing.one },
  tightRow: { gap: Spacing.one },
  bold: { fontWeight: '700' },
  centerText: { textAlign: 'center' },
  banner: { paddingVertical: Spacing.two },
  link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  transcriptLink: { minHeight: 48, justifyContent: 'center' },
  mark: { borderRadius: 4, fontWeight: '700' },
  strike: { textDecorationLine: 'line-through' },
  suggest: { borderLeftWidth: 3, paddingLeft: Spacing.three, gap: Spacing.half },
  pill: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, minHeight: 48, justifyContent: 'center' },
  extra: { borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, minHeight: 48, justifyContent: 'center', gap: Spacing.half },
  segments: { flexDirection: 'row', borderRadius: Radius.md, padding: Spacing.one, gap: Spacing.one },
  compactSegments: { paddingVertical: 0 },
  segment: { flex: 1, minHeight: 48, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.one },
  versionActions: { minHeight: 48, justifyContent: 'space-between' },
});
