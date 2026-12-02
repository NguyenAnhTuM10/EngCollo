import * as Speech from 'expo-speech';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Radius, softShadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { EXPECT, formatBand, type Band, type FramePart, type Level } from '@/lib/logic';
import { usesPhrase } from '@/lib/offline';
import type { phrasePickerGroups, topicProgress } from '@/lib/sentence';
import { sendReport, REPORT_REASONS, type ReportReason } from '@/services/reports';
import { LIMITS } from '@shared/api';
import { FIX_CATEGORIES, type TurnRequest, type BankPhrase, type Collocation, type Correction, type Fix, type Lesson } from '@/lib/types';
import { dictationAvailable, useDictation, type Heard } from '@/lib/voice';

import { Button, Card, Icon, ProgressBar, Row, Sheet, T, Tag, type IconName } from './ui';

/** Reads English aloud; `rate` 0.5 is the slow version for listening exercises. */
export function speak(text: string, rate = 0.95) {
  Speech.stop();
  Speech.speak(text, { language: 'en-US', rate });
}

export function SpeakButton({ text, label = 'Nghe', disabled = false }: { text: string; label?: string; disabled?: boolean }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => speak(text)}
      hitSlop={8}
      style={[styles.speak, { backgroundColor: theme.backgroundElement, opacity: disabled ? 0.5 : 1 }]}>
      <Row style={styles.tight}>
        <Icon name="volume-high" size="sm" color="primary" />
        <T kind="small" color="primary" style={styles.bold}>
          {label}
        </T>
      </Row>
    </Pressable>
  );
}

export function AnswerInput({
  value,
  onChange,
  placeholder,
  lines = 4,
}: {
  value: string;
  onChange: (text: string) => void;
  placeholder: string;
  lines?: number;
}) {
  const theme = useTheme();
  const canDictate = dictationAvailable();
  const { listening, heard, error, start, stop } = useDictation(onChange);
  return (
    <View style={{ gap: Spacing.two }}>
      <TextInput
        accessibilityLabel="Câu trả lời của bạn"
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        multiline
        maxLength={LIMITS.answer}
        autoCapitalize="sentences"
        textAlignVertical="top"
        style={[
          styles.input,
          {
            minHeight: lines * 24 + 28,
            // A long talk scrolls inside the box instead of pushing the screen down.
            maxHeight: (lines + 3) * 24 + 28,
            color: theme.text,
            backgroundColor: theme.card,
            borderColor: listening ? theme.primary : theme.border,
          },
        ]}
      />
      {canDictate ? (
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={listening ? 'Dừng thu âm' : 'Bấm để nói câu trả lời'}
            accessibilityState={{ selected: listening }}
            onPress={() => (listening ? stop() : start(value))}
            style={({ pressed }) => [
              styles.mic,
              {
                backgroundColor: listening ? theme.primary : theme.primarySoft,
                borderColor: theme.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}>
            <Row style={styles.tight}>
              <Icon name={listening ? 'stop-circle' : 'microphone'} color={listening ? 'onPrimary' : 'primary'} />
              <T kind="bodyBold" color={listening ? 'onPrimary' : 'primary'}>
                {listening ? 'Đang nghe… bấm để dừng' : value.trim() ? 'Nói tiếp' : 'Bấm để nói'}
              </T>
            </Row>
          </Pressable>
          {error ? (
            <T kind="small" color="warning">
              {error}
            </T>
          ) : listening ? (
            <ListeningStatus heard={heard} />
          ) : (
            <T kind="small" color="textSecondary">
              Nói hoặc gõ, rồi sửa chữ trước khi gửi.
            </T>
          )}
        </>
      ) : (
        <T kind="small" color="textSecondary">
          Gõ, hoặc bấm micro trên bàn phím để nói.
        </T>
      )}
    </View>
  );
}

function ListeningStatus({ heard }: { heard: Heard }) {
  switch (heard) {
    case 'waiting':
      return (
        <T kind="small" color="textSecondary" accessibilityLiveRegion="polite">
          ● Micro đã bật. Bạn bắt đầu nói nhé.
        </T>
      );
    case 'silent':
      return (
        <T kind="small" color="warning" accessibilityLiveRegion="polite">
          ● Chưa nhận được âm thanh nào từ micro. Có thể máy đang dùng nhầm micro hoặc micro đang tắt tiếng. Bạn kiểm
          tra micro trong cài đặt trình duyệt hoặc máy, rồi bấm nói lại.
        </T>
      );
    case 'sound':
      return (
        <T kind="small" color="success" accessibilityLiveRegion="polite">
          ● Đang nghe thấy âm thanh… chữ sẽ hiện ra ngay khi nhận ra từ.
        </T>
      );
    case 'words':
      return (
        <T kind="small" color="success" accessibilityLiveRegion="polite">
          ● Đang nhận giọng nói. Cứ nói thoải mái, ngập ngừng cũng không sao.
        </T>
      );
  }
}

/** A small link that opens optional help in a bottom sheet, so the task itself never moves. */
export function HelpLink({
  label,
  title,
  icon = 'lightbulb-on-outline',
  children,
}: {
  label: string;
  title: string;
  icon?: IconName;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => setOpen(true)} hitSlop={8} style={styles.link}>
        <Row style={styles.tight}>
          <Icon name={icon} size="sm" color="primary" />
          <T kind="small" color="primary" style={styles.bold}>
            {label}
          </T>
        </Row>
      </Pressable>
      <Sheet open={open} title={title} onClose={() => setOpen(false)}>
        {children}
      </Sheet>
    </>
  );
}

export type VersionEntry = { label: string; short: string; text: string; tone: 'success' | 'primary'; later?: boolean };

/**
 * The model versions to show, without duplicates.
 * AI: natural → next step (about one band up) → the learner's goal, which stays folded ("later") when
 * it is further away than the next step, so an A2–B1 learner is not hit with a band-7 answer first.
 * Sample (no AI): model answers, named as such so nobody mistakes them for a correction.
 */
export function versionList(
  v: { source?: Correction['source']; natural: string; nextStep?: string; target: string },
  nextBand: number,
  targetBand: number,
): VersionEntry[] {
  const nextStep = v.nextStep ?? v.target;
  if (v.source === 'sample') {
    const texts = [...new Set([v.natural, nextStep, v.target])];
    if (texts.length === 1) return [{ label: 'Bài mẫu', short: 'Bài mẫu', text: texts[0], tone: 'success' }];
    return [
      { label: 'Bài mẫu dễ · khoảng 5.5', short: 'Mẫu dễ', text: texts[0], tone: 'success' },
      { label: 'Bài mẫu nâng cao · khoảng 7.0', short: 'Mẫu khó', text: texts[1], tone: 'primary', later: nextStep === v.natural },
    ];
  }
  const list: VersionEntry[] = [{ label: 'Bản tự nhiên', short: 'Tự nhiên', text: v.natural, tone: 'success' }];
  if (nextStep !== v.natural) {
    list.push({ label: `Bước tiếp theo · khoảng ${formatBand(nextBand)}`, short: `Bước tiếp ${formatBand(nextBand)}`, text: nextStep, tone: 'primary' });
  }
  if (targetBand > nextBand && v.target !== nextStep && v.target !== v.natural) {
    list.push({ label: `Mục tiêu band ${formatBand(targetBand)}`, short: `Mục tiêu ${formatBand(targetBand)}`, text: v.target, tone: 'primary', later: true });
  }
  return list;
}

export function SampleNotice() {
  return (
    <Row style={styles.alignStart}>
      <Icon name="information-outline" size="sm" color="warning" />
      <T kind="small" color="warning" style={styles.grow}>
        Chưa có AI: đây là bài mẫu để so sánh, chưa phải bản sửa câu của bạn.
      </T>
    </Row>
  );
}

/** Long texts (Part 2 talks) show a preview; the whole text opens in a sheet, so the screen never scrolls. */
const PREVIEW_WORDS = 70;
const PREVIEW_LINES = 6;

export function VersionCards({ entries }: { entries: VersionEntry[] }) {
  const [showLater, setShowLater] = useState(false);
  const later = entries.filter((e) => e.later);
  return (
    <>
      {entries
        .filter((e) => !e.later || showLater)
        .map((e) => (
          <Card key={e.label}>
            <Row style={styles.between}>
              <Tag label={e.label} tone={e.tone} />
              <SpeakButton text={e.text} />
            </Row>
            <T>{e.text}</T>
          </Card>
        ))}
      {later.length > 0 && !showLater ? (
        <Pressable accessibilityRole="button" onPress={() => setShowLater(true)} hitSlop={8}>
          <T kind="small" color="primary" style={styles.bold}>
            ▸ Xem {later[0].label.toLowerCase()} (để dành cho sau, chưa cần nói được ngay)
          </T>
        </Pressable>
      ) : null}
    </>
  );
}

/**
 * One card, one text at a time: "Của bạn" | "Tự nhiên" | "Bước tiếp" | "Mục tiêu". Opens on the
 * natural version; the learner flips tabs to compare instead of scrolling past stacked cards.
 */
export function VersionTabs({ yours, entries }: { yours: string; entries: VersionEntry[] }) {
  const theme = useTheme();
  const tabs = [{ label: 'Câu của bạn', short: 'Của bạn', text: yours, tone: 'neutral' as const, later: false }, ...entries];
  const [at, setAt] = useState(tabs.length > 1 ? 1 : 0);
  const tab = tabs[Math.min(at, tabs.length - 1)];
  const long = tab.text.trim().split(/\s+/).length > PREVIEW_WORDS;
  return (
    <Card>
      <View accessibilityRole="tablist" style={[styles.segments, { backgroundColor: theme.backgroundElement }]}>
        {tabs.map((t, i) => {
          const active = i === at;
          return (
            <Pressable
              key={t.label}
              accessibilityRole="tab"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: active }}
              onPress={() => setAt(i)}
              style={[styles.segment, active && { backgroundColor: theme.card, boxShadow: softShadow(theme.shadow) }]}>
              <T kind="small" color={active ? 'primary' : 'textSecondary'} style={[styles.bold, styles.centerText]}>
                {t.short}
              </T>
            </Pressable>
          );
        })}
      </View>
      <Row style={styles.between}>
        <Tag label={tab.label} tone={tab.tone} />
        {at > 0 ? <SpeakButton text={tab.text} /> : null}
      </Row>
      <T color={at === 0 ? 'textSecondary' : 'text'} numberOfLines={long ? PREVIEW_LINES : undefined}>
        {tab.text}
      </T>
      {long ? (
        <HelpLink label="Đọc cả bài" title={tab.label} icon="text-box-outline">
          {at > 0 ? <SpeakButton text={tab.text} /> : null}
          <T>{tab.text}</T>
        </HelpLink>
      ) : null}
      {tab.later ? (
        <T kind="small" color="textSecondary">
          Để dành cho sau, chưa cần nói được ngay.
        </T>
      ) : null}
    </Card>
  );
}

/** Praise first, then the versions as tabs. Fixes go on their own screen unless `showFixes`. */
export function Versions({
  yours,
  correction,
  nextBand,
  band,
  report,
  showFixes = false,
}: {
  yours: string;
  correction: Correction;
  nextBand: number;
  band: Band;
  /** Where this feedback came from, so an AI answer can be reported (Google Play policy). */
  report?: { lessonId: string; kind: TurnRequest['kind'] };
  showFixes?: boolean;
}) {
  return (
    <View style={{ gap: Spacing.three }}>
      {correction.source === 'sample' ? <SampleNotice /> : null}

      <Card tone="successSoft">
        <Row style={styles.alignStart}>
          <Icon name="hand-clap" color="success" />
          <T kind="body" color="success" style={styles.grow}>
            {correction.praise}
          </T>
        </Row>
      </Card>

      <VersionTabs yours={yours} entries={versionList(correction, nextBand, band)} />

      {showFixes ? <FixList fixes={correction.fixes} /> : null}

      {correction.source === 'ai' && report ? (
        <ReportAi
          lessonId={report.lessonId}
          kind={report.kind}
          aiText={[
            correction.praise,
            correction.natural,
            correction.nextStep,
            correction.target,
            ...correction.fixes.map((f) => `${f.wrong} → ${f.right}: ${f.why}`),
          ].join('\n')}
        />
      ) : null}
    </View>
  );
}

/** Lets the learner flag an AI answer as wrong or inappropriate, right where it appears. */
export function ReportAi({ lessonId, kind, aiText }: { lessonId: string; kind: TurnRequest['kind']; aiText: string }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  const send = async (reason: ReportReason) => {
    setState('sending');
    try {
      await sendReport({ lessonId, kind, reason, aiText });
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  if (state === 'sent') {
    return (
      <Row style={styles.center}>
        <Icon name="check-circle-outline" size="sm" color="success" />
        <T kind="small" color="success">
          Đã gửi báo cáo. Cảm ơn bạn đã giúp EngCollo tốt hơn.
        </T>
      </Row>
    );
  }
  if (!open) {
    return <Button label="Báo cáo câu trả lời này" variant="ghost" icon="flag-outline" onPress={() => setOpen(true)} />;
  }
  return (
    <Card tone="backgroundElement">
      <T kind="bodyBold">Câu trả lời của AI có vấn đề gì?</T>
      {REPORT_REASONS.map((r) => (
        <Button key={r.value} label={r.label} variant="secondary" disabled={state === 'sending'} onPress={() => send(r.value)} />
      ))}
      {state === 'failed' ? (
        <T kind="small" color="warning" accessibilityLiveRegion="polite">
          Chưa gửi được (có thể do mất mạng). Bạn thử lại nhé.
        </T>
      ) : null}
      <Button label="Huỷ" variant="ghost" onPress={() => setOpen(false)} />
    </Card>
  );
}

/** Idea notes are saved this long after the last keystroke. */
const SAVE_DELAY_MS = 400;

/**
 * N-01: a few idea notes before speaking. Part 2 adds the cue card points and an optional one-minute
 * preparation timer above the same single box. Saves as the learner types and when the screen is left.
 */
export function IdeasNotes({
  part,
  bullets,
  level,
  initial,
  onSave,
}: {
  part: 1 | 2 | 3;
  bullets: string[];
  level: Level;
  initial: string;
  onSave: (text: string) => void;
}) {
  const theme = useTheme();
  const [text, setText] = useState(initial);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>(initial ? 'saved' : 'idle');
  const latest = useRef(initial);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const save = useRef(onSave);
  useEffect(() => {
    save.current = onSave;
  });

  const flush = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!dirty.current) return;
    dirty.current = false;
    save.current(latest.current);
    setStatus('saved');
  };
  // Leaving the screen saves what is still pending.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      if (dirty.current) save.current(latest.current);
    },
    [],
  );

  const change = (next: string) => {
    setText(next);
    latest.current = next;
    dirty.current = true;
    setStatus('saving');
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(flush, SAVE_DELAY_MS);
  };

  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (left === null || left <= 0) return;
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  const goal = EXPECT[level];

  return (
    <>
      {part === 2 ? (
        <>
          <Card tone="primarySoft">
            <T kind="caption" color="textSecondary">
              You should say:
            </T>
            {bullets.map((b) => (
              <T key={b}>• {b}</T>
            ))}
          </Card>
          <T kind="small" color="textSecondary">
            Mục tiêu: khoảng {goal.part2Words} từ ({goal.part2Seconds} nói).
          </T>
          {left === null ? (
            <Button label="Bấm giờ chuẩn bị 1 phút" icon="timer-outline" variant="secondary" onPress={() => setLeft(60)} />
          ) : (
            <T kind="bodyBold" color={left > 0 ? 'primary' : 'success'} accessibilityLiveRegion="polite">
              {left > 0 ? `Còn ${left} giây để ghi ý` : 'Hết giờ chuẩn bị. Bắt đầu nói nhé!'}
            </T>
          )}
        </>
      ) : null}
      <T kind="bodyBold">Ý của bạn (tiếng Việt hay tiếng Anh đều được)</T>
      <TextInput
        accessibilityLabel="Ý của bạn"
        value={text}
        onChangeText={change}
        onBlur={flush}
        multiline
        placeholder="Ghi ý bằng tiếng Việt hoặc tiếng Anh đều được…"
        placeholderTextColor={theme.textSecondary}
        textAlignVertical="top"
        style={[styles.input, { minHeight: part === 2 ? 72 : 130, color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
      />
      <T kind="small" color="textSecondary" accessibilityLiveRegion="polite">
        {status === 'saving' ? 'Đang lưu…' : status === 'saved' ? 'Đã lưu' : ' '}
      </T>
      <T kind="small" color="textSecondary">
        Không cần viết thành câu. Vài ý ngắn là đủ. Ý này sẽ hiện lại ở màn trả lời.
      </T>
    </>
  );
}

/** The cue card points on one compact line, while answering Part 2. */
export function CueSummary({ bullets }: { bullets: string[] }) {
  return (
    <Card tone="primarySoft">
      <T kind="small">
        <T kind="small" style={styles.bold}>
          You should say:{' '}
        </T>
        {bullets.join(' · ')}
      </T>
    </Card>
  );
}

/** The learner's saved ideas on the answer screen: two lines, the rest in a sheet. */
export function IdeasPeek({ ideas }: { ideas: string }) {
  const [open, setOpen] = useState(false);
  if (!ideas.trim()) return null;
  return (
    <>
      <Card>
        <Row style={styles.between}>
          <T kind="caption" color="textSecondary">
            Ý bạn đã ghi
          </T>
          <Pressable accessibilityRole="button" onPress={() => setOpen(true)} hitSlop={8} style={styles.link}>
            <T kind="small" color="primary" style={styles.bold}>
              Xem hết
            </T>
          </Pressable>
        </Row>
        <T kind="small" numberOfLines={2}>
          {ideas.trim()}
        </T>
      </Card>
      <Sheet open={open} title="Ý bạn đã ghi" onClose={() => setOpen(false)}>
        <T>{ideas.trim()}</T>
      </Sheet>
    </>
  );
}

export function FrameCheck({ parts }: { parts: FramePart[] }) {
  const theme = useTheme();
  const missing = parts.find((p) => !p.done);
  return (
    <Card>
      <T kind="caption" color="textSecondary">
        Khung câu trả lời
      </T>
      <View style={[styles.wrapRow, { gap: Spacing.two }]}>
        {parts.map((p) => (
          <View
            key={p.key}
            style={[
              styles.usedChip,
              { backgroundColor: p.done ? theme.successSoft : theme.card, borderColor: p.done ? theme.success : theme.border },
            ]}>
            <T kind="small" color={p.done ? 'success' : 'textSecondary'} style={styles.bold}>
              {p.done ? '✓ ' : '○ '}
              {p.label}
            </T>
          </View>
        ))}
      </View>
      <T kind="small" color="textSecondary">
        {missing ? `Lần sau thử: ${missing.tip}` : 'Đủ khung rồi! Đây là cách giám khảo thấy bạn nói dài và có logic.'}
      </T>
    </Card>
  );
}

/**
 * Help shown before the learner answers: idea prompts and phrases that suit this question (no model
 * answers before speaking: SPEAKING.md §2). Everything opens in a bottom sheet, so trying first stays the default and the answer
 * box never moves.
 */
export function QuestionHelp({ lesson, phrases, label = 'Gợi ý ý tưởng' }: { lesson: Lesson; phrases: BankPhrase[]; label?: string }) {
  const [open, setOpen] = useState<'ideas' | null>(null);
  const focus = lesson.focus
    .map((name) => phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p));
  const close = () => setOpen(null);

  return (
    <>
      <Row style={styles.wrap}>
        <HelpChip icon="lightbulb-on-outline" label={label} onPress={() => setOpen('ideas')} />
      </Row>

      <Sheet open={open === 'ideas'} title="Gợi ý ý tưởng" onClose={close}>
        <View style={{ gap: Spacing.one }}>
          {lesson.hints.map((line) => (
            <T key={line}>• {line}</T>
          ))}
        </View>
        <Card tone="primarySoft">
          <T kind="caption" color="textSecondary">
            Cụm từ hợp với câu hỏi này
          </T>
          {focus.map((p) => (
            <T key={p.phrase} kind="small">
              <T kind="small" style={styles.bold}>
                {p.phrase}
              </T>
              {`: ${p.meaning}`}
            </T>
          ))}
        </Card>
        <T kind="small" color="textSecondary">
          {lesson.part === 2
            ? 'Chỉ dùng cụm nào hợp với câu chuyện của bạn thôi nhé.'
            : 'Trả lời 2–3 câu bằng vốn tiếng Anh hiện tại là đủ. Chỉ dùng cụm nào hợp với ý của bạn.'}
        </T>
      </Sheet>
    </>
  );
}

export type FreePath = 'now' | 'notes';

/**
 * Q-01: the two ways to practise a question. "Tự nói" has two buttons (speak now, or write ideas
 * first); the second card is "Học cùng Giọt" when Giọt content exists, otherwise "Chọn cụm".
 */
export function PathChoice({
  hasIdeas,
  pickedCount,
  onFree,
  onChunks,
  onGiot,
}: {
  hasIdeas: boolean;
  pickedCount: number;
  onFree: (path: FreePath) => void;
  onChunks: () => void;
  onGiot?: () => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.two }}>
      <View style={[styles.mode, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <Row style={[styles.between, styles.wrap]}>
          <Row style={styles.tight}>
            <Icon name="account-voice" color="primary" />
            <T kind="heading">Tự nói theo ý mình</T>
          </Row>
          <Tag label="Nhớ lâu nhất" tone="success" />
        </Row>
        <T kind="small" color="textSecondary">
          Bạn trả lời tự do, rồi app sửa thành bản tự nhiên và rút cụm từ từ chính ý của bạn.
        </T>
        <Row>
          <View style={styles.flex}>
            <Button label="Nói ngay" onPress={() => onFree('now')} />
          </View>
          <View style={styles.flex}>
            <Button label={hasIdeas ? 'Xem ý đã ghi' : 'Ghi ý trước'} variant="secondary" onPress={() => onFree('notes')} />
          </View>
        </Row>
      </View>
      {onGiot ? (
        <Pressable
          accessibilityRole="button"
          onPress={onGiot}
          style={({ pressed }) => [styles.mode, { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 }]}>
          <Row style={[styles.between, styles.wrap]}>
            <Row style={styles.tight}>
              <Icon name="water" color="primary" />
              <T kind="heading">Học cùng Giọt</T>
            </Row>
          </Row>
          <T kind="small" color="textSecondary">
            Chạm chọn ý, nghe một câu rồi nói lại ngay
          </T>
        </Pressable>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={onChunks}
          style={({ pressed }) => [styles.mode, { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 }]}>
          <Row style={[styles.between, styles.wrap]}>
            <Row style={styles.tight}>
              <Icon name="puzzle" color="primary" />
              <T kind="heading">Chọn cụm từ để luyện</T>
            </Row>
            {pickedCount > 0 ? <Tag label={`Đã chọn ${pickedCount} cụm`} tone="success" /> : null}
          </Row>
          <T kind="small" color="textSecondary">
            Chọn 1–3 cụm hay dùng cho chủ đề này, làm quen nhanh rồi dùng chúng khi trả lời.
          </T>
        </Pressable>
      )}
    </View>
  );
}

export const MAX_CHOSEN = 3;

/**
 * Lets the learner choose up to three phrases. The ones that suit this question come first; the
 * rest of the topic stays one tap away, so the list fits on one screen.
 */
export function ChunkPicker({
  phrases,
  groups,
  progress,
  chosen,
  onToggle,
}: {
  phrases: BankPhrase[];
  groups: ReturnType<typeof phrasePickerGroups>;
  progress: ReturnType<typeof topicProgress>;
  chosen: string[];
  onToggle: (phrase: string) => void;
}) {
  const [more, setMore] = useState(groups.other.some((phrase) => chosen.includes(phrase)));
  const full = chosen.length >= MAX_CHOSEN;
  // A 4th pick is refused (selection unchanged) with a gentle line instead of a dead, greyed-out row.
  const [refused, setRefused] = useState(false);
  const renderRow = (phrase: string, learned = false) => {
    const item = phrases.find((p) => p.phrase === phrase);
    if (!item) return null;
    const selected = chosen.includes(phrase);
    return (
      <ChunkRow
        key={phrase}
        item={item}
        learned={learned}
        selected={selected}
        dimmed={full && !selected}
        onPress={() => {
          if (full && !selected) return setRefused(true);
          setRefused(false);
          onToggle(phrase);
        }}
      />
    );
  };
  return (
    <View style={styles.picker}>
      {progress.done > 0 ? (
        <Row>
          <T kind="bodyBold" color="success">Đã học {progress.done}/{progress.total} cụm của chủ đề</T>
          <View style={styles.flex}>
            <ProgressBar value={progress.done / progress.total} tone="success" />
          </View>
        </Row>
      ) : null}
      <Row style={styles.between}>
        <T kind="heading" style={styles.flex}>Chọn 1–{MAX_CHOSEN} cụm để học</T>
        <T kind="bodyBold" color="primary">{chosen.length}/{MAX_CHOSEN}</T>
      </Row>
      {refused && full ? (
        <T color="warning" accessibilityLiveRegion="polite">
          Tối đa {MAX_CHOSEN} cụm. Bỏ một cụm để chọn cụm khác.
        </T>
      ) : null}
      <ScrollView style={styles.flex} contentContainerStyle={styles.chunkList}>
        {groups.focus.length > 0 ? (
          <>
            <T kind="caption" color="textSecondary">Hợp với câu hỏi này</T>
            {groups.focus.map((phrase) => renderRow(phrase))}
          </>
        ) : null}
        {groups.other.length === 0 ? null : more ? (
          <>
            <T kind="caption" color="textSecondary">Cụm khác của chủ đề</T>
            {groups.other.map((phrase) => renderRow(phrase))}
          </>
        ) : (
          <Pressable accessibilityRole="button" onPress={() => setMore(true)} style={styles.chunkMore}>
            <T kind="bodyBold" color="primary">Xem thêm {groups.other.length} cụm khác của chủ đề</T>
          </Pressable>
        )}
        {groups.learned.length > 0 ? (
          <>
            <T kind="caption" color="textSecondary">Đã học · chọn lại để ôn</T>
            {groups.learned.map((phrase) => renderRow(phrase, true))}
          </>
        ) : null}
      </ScrollView>
    </View>
  );
}

function ChunkRow({ item, learned, selected, dimmed, onPress }: { item: BankPhrase; learned: boolean; selected: boolean; dimmed: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <View
      style={[
        styles.chunk,
        {
          backgroundColor: selected ? theme.primarySoft : learned ? theme.background : theme.card,
          borderColor: selected ? theme.primary : theme.border,
          opacity: dimmed ? 0.6 : 1,
        },
      ]}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={`${item.phrase}, ${item.meaning}${learned ? ', Đã học' : ''}`}
        accessibilityState={{ checked: selected }}
        aria-checked={selected}
        onPress={onPress}
        style={styles.chunkMain}>
        <View style={[styles.check, { borderColor: theme.primary, backgroundColor: selected ? theme.primary : 'transparent' }]}>
          {selected ? <Icon name="check-bold" size="sm" color="onPrimary" /> : null}
        </View>
        <View style={styles.chunkText}>
          <Row style={styles.wrap}>
            <T kind="bodyBold" color={selected ? 'primary' : 'text'} style={styles.chunkPhrase}>{item.phrase}</T>
            {learned ? (
              <Row style={[styles.learnedTag, { backgroundColor: theme.successSoft }]}>
                <Icon name="check" size="sm" color="success" />
                <T kind="small" color="success">Đã học</T>
              </Row>
            ) : null}
          </Row>
          <T color="textSecondary" style={styles.chunkLine}>{item.meaning}</T>
        </View>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Nghe: ${item.phrase}`}
        onPress={() => speak(item.phrase)}
        style={[styles.chunkListen, { backgroundColor: theme.backgroundElement }]}>
        <Icon name="volume-high" size="md" color="primary" />
      </Pressable>
    </View>
  );
}

/** Live list of the chosen phrases, ticked as soon as the learner's text contains them. */
export function ChunkChecklist({ phrases, text }: { phrases: string[]; text: string }) {
  const theme = useTheme();
  const used = phrases.filter((p) => usesPhrase(text, p)).length;
  return (
    <View style={{ gap: Spacing.two }}>
      <Row style={styles.between}>
        <T kind="caption" color="textSecondary">
          Thử dùng các cụm này
        </T>
        <T kind="small" color={used > 0 ? 'success' : 'textSecondary'}>
          Đã dùng {used}/{phrases.length}
        </T>
      </Row>
      <View style={[styles.wrapRow, { gap: Spacing.two }]}>
        {phrases.map((p) => {
          const ok = usesPhrase(text, p);
          return (
            <View
              key={p}
              style={[
                styles.usedChip,
                { backgroundColor: ok ? theme.successSoft : theme.card, borderColor: ok ? theme.success : theme.border },
              ]}>
              <T kind="small" color={ok ? 'success' : 'text'} style={styles.bold}>
                {ok ? '✓ ' : '○ '}
                {p}
              </T>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function HelpChip({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.8 : 1 }]}>
      <Row style={styles.tight}>
        <Icon name={icon} size="sm" color="primary" />
        <T kind="small" color="text" style={styles.bold}>
          {label}
        </T>
      </Row>
    </Pressable>
  );
}

export function FixList({ fixes }: { fixes: Fix[] }) {
  const theme = useTheme();
  if (fixes.length === 0) return null;
  return (
    <Card>
      <T kind="caption" color="textSecondary">
        {fixes.length === 1 ? 'Một điểm cần nhớ' : `${fixes.length} điểm cần nhớ`}
      </T>
      {fixes.map((fix) => (
        <View key={fix.wrong} style={[styles.fix, { borderLeftColor: theme.warning }]}>
          <Row style={styles.wrap}>
            <T kind="small" color="textSecondary" style={styles.strike}>
              {fix.wrong}
            </T>
            {fix.category && fix.category !== 'other' ? <Tag label={FIX_CATEGORIES[fix.category]} tone="warning" /> : null}
          </Row>
          <T kind="bodyBold">{fix.right}</T>
          <T kind="small" color="textSecondary">
            {fix.why}
          </T>
        </View>
      ))}
    </Card>
  );
}

export function PhraseCard({ item, startOpen = false }: { item: Collocation; startOpen?: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const theme = useTheme();
  return (
    <View style={[styles.phrase, { backgroundColor: theme.card, borderColor: open ? theme.primary : theme.border }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ gap: Spacing.two }}>
        {item.fromYou ? (
          <T kind="small" color="textSecondary">
            Từ ý của bạn: “{item.fromYou}” → thử nói:
          </T>
        ) : item.picked ? (
          <T kind="small" color="textSecondary">
            Cụm bạn chọn để luyện
          </T>
        ) : null}
        <Row style={styles.between}>
          <T kind="heading" color="primary">
            {item.phrase}
          </T>
          <T color="textSecondary">{open ? '▲' : '▼'}</T>
        </Row>
        {open ? null : (
          <T kind="small" color="textSecondary">
            Bấm để xem nghĩa và cách nói khác
          </T>
        )}
      </Pressable>
      {open ? (
        <View style={{ gap: Spacing.two }}>
          <T>{item.meaning}</T>
          <Row style={styles.between}>
            <T kind="small" style={styles.flex}>
              “{item.example}”
            </T>
            <SpeakButton text={item.example} />
          </Row>
          <T kind="caption" color="textSecondary">
            Cách nói khác
          </T>
          {item.variations.map((v) => (
            <T key={v} kind="small">
              • {v}
            </T>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  speak: { paddingHorizontal: Spacing.two, paddingVertical: Spacing.one, borderRadius: Radius.pill },
  input: { borderWidth: 1, borderRadius: Radius.md, padding: Spacing.three, fontSize: 16, lineHeight: 24 },
  mic: { minHeight: 50, borderRadius: Radius.md, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  between: { justifyContent: 'space-between' },
  tight: { gap: Spacing.one },
  center: { justifyContent: 'center' },
  alignStart: { alignItems: 'flex-start' },
  grow: { flex: 1 },
  wrap: { flexWrap: 'wrap' },
  wrapRow: { flexDirection: 'row', flexWrap: 'wrap' },
  picker: { flex: 1, minHeight: 0, gap: Spacing.two },
  chunkList: { gap: Spacing.two },
  chunkMore: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
  chunkText: { flex: 1 },
  chunkPhrase: { maxWidth: '100%', lineHeight: 21 },
  chunkLine: { lineHeight: 21 },
  learnedTag: { gap: Spacing.half, paddingHorizontal: Spacing.two, borderRadius: Radius.pill },
  mode: { borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.two },
  chunk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.two,
    paddingVertical: Spacing.one,
  },
  chunkMain: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 48, paddingVertical: Spacing.one },
  chunkListen: { width: 48, height: 48, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  check: { width: 26, height: 26, borderRadius: 7, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  usedChip: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.one },
  bold: { fontWeight: '700' },
  chip: { borderWidth: 1.5, borderRadius: Radius.pill, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two },
  flex: { flex: 1 },
  fix: { borderLeftWidth: 3, paddingLeft: Spacing.three, gap: Spacing.half },
  strike: { textDecorationLine: 'line-through' },
  phrase: { borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.two },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  centerText: { textAlign: 'center' },
  segments: { flexDirection: 'row', borderRadius: Radius.md, padding: Spacing.one, gap: Spacing.one },
  segment: { flex: 1, minHeight: 44, borderRadius: Radius.sm, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.one },
});
