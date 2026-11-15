import * as Speech from 'expo-speech';
import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Radius, softShadow, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { EXPECT, formatBand, type Band, type FramePart, type Level } from '@/lib/logic';
import { usesPhrase } from '@/lib/offline';
import { sendReport, REPORT_REASONS, type ReportReason } from '@/services/reports';
import { LIMITS } from '@shared/api';
import { FIX_CATEGORIES, type TurnRequest, type BankPhrase, type Collocation, type Correction, type Fix, type Lesson, type LessonMode } from '@/lib/types';
import { dictationAvailable, useDictation, type Heard } from '@/lib/voice';

import { Button, Card, Icon, Row, Sheet, T, Tag, type IconName } from './ui';

/** Reads English aloud; `rate` 0.5 is the slow version for listening exercises. */
export function speak(text: string, rate = 0.95) {
  Speech.stop();
  Speech.speak(text, { language: 'en-US', rate });
}

export function SpeakButton({ text, label = 'Nghe' }: { text: string; label?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${text}`}
      onPress={() => speak(text)}
      hitSlop={8}
      style={[styles.speak, { backgroundColor: theme.backgroundElement }]}>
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
            <T kind="small" color="warning" accessibilityLiveRegion="polite">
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
function ReportAi({ lessonId, kind, aiText }: { lessonId: string; kind: TurnRequest['kind']; aiText: string }) {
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

/**
 * Part 2 preparation screen: the points to cover, a length goal that grows with the learner's level
 * (the real test is 1–2 minutes), and an optional one-minute preparation with notes, as in the exam.
 */
export function CueCard({
  bullets,
  level,
  notes,
  onNotes,
}: {
  bullets: string[];
  level: Level;
  notes: string;
  onNotes: (text: string) => void;
}) {
  const theme = useTheme();
  const [left, setLeft] = useState<number | null>(null);
  const goal = EXPECT[level];

  useEffect(() => {
    if (left === null || left <= 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [left]);

  return (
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
        Mục tiêu cho trình độ của bạn: khoảng {goal.part2Words} từ ({goal.part2Seconds} nói). Bài thi thật là 1–2 phút, mình tăng dần nhé.
      </T>
      {left === null ? (
        <Button label="Bấm giờ chuẩn bị 1 phút" icon="timer-outline" variant="secondary" onPress={() => setLeft(60)} />
      ) : (
        <T kind="bodyBold" color={left > 0 ? 'primary' : 'success'} accessibilityLiveRegion="polite">
          {left > 0 ? `Còn ${left} giây để ghi ý` : 'Hết giờ chuẩn bị. Bắt đầu nói nhé!'}
        </T>
      )}
      <TextInput
        accessibilityLabel="Ghi chú chuẩn bị"
        value={notes}
        onChangeText={onNotes}
        multiline
        placeholder="Ghi 3–5 từ khoá cho mỗi ý (tiếng Anh hay tiếng Việt đều được)"
        placeholderTextColor={theme.textSecondary}
        textAlignVertical="top"
        style={[styles.input, { minHeight: 96, color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
      />
    </>
  );
}

/** The cue card points on one compact line, plus the learner's notes, while answering Part 2. */
export function CueBullets({ bullets, notes }: { bullets: string[]; notes: string }) {
  return (
    <Card tone="primarySoft">
      <T kind="small">
        <T kind="small" style={styles.bold}>
          You should say:{' '}
        </T>
        {bullets.join(' · ')}
      </T>
      {notes.trim() ? (
        <T kind="small" color="textSecondary">
          Ghi chú: {notes.trim()}
        </T>
      ) : null}
    </Card>
  );
}

/** Point → reason → example (Part 1/3) or length → context → feeling (Part 2), ticked from the learner's text. */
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
 * Help shown before the learner answers: idea prompts, phrases that suit this question and model
 * answers. Everything opens in a bottom sheet, so trying first stays the default and the answer
 * box never moves.
 */
export function QuestionHelp({ lesson, phrases, band }: { lesson: Lesson; phrases: BankPhrase[]; band: Band }) {
  const [open, setOpen] = useState<'ideas' | 'sample' | null>(null);
  const focus = lesson.focus
    .map((name) => phrases.find((p) => p.phrase === name))
    .filter((p): p is BankPhrase => Boolean(p));
  const close = () => setOpen(null);

  return (
    <>
      <Row style={styles.wrap}>
        <HelpChip icon="lightbulb-on-outline" label="Gợi ý ý tưởng" onPress={() => setOpen('ideas')} />
        <HelpChip icon="book-open-variant" label="Xem bài mẫu" onPress={() => setOpen('sample')} />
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

      <Sheet open={open === 'sample'} title="Bài mẫu" onClose={close}>
        <T kind="small" color="textSecondary">
          Đọc để lấy ý, rồi trả lời theo cách của bạn. Không cần giống bài mẫu.
        </T>
        <Card>
          <Row style={styles.between}>
            <Tag label="Mẫu dễ · khoảng 5.5" tone="success" />
            <SpeakButton text={lesson.sample.simple} />
          </Row>
          <T>{lesson.sample.simple}</T>
        </Card>
        {band >= 6 ? (
          <Card>
            <Row style={styles.between}>
              <Tag label="Mẫu nâng cao · khoảng 7.0" />
              <SpeakButton text={lesson.sample.strong} />
            </Row>
            <T>{lesson.sample.strong}</T>
          </Card>
        ) : null}
      </Sheet>
    </>
  );
}

/** The two ways to practise a question. Both end with the learner answering in their own words. */
export function ModeChoice({ onPick }: { onPick: (mode: LessonMode) => void }) {
  return (
    <View style={{ gap: Spacing.three }}>
      <ModeCard
        icon="account-voice"
        title="Tự nói theo ý mình"
        tag="Nhớ lâu nhất"
        body="Bạn trả lời tự do. App sửa thành bản tự nhiên và bản nâng cấp, rồi rút cụm từ từ chính những ý bạn vừa nói."
        onPress={() => onPick('free')}
      />
      <ModeCard
        icon="puzzle"
        title="Chọn cụm từ để luyện"
        body="Xem các cụm hay dùng cho chủ đề này, chọn 1–3 cụm bạn thích, làm quen nhanh rồi thử dùng chúng khi trả lời."
        onPress={() => onPick('chunks')}
      />
    </View>
  );
}

function ModeCard(props: { icon: IconName; title: string; tag?: string; body: string; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [
        styles.mode,
        { backgroundColor: theme.card, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
      ]}>
      <Row style={styles.between}>
        <Row style={styles.tight}>
          <Icon name={props.icon} color="primary" />
          <T kind="heading">{props.title}</T>
        </Row>
        {props.tag ? <Tag label={props.tag} tone="success" /> : null}
      </Row>
      <T kind="small" color="textSecondary">
        {props.body}
      </T>
    </Pressable>
  );
}

export const MAX_CHOSEN = 3;

/**
 * Lets the learner choose up to three phrases. The ones that suit this question come first; the
 * rest of the topic stays one tap away, so the list fits on one screen.
 */
export function ChunkPicker({
  phrases,
  focus,
  chosen,
  onToggle,
}: {
  phrases: BankPhrase[];
  focus: string[];
  chosen: string[];
  onToggle: (phrase: string) => void;
}) {
  const suited = phrases.filter((p) => focus.includes(p.phrase));
  const rest = phrases.filter((p) => !focus.includes(p.phrase));
  const [more, setMore] = useState(rest.some((p) => chosen.includes(p.phrase)));
  const full = chosen.length >= MAX_CHOSEN;
  const row = (p: BankPhrase) => (
    <ChunkRow key={p.phrase} item={p} selected={chosen.includes(p.phrase)} disabled={full && !chosen.includes(p.phrase)} onPress={() => onToggle(p.phrase)} />
  );
  return (
    <View style={{ gap: Spacing.two }}>
      <T kind="caption" color="textSecondary">
        Hợp với câu hỏi này
      </T>
      {suited.map(row)}
      {rest.length === 0 ? null : more ? (
        <>
          <T kind="caption" color="textSecondary" style={{ paddingTop: Spacing.two }}>
            Cụm khác của chủ đề
          </T>
          {rest.map(row)}
        </>
      ) : (
        <Pressable accessibilityRole="button" onPress={() => setMore(true)} hitSlop={8} style={styles.link}>
          <T kind="small" color="primary" style={styles.bold}>
            Xem thêm {rest.length} cụm khác của chủ đề
          </T>
        </Pressable>
      )}
    </View>
  );
}

function ChunkRow({ item, selected, disabled, onPress }: { item: BankPhrase; selected: boolean; disabled: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected, disabled }}
      aria-checked={selected}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.chunk,
        {
          backgroundColor: selected ? theme.primarySoft : theme.card,
          borderColor: selected ? theme.primary : theme.border,
          opacity: disabled ? 0.5 : 1,
        },
      ]}>
      <View style={[styles.check, { borderColor: theme.primary, backgroundColor: selected ? theme.primary : 'transparent' }]}>
        {selected ? <Icon name="check-bold" size="sm" color="onPrimary" /> : null}
      </View>
      <View style={styles.chunkText}>
        <T kind="bodyBold" color={selected ? 'primary' : 'text'}>
          {item.phrase}
        </T>
        <T kind="small" color="textSecondary">
          {item.meaning}
        </T>
      </View>
    </Pressable>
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
  chunkText: { flex: 1, gap: Spacing.half },
  mode: { borderWidth: 1.5, borderRadius: Radius.md, padding: Spacing.three, gap: Spacing.two },
  chunk: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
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
