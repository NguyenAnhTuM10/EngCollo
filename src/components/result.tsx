import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Confetti } from '@/components/fun';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { checkFrame, formatBand, type Band, type Level } from '@/lib/logic';
import { highlightSegments } from '@/lib/offline';
import { isPhraseSaved } from '@/lib/progress';
import type { ChunksStep, ChunksSummary } from '@/lib/sentence';
import { useStore } from '@/lib/store';
import { FIX_CATEGORIES, type Collocation, type Correction, type Fix, type Lesson, type LessonMode, type TurnRequest } from '@/lib/types';

import { HelpLink, ReportAi, SampleNotice, SpeakButton, versionList, type VersionEntry } from './lesson';
import { Button, Card, Icon, Row, Sheet, T, Tag, type IconName } from './ui';

/** Texts longer than this show a preview; the whole text opens in a sheet, so the screen never scrolls. */
const PREVIEW_WORDS = 25;
const PREVIEW_LINES = 4;
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

export type ResultProps = {
  chunks?: { summary: ChunksSummary; title: string; next: ChunksStep | null; onNext: () => void };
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
  mode: LessonMode;
  chosen: string[];
  /** "Cụm vừa bí": chosen or hinted phrases not said yet. */
  stuck: string[];
  /** Hints opened while recording this turn (0 on turns that did not use the recording screen). */
  hintsUsed: number;
  canPractice: boolean;
  onPractice: () => void;
  reportKind: TurnRequest['kind'];
  /** After "Nói lại": what got better since the turn before; null on the first turn. */
  compare: { gainedPhrases: string[]; gainedParts: string[]; wordDelta: number } | null;
};

/** K-01: the speaking turn is saved; the learner sees it, saves a phrase, and may study more. */
export function ResultBody(props: ResultProps) {
  const { lessonId, lesson, level, targetBand, nextBand, attempt, xp, transcript, correction, collocations, mode, chosen } = props;
  const [phrase, setPhrase] = useState<Collocation | null>(null);
  const [sampleOpen, setSampleOpen] = useState(false);
  const [details, setDetails] = useState(false);
  const [second, setSecond] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);
  const long = words(transcript) > 25;
  const theme = useTheme();
  const ai = correction.source === 'ai';

  const open = (name: string) => setPhrase(collocations.find((c) => c.phrase === name) ?? null);
  const entries = versionList(correction, nextBand, targetBand);

  // One main suggestion; a second one only when asked for. The offline praise is canned text, so it
  // steps aside for a suggestion (SPEAKING.md: one praise and one thing to fix, no page scroll).
  const frameTip = checkFrame(transcript, lesson.part, level).find((p) => !p.done);
  const suggestions = [
    ...correction.fixes.map((f) => ({ kind: 'fix' as const, fix: f })),
    ...(frameTip ? [{ kind: 'tip' as const, tip: frameTip.tip }] : []),
  ].slice(0, 2);

  const saved = (
    <Card tone="successSoft" style={styles.banner}>
      <Row>
        <Icon name="check-circle" color="success" />
        <T kind="bodyBold" color="success" style={styles.flex}>
          {attempt > 1 ? `Đã lưu lượt nói lần ${attempt}` : 'Đã lưu lượt nói'}
        </T>
        <T kind="bodyBold" color="success">+{xp} XP</T>
      </Row>
      {props.compare ? <T kind={props.chunks ? 'body' : 'small'} color="success">{compareLine(props.compare)}</T> : null}
    </Card>
  );

  if (props.chunks && !details) {
    const { summary, title, next, onNext } = props.chunks;
    return (
      <View style={styles.stack}>
        <Confetti />
        {saved}
        <Card style={styles.summary}>
          <T kind="bodyBold">Bạn đã dùng</T>
          <Row style={styles.wrap}>
            <T kind="bodyBold" color="primary">{summary.used.length}/{summary.total} cụm</T>
            <T>{summary.connector ? `1 ý nối: ${summary.connector}` : 'Chưa có ý nối'}</T>
          </Row>
          {summary.patterns.length ? <T>Khung: {summary.patterns.join(' · ')}</T> : null}
          {summary.supportLabel ? <T>Mức hỗ trợ: {summary.supportLabel}</T> : null}
        </Card>
        {summary.learnedNow.length ? (
          <View>
            <T>Bạn đã học xong {summary.learnedNow.length} cụm: {summary.learnedNow.join(', ')}</T>
            <T kind="bodyBold" color="success">{title}: {summary.topic.done}/{summary.topic.total} cụm</T>
          </View>
        ) : null}
        {attempt === 1 ? (
          <View>
            <T kind="bodyBold">{entries[0].label}</T>
            <T numberOfLines={2}>{entries[0].text}</T>
          </View>
        ) : null}
        {suggestions[0]?.kind === 'fix' ? (
          <T kind="bodyBold" numberOfLines={2}>Thử: {suggestions[0].fix.wrong} → {suggestions[0].fix.right}</T>
        ) : suggestions[0] ? <Suggestion item={suggestions[0]} /> : <T numberOfLines={2}>{correction.praise}</T>}
        {next ? (
          <Card tone="primarySoft" style={styles.summary}>
            <T kind="bodyBold">Tiếp theo</T>
            <T>{next.text}</T>
            <Pressable accessibilityRole="button" style={styles.link} onPress={onNext}>
              <T kind="bodyBold" color="primary">Học tiếp</T>
            </Pressable>
          </Card>
        ) : null}
        <Button label="Xem chi tiết lượt nói" variant="ghost" onPress={() => setDetails(true)} />
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <Confetti />
      {saved}
      {props.chunks ? <Button label="Về tổng kết" variant="ghost" onPress={() => setDetails(false)} /> : null}

      <Pressable
        accessibilityRole={long ? 'button' : 'text'}
        accessibilityLabel={long ? 'Đọc cả bài bạn đã nói' : undefined}
        disabled={!long}
        onPress={() => setTranscriptOpen(true)}>
        <Row>
          <T kind="small" color="textSecondary" numberOfLines={long ? 1 : 2} style={styles.flex}>
            <T kind="small" color="textSecondary" style={styles.bold}>
              Bạn đã nói:{' '}
            </T>
            {transcript}
          </T>
          {long ? (
            <T kind="small" color="primary" style={styles.bold}>
              Đọc cả bài ›
            </T>
          ) : null}
        </Row>
      </Pressable>
      {props.hintsUsed > 0 ? (
        <T kind="small" color="textSecondary">
          Dùng {props.hintsUsed} gợi ý
        </T>
      ) : null}
      <Sheet open={transcriptOpen} title="Bạn đã nói" onClose={() => setTranscriptOpen(false)}>
        <T>{transcript}</T>
      </Sheet>

      <VersionCard
        key={attempt}
        entries={entries}
        nextBand={nextBand}
        ai={ai}
        phrases={collocations.map((c) => c.phrase)}
        onPhrase={open}
      />
      {!ai ? (
        <>
          <SampleNotice />
          {collocations.length > 0 ? (
            <View style={styles.tight}>
              <Row style={styles.wrap}>
                {collocations.map((c) => (
                  <Pressable
                    key={c.phrase}
                    accessibilityRole="button"
                    accessibilityLabel={`Xem cụm ${c.phrase}`}
                    onPress={() => setPhrase(c)}
                    style={[styles.pill, { backgroundColor: theme.card, borderColor: theme.border }]}>
                    <T kind="small" color="primary" style={styles.bold}>
                      {c.phrase}
                    </T>
                  </Pressable>
                ))}
              </Row>
            </View>
          ) : null}
        </>
      ) : null}

      <View style={styles.tight}>
        {correction.praise && (ai || suggestions.length === 0) ? (
          <T kind="small" numberOfLines={2}>
            {correction.praise}
          </T>
        ) : null}
        {suggestions.slice(0, second ? 2 : 1).map((s, i) => (
          <Suggestion key={i} item={s} />
        ))}
        {suggestions.length > 1 && !second ? (
          <Pressable accessibilityRole="button" onPress={() => setSecond(true)} style={styles.link}>
            <T kind="small" color="primary" style={styles.bold}>
              Xem góp ý thứ hai ›
            </T>
          </Pressable>
        ) : null}
      </View>

      {mode === 'chunks' && chosen.length > 0 ? <ChosenLine chosen={chosen} text={transcript} /> : null}

      <View style={styles.tight}>
        <T kind="caption" color="textSecondary">
          Học thêm
        </T>
        <Row>
          {props.canPractice ? (
            <ExtraButton
              icon="puzzle"
              label="Luyện kỹ cụm"
              onPress={props.onPractice}
            />
          ) : null}
          <ExtraButton icon="book-open-variant" label="Bài mẫu" onPress={() => setSampleOpen(true)} />
        </Row>
        {props.canPractice && props.stuck.length > 0 ? (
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
}: {
  entries: VersionEntry[];
  nextBand: number;
  ai: boolean;
  phrases: string[];
  onPhrase: (phrase: string) => void;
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
    <Card>
      {tabs.length > 1 ? (
        <View accessibilityRole="tablist" style={[styles.segments, { backgroundColor: theme.backgroundElement }]}>
          {tabs.map((e, i) => (
            <Pressable
              key={e.label}
              accessibilityRole="tab"
              accessibilityLabel={label(e, i)}
              accessibilityState={{ selected: i === at }}
              onPress={() => setAt(i)}
              style={[styles.segment, i === at && { backgroundColor: theme.card }]}>
              <T kind="small" color={i === at ? 'primary' : 'textSecondary'} style={[styles.bold, styles.centerText]}>
                {label(e, i)}
              </T>
            </Pressable>
          ))}
        </View>
      ) : (
        <Tag label={tab.label} tone={tab.tone} />
      )}
      <T numberOfLines={long ? PREVIEW_LINES : undefined}>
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
      {ai && segments.some((s) => s.phrase) ? (
        <T kind="small" color="textSecondary">
          Chạm cụm tô màu để xem và lưu
        </T>
      ) : null}
      <Row style={styles.between}>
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
        {long ? (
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

function Suggestion({ item }: { item: { kind: 'fix'; fix: Fix } | { kind: 'tip'; tip: string } }) {
  const theme = useTheme();
  if (item.kind === 'tip') {
    return (
      <View style={[styles.suggest, { borderLeftColor: theme.primary }]}>
        <T kind="bodyBold">Lần sau thử: {item.tip}</T>
      </View>
    );
  }
  const { fix } = item;
  return (
    <View style={[styles.suggest, { borderLeftColor: theme.warning }]}>
      <Row style={styles.wrap}>
        <T kind="bodyBold">
          Thử: <T kind="bodyBold" color="textSecondary" style={styles.strike}>{fix.wrong}</T> → {fix.right}
        </T>
        {fix.category && fix.category !== 'other' ? <Tag label={FIX_CATEGORIES[fix.category]} tone="warning" /> : null}
      </Row>
      <T kind="small" color="textSecondary">
        {fix.why}
      </T>
    </View>
  );
}

/** Chunks mode: which chosen phrases made it into the answer. */
function ChosenLine({ chosen, text }: { chosen: string[]; text: string }) {
  const theme = useTheme();
  return (
    <Row style={styles.wrap}>
      {chosen.map((p) => {
        const used = highlightSegments(text, [p]).some((s) => s.phrase);
        return (
          <Row key={p} style={styles.tightRow}>
            <Icon name={used ? 'check-circle' : 'circle-outline'} size="sm" color={used ? 'success' : 'textSecondary'} />
            <T kind="small" style={{ color: used ? theme.success : theme.textSecondary }}>
              {p}
            </T>
          </Row>
        );
      })}
    </Row>
  );
}

function ExtraButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.extra, { borderColor: theme.border, backgroundColor: theme.card, opacity: pressed ? 0.85 : 1 }]}>
      <Row style={styles.tightRow}>
        <Icon name={icon} size="sm" color="primary" />
        <T kind="bodyBold" color="primary">
          {label}
        </T>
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
  between: { justifyContent: 'space-between' },
  end: { justifyContent: 'flex-end' },
  wrap: { flexWrap: 'wrap' },
  tight: { gap: Spacing.one },
  tightRow: { gap: Spacing.one },
  bold: { fontWeight: '700' },
  centerText: { textAlign: 'center' },
  banner: { paddingVertical: Spacing.two },
  summary: { paddingVertical: Spacing.two, gap: Spacing.half },
  link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  mark: { borderRadius: 4, fontWeight: '700' },
  strike: { textDecorationLine: 'line-through' },
  suggest: { borderLeftWidth: 3, paddingLeft: Spacing.three, gap: Spacing.half },
  pill: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, minHeight: 48, justifyContent: 'center' },
  extra: { borderWidth: 1.5, borderRadius: Radius.md, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, minHeight: 48, justifyContent: 'center', gap: Spacing.half },
  segments: { flexDirection: 'row', borderRadius: Radius.md, padding: Spacing.one, gap: Spacing.one },
  segment: { flex: 1, minHeight: 48, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.one },
});
