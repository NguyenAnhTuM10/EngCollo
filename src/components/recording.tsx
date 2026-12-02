import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  SlideInDown,
  SlideOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { nextHint, shouldNudge, type Hint, type HintLevel, type HintPhrase } from '@/lib/hints';
import type { Level } from '@/lib/logic';
import { Durations, feel } from '@/lib/motion';
import { usesPhrase } from '@/lib/offline';
import { fullSentenceFor, lineSaid, SUPPORT_LABEL, supportLines, type SupportLevel } from '@/lib/sentence';
import type { BuiltSentence, JoinedSentence, Lesson, PhraseUse, Unit } from '@/lib/types';
import { dictationAvailable, SILENCE_ERROR, useDictation } from '@/lib/voice';
import { LIMITS } from '@shared/api';

import { LessonFrame, type LessonNav } from './lesson-frame';
import { CueSummary, SpeakButton } from './lesson';
import { Button, Card, Chip, Icon, Row, Sheet, T, usePressScale, type IconName } from './ui';

/** What the learner saw from the hint tray during this turn, handed to the lesson screen on submit. */
export type HintLog = { hintsUsed: number; phrases: { phrase: string; transcriptAtShow: string }[]; support?: SupportLevel };

/**
 * Lets the lesson screen ask this screen before it leaves (Back, ✕). Returns true when the request was
 * handled here (tray closed, or "Bỏ lượt đang ghi?" shown), false when the lesson screen may go ahead.
 */
export type RecordingGuard = (kind: 'back' | 'exit', proceed: () => void) => boolean;

type FrameProps = {
  nav: LessonNav;
  onBack: () => void;
  onExit: () => void;
  xp: { id: number; amount: number };
  error: string | null;
};

const MAX_TRAY_SHARE = 0.3;
const EMPTY_TEXT = 'Mình chưa nghe được câu nào. Bạn thử nói lại nhé.';
const GAVE_UP_TEXT = 'Micro bị ngắt nhiều lần. Bạn chạm micro để thử lại, hoặc gõ chữ thay nhé.';

const mmss = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

/**
 * R-01: the recording screen (SPEAKING.md §2, §3). One continuous take with live text, a 72px mic
 * button and a hint tray (R-02) that never stops the mic. Without speech recognition the learner types.
 */
export function RecordingScreen({
  frame,
  lesson,
  unit,
  level,
  chosen,
  chunks,
  initialSupport = 'keywords',
  heading,
  keywords,
  uses = {},
  built = {},
  joined,
  value,
  onChange,
  ideasNote,
  busy,
  onSubmit,
  onGuard,
}: {
  frame: FrameProps;
  lesson: Lesson;
  unit: Unit;
  level: Level;
  /** Phrases picked in chunks mode ([] in freestyle). */
  chosen: string[];
  chunks: boolean;
  initialSupport?: SupportLevel;
  heading?: ReactNode;
  /** Keywords from "Học cùng Giọt" (SPEAKING.md §2.8): shown above the transcript, never full sentences. */
  keywords?: string[];
  uses?: Record<string, PhraseUse>;
  built?: Record<string, BuiltSentence>;
  joined?: JoinedSentence | null;
  value: string;
  onChange: (text: string) => void;
  /** The learner's saved notes for this question (tray level 1). */
  ideasNote: string;
  busy: boolean;
  onSubmit: (text: string, hints: HintLog) => void;
  /** Registers (and on unmount clears) the Back / ✕ guard. */
  onGuard: (guard: RecordingGuard | null) => void;
}) {
  const theme = useTheme();
  const [support, setSupport] = useState(initialSupport);
  const lines = supportLines({ level: support, chosen, uses, built, joined });
  const missing = chosen.filter(phrase => !usesPhrase(value, phrase));
  const nextPhrase = missing[0] ?? chosen[0];
  const nextSentence = nextPhrase ? fullSentenceFor(nextPhrase, uses, built) : '';
  const [revealed, setRevealed] = useState('');
  const [canDictate] = useState(dictationAvailable);
  const [typing, setTyping] = useState(!canDictate);
  const { listening, heard, error, level: volume, start, stop, abort } = useDictation(onChange);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [questionOpen, setQuestionOpen] = useState(false);
  /** "Bỏ lượt đang ghi?": what to do if the learner chooses "Bỏ lượt này". */
  const [leaving, setLeaving] = useState<{ proceed: () => void } | null>(null);
  const [nudge, setNudge] = useState(false);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);

  // Refs hold what timers and speech events must read fresh.
  const valueRef = useRef(value);
  const onSubmitRef = useRef(onSubmit);
  const wantRef = useRef(false); // the learner wants the mic on
  const stoppingRef = useRef(false);
  const prevListening = useRef(false);
  const lastStartAt = useRef(0);
  const fails = useRef(0);
  const finishRef = useRef<() => void>(() => {});
  const toggleRef = useRef<() => void>(() => {});
  const lastActivity = useRef(0);
  const nudged = useRef(false);
  const nudgedAt = useRef(0);

  // ---- Hint tray (R-02) ----
  const [tray, setTray] = useState<Hint | null>(null);
  const ideasShown = useRef(0);
  const hintLog = useRef<HintLog>({ hintsUsed: 0, phrases: [] });

  const byName = new Map(unit.phrases.map((p) => [p.phrase, p]));
  const candidates: HintPhrase[] = [...chosen, ...lesson.focus, ...unit.phrases.map((p) => p.phrase)]
    .map((name) => byName.get(name))
    .flatMap((p) => (p ? [{ phrase: p.phrase, meaning: p.meaning }] : []));

  const showHint = (hintLevel: HintLevel) => {
    setRevealed('');
    const hint = nextHint({
      level: hintLevel,
      transcript: value,
      part: lesson.part,
      learnerLevel: level,
      guide: lesson.guide,
      ideasNote,
      candidates,
      ideasShown: ideasShown.current,
    });
    if (hint.kind === 'idea') ideasShown.current += 1;
    if (hint.kind !== 'empty') {
      const log = hintLog.current;
      hintLog.current = {
        hintsUsed: log.hintsUsed + 1,
        phrases: hint.kind === 'phrases' ? [...log.phrases, ...hint.phrases.map((p) => ({ phrase: p.phrase, transcriptAtShow: value }))] : log.phrases,
      };
    }
    feel('select');
    setTray(hint);
  };
  const toggleLevel = (hintLevel: HintLevel) => (tray?.level === hintLevel ? setTray(null) : showHint(hintLevel));

  // ---- Recording ----
  useEffect(() => {
    valueRef.current = value;
    onSubmitRef.current = onSubmit;
    finishRef.current = () => {
      if (!stoppingRef.current) return;
      stoppingRef.current = false;
      setRecording(false);
      const text = valueRef.current.trim();
      if (text) onSubmitRef.current(text, hintLog.current);
      else setNote(EMPTY_TEXT);
    };
  });

  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(timer);
  }, [recording]);

  // Recognition ended without the learner tapping stop (silence timeout, interruption): keep the take going.
  useEffect(() => {
    const was = prevListening.current;
    prevListening.current = listening;
    if (listening || !was) return;
    if (stoppingRef.current) return finishRef.current();
    if (!wantRef.current) return;
    const fatal = Boolean(error) && error !== SILENCE_ERROR;
    const quick = Date.now() - lastStartAt.current < 2000;
    fails.current = quick ? fails.current + 1 : 0;
    if (fatal || fails.current >= 2) {
      wantRef.current = false;
      setRecording(false);
      setGaveUp(true);
      return;
    }
    lastStartAt.current = Date.now();
    void start(valueRef.current);
  }, [listening, error, start]);

  // The mic could not start at all (permission refused): stop waiting.
  useEffect(() => {
    if (recording && !listening && error && error !== SILENCE_ERROR && !stoppingRef.current) {
      wantRef.current = false;
      setRecording(false);
    }
  }, [error, recording, listening]);

  const beginRecording = () => {
    feel('tap');
    setNote(null);
    setGaveUp(false);
    setElapsed(0);
    fails.current = 0;
    wantRef.current = true;
    lastStartAt.current = Date.now();
    lastActivity.current = Date.now();
    nudged.current = false;
    setNudge(false);
    setRecording(true);
    void start(value);
  };

  const endRecording = () => {
    feel('tap');
    if (chunks) hintLog.current.support = support;
    wantRef.current = false;
    stoppingRef.current = true;
    stop();
    // The recogniser normally reports its last words and an end event; do not wait forever if it does not.
    setTimeout(() => finishRef.current(), 1500);
    if (!listening) finishRef.current();
  };

  /** "Bỏ lượt này": drop the take (nothing is saved or submitted), then do what Back or ✕ was going to do. */
  const discardTake = () => {
    wantRef.current = false;
    stoppingRef.current = false;
    abort();
    onChange('');
    setRecording(false);
    setElapsed(0);
    setLeaving(null);
    leaving?.proceed();
  };

  // Back and ✕: tray first, then the take-in-progress question (SPEAKING.md §2.5).
  useEffect(() => {
    onGuard((kind, proceed) => {
      if (leaving) {
        setLeaving(null); // Back from inside the question means "Ghi tiếp"
        return true;
      }
      if (kind === 'back' && tray) {
        setTray(null);
        return true;
      }
      if (recording) {
        setLeaving({ proceed });
        return true;
      }
      return false;
    });
    return () => onGuard(null);
  });

  // ---- Silence nudge: the Gợi ý button bobs once after ~4 s without words or sound ----
  const SOUND_LEVEL = 0.4;
  const prevValue = useRef(value);
  useEffect(() => {
    const grew = value !== prevValue.current;
    prevValue.current = value;
    if (recording && (grew || volume > SOUND_LEVEL)) lastActivity.current = Date.now();
  }, [value, volume, recording]);
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      if (nudged.current && lastActivity.current > nudgedAt.current) {
        nudged.current = false; // new words or sound: a later silence may nudge again
        setNudge(false);
      }
      if (!tray && shouldNudge(lastActivity.current, Date.now(), nudged.current)) {
        nudged.current = true;
        nudgedAt.current = Date.now();
        setNudge(true);
      }
    }, 500);
    return () => clearInterval(timer);
  }, [recording, tray]);

  // ---- Space starts and stops recording on the web, unless the learner is typing ----
  useEffect(() => {
    toggleRef.current = () => {
      if (busy || typing || leaving) return;
      if (recording) endRecording();
      else beginRecording();
    };
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || typing) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code !== 'Space') return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (chunks && el?.closest('button, [role="button"], [role="radio"]')) return;
      e.preventDefault();
      e.stopPropagation(); // a focused button would also click on Space
      if (e.type === 'keydown' && !e.repeat) toggleRef.current();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('keyup', onKey, true);
    };
  }, [typing, chunks]);

  const reduced = useReducedMotion();
  const { height } = useWindowDimensions();
  const message = note ?? (error && error !== SILENCE_ERROR ? error : gaveUp ? GAVE_UP_TEXT : null);

  const footer = (
    <>
      {tray ? (
        <Animated.View
          entering={reduced ? undefined : SlideInDown.duration(220).easing(Easing.out(Easing.cubic))}
          exiting={reduced ? undefined : SlideOutDown.duration(160).easing(Easing.out(Easing.cubic))}>
          <HintTray
            hint={tray}
            transcript={value}
            sentence={revealed}
            onReveal={chunks && tray.level === 3 && nextSentence ? () => {
              setRevealed(nextSentence);
              hintLog.current.hintsUsed += 1;
            } : undefined}
            maxHeight={Math.round(height * MAX_TRAY_SHARE)}
            onMore={() => showHint((tray.level + 1) as HintLevel)}
            onClose={() => setTray(null)}
          />
        </Animated.View>
      ) : null}
      <View style={styles.controls}>
        <SideButton icon="lightbulb-on-outline" label="Gợi ý" active={tray?.level === 1} nudge={nudge && !tray} onPress={() => toggleLevel(1)} />
        {typing ? (
          <View style={styles.sendWrap}>
            <Button label="Gửi để chữa bài" onPress={() => onSubmit(value.trim(), chunks ? { ...hintLog.current, support } : hintLog.current)} disabled={!value.trim()} loading={busy} />
          </View>
        ) : (
          <MicButton recording={recording} busy={busy} onPress={recording ? endRecording : beginRecording} />
        )}
        <SideButton icon="puzzle-outline" label="Cụm từ" active={tray?.level === 2} onPress={() => toggleLevel(2)} />
      </View>
      <Row style={styles.captionRow}>
        <T kind="small" color="textSecondary">
          {typing ? 'Gõ câu trả lời, rồi gửi' : `${recording ? 'Chạm để dừng' : 'Chạm để bắt đầu'}${Platform.OS === 'web' ? ' · Space trên bàn phím' : ''}`}
        </T>
        {!recording && canDictate ? (
          <Pressable accessibilityRole="button" onPress={() => setTyping(!typing)} hitSlop={8} style={styles.link}>
            <T kind="small" color="primary" style={styles.bold}>
              {typing ? 'Dùng micro' : 'Gõ chữ thay'}
            </T>
          </Pressable>
        ) : null}
      </Row>
    </>
  );

  const question = (
    <Pressable accessibilityRole="button" accessibilityLabel="Xem đủ câu hỏi" onPress={() => setQuestionOpen(true)} style={styles.question}>
      <T kind="bodyBold" numberOfLines={1} style={styles.flex}>{lesson.question}</T>
      <Icon name="chevron-down" color="textSecondary" />
    </Pressable>
  );

  return (
    <LessonFrame {...frame} fixed footer={footer}>
      <View style={[styles.body, chunks && styles.compact]}>
        {chunks ? (
          <ScrollView style={styles.supportScroll} contentContainerStyle={styles.compact} keyboardShouldPersistTaps="handled">
            {heading}
            {question}
            <View accessibilityRole="radiogroup" accessibilityLabel="Mức hỗ trợ" style={styles.chips}>
              {(['full', 'keywords', 'free'] as const).map(option => (
                <Chip key={option} label={SUPPORT_LABEL[option]} active={option === support} onPress={() => setSupport(option)} style={styles.supportChip} />
              ))}
            </View>
            {lines.map(line => {
              const said = lineSaid(line, value);
              return (
                <Row key={line.phrases[0]} style={[styles.supportLine, { backgroundColor: said ? theme.successSoft : theme.card }]}>
                  <Icon name={said ? 'check-circle' : 'circle-outline'} color={said ? 'success' : 'textSecondary'} label={said ? 'Đã dùng' : 'Chưa dùng'} />
                  <T style={styles.flex}>{line.text}</T>
                </Row>
              );
            })}
            <T color={missing.length < chosen.length ? 'success' : 'textSecondary'}>Đã dùng {chosen.length - missing.length}/{chosen.length}</T>
            {lesson.bullets ? <CueSummary bullets={lesson.bullets} /> : null}
          </ScrollView>
        ) : (
          <>
            {question}
            {lesson.bullets ? <CueSummary bullets={lesson.bullets} /> : null}
            {keywords && keywords.length > 0 ? <KeywordRow keywords={keywords} /> : null}
          </>
        )}

        {typing ? (
          <>
            <T kind="small" color="textSecondary">
              {canDictate ? 'Bạn gõ câu trả lời của mình nhé.' : 'Máy này chưa nhận dạng được giọng nói, bạn gõ câu trả lời nhé.'}
            </T>
            <TextInput
              accessibilityLabel="Câu trả lời của bạn"
              value={value}
              onChangeText={onChange}
              placeholder={lesson.starter}
              placeholderTextColor={theme.textSecondary}
              multiline
              maxLength={LIMITS.answer}
              autoCapitalize="sentences"
              textAlignVertical="top"
              style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
            />
          </>
        ) : (
          <>
            <StatusRow recording={recording} elapsed={elapsed} volume={volume} />
            {recording && heard === 'silent' && !value ? (
              <T kind="small" color="warning" accessibilityLiveRegion="polite">
                Chưa nhận được âm thanh nào từ micro. Bạn kiểm tra micro nhé.
              </T>
            ) : null}
            {message ? (
              <T kind="small" color="warning" accessibilityLiveRegion="polite">
                {message}
              </T>
            ) : null}
            <Card style={[styles.transcript, chunks && styles.chunkTranscript]}>
              {/* While the tray is open the card is short: the label gives way so the last line stays readable. */}
              {tray ? null : (
                <T kind="caption" color="textSecondary">
                  Bạn đang nói
                </T>
              )}
              <ScrollView
                ref={scrollRef}
                style={styles.flex}
                showsVerticalScrollIndicator={false}
                onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: false })}
                onLayout={() => scrollRef.current?.scrollToEnd({ animated: false })}>
                <T style={[styles.said, !value && { color: theme.textSecondary }]}>{value || 'Chữ sẽ hiện ở đây khi bạn nói.'}</T>
              </ScrollView>
            </Card>
          </>
        )}
      </View>

      <Sheet open={leaving !== null} title="Bỏ lượt đang ghi?" onClose={() => setLeaving(null)}>
        <T kind="small" color="textSecondary">
          Phần bạn vừa nói sẽ không được lưu.
        </T>
        <Button label="Ghi tiếp" onPress={() => setLeaving(null)} />
        <Button label="Bỏ lượt này" variant="ghost" onPress={discardTake} />
      </Sheet>

      <Sheet open={questionOpen} title="Câu hỏi" onClose={() => setQuestionOpen(false)}>
        <T kind="heading">{lesson.question}</T>
        <T kind="small" color="textSecondary">
          {lesson.questionVi}
        </T>
        <SpeakButton text={lesson.question} label="Nghe câu hỏi" disabled={recording} />
      </Sheet>
    </LessonFrame>
  );
}

function KeywordRow({ keywords }: { keywords: string[] }) {
  const theme = useTheme();
  return (
    <View style={styles.keywords}>
      <T kind="caption" color="textSecondary">
        Từ khoá của bạn
      </T>
      {/* Wraps instead of scrolling sideways, so every keyword stays in view while speaking. */}
      <View style={styles.keywordList}>
        {keywords.map((keyword) => (
          <View key={keyword} style={[styles.keywordChip, { backgroundColor: theme.primarySoft, borderColor: theme.border }]}>
            <T style={styles.keywordText} color="primary">
              {keyword}
            </T>
          </View>
        ))}
      </View>
    </View>
  );
}

function StatusRow({ recording, elapsed, volume }: { recording: boolean; elapsed: number; volume: number }) {
  const theme = useTheme();
  if (!recording) {
    return (
      <T kind="small" color="textSecondary" accessibilityLiveRegion="polite">
        Chạm nút micro để bắt đầu
      </T>
    );
  }
  return (
    <Row style={styles.status}>
      <View style={[styles.recDot, { backgroundColor: theme.warning }]} />
      <T kind="bodyBold">Đang nghe</T>
      <T style={styles.clock} accessibilityLabel={`Đã ghi ${elapsed} giây`}>
        {mmss(elapsed)}
      </T>
      <View accessibilityLabel="Mức âm thanh" style={[styles.levelTrack, { backgroundColor: theme.backgroundSelected }]}>
        <View style={[styles.levelFill, { width: `${Math.round(volume * 100)}%`, backgroundColor: theme.primary }]} />
      </View>
    </Row>
  );
}

function SideButton({
  icon,
  label,
  active,
  nudge = false,
  onPress,
}: {
  icon: IconName;
  label: string;
  active: boolean;
  /** Silence for a while: one small bob (a soft highlight instead under reduced motion). */
  nudge?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const lift = useSharedValue(0);
  const bobStyle = useAnimatedStyle(() => ({ transform: [{ translateY: lift.value }] }));
  useEffect(() => {
    if (nudge && !reduced) {
      const ease = Easing.out(Easing.cubic);
      lift.set(withSequence(withTiming(-8, { duration: Durations.fast, easing: ease }), withTiming(0, { duration: Durations.base, easing: ease })));
    }
  }, [nudge, reduced, lift]);
  const highlighted = active || (nudge && reduced);
  return (
    <Animated.View style={bobStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: active }}
        onPress={onPress}
        style={[
          styles.side,
          { backgroundColor: highlighted ? theme.primarySoft : theme.card, borderColor: active ? theme.primary : theme.border },
        ]}>
        <Icon name={icon} color="primary" />
        <T kind="small" color="primary" style={styles.bold}>
          {label}
        </T>
      </Pressable>
    </Animated.View>
  );
}

function MicButton({ recording, busy, onPress }: { recording: boolean; busy: boolean; onPress: () => void }) {
  const theme = useTheme();
  const press = usePressScale(!busy);
  return (
    <Animated.View style={press.style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={recording ? 'Dừng và gửi để chữa bài' : 'Bắt đầu nói'}
        accessibilityState={{ selected: recording, busy }}
        disabled={busy}
        onPressIn={press.onPressIn}
        onPressOut={press.onPressOut}
        onPress={onPress}
        style={[styles.mic, { backgroundColor: recording ? theme.warning : theme.primary }]}>
        {busy ? <ActivityIndicator color={theme.onPrimary} /> : <Icon name={recording ? 'stop' : 'microphone'} size="lg" color="onPrimary" />}
      </Pressable>
    </Animated.View>
  );
}

const TRAY_TITLE: Record<HintLevel, { title: string; icon: IconName }> = {
  1: { title: 'Ý', icon: 'lightbulb-on-outline' },
  2: { title: 'Cụm từ', icon: 'puzzle-outline' },
  3: { title: 'Khung câu', icon: 'format-text' },
};

/** R-02: a low panel above the buttons with one hint at a time. Text is 18px so a glance is enough. */
function HintTray({
  hint,
  transcript,
  sentence,
  onReveal,
  maxHeight,
  onMore,
  onClose,
}: {
  hint: Hint;
  transcript: string;
  sentence: string;
  onReveal?: () => void;
  maxHeight: number;
  onMore: () => void;
  onClose: () => void;
}) {
  const theme = useTheme();
  const { title, icon } = TRAY_TITLE[hint.level];
  let content: ReactNode;
  switch (hint.kind) {
    case 'idea':
      content = (
        <T style={styles.hintText} numberOfLines={2}>
          {hint.text}
        </T>
      );
      break;
    case 'phrases':
      content = (
        <View style={styles.cards}>
          {hint.phrases.slice(0, 2).map((p) => {
            const said = usesPhrase(transcript, p.phrase);
            return (
              <View key={p.phrase} style={[styles.phraseCard, { backgroundColor: theme.successSoft }]}>
                <View style={styles.flex}>
                  <T style={styles.phraseText}>{p.phrase}</T>
                  <T kind="small" color="textSecondary">
                    {p.meaning}
                  </T>
                </View>
                {said ? <Icon name="check-circle" color="success" label="Bạn đã nói cụm này" /> : null}
              </View>
            );
          })}
        </View>
      );
      break;
    case 'frame':
      content = (
        <T style={styles.hintText}>
          {hint.text.split('___').map((part, i, all) => (
            <T key={i} style={styles.hintText}>
              {part}
              {i < all.length - 1 ? <T style={[styles.hintText, styles.blank, { textDecorationColor: theme.aqua }]}>{' '.repeat(8)}</T> : null}
            </T>
          ))}
        </T>
      );
      break;
    case 'empty':
      content = (
        <T kind="small" color="textSecondary" style={onReveal ? styles.hintText : undefined}>
          Bạn đã xem hết gợi ý cho câu này.
        </T>
      );
  }
  return (
    <View style={[styles.tray, { backgroundColor: theme.card, borderColor: theme.border, maxHeight }]}>
      <Row style={styles.trayHead}>
        <Icon name={icon} color="primary" />
        <T kind="bodyBold" style={styles.trayTitle}>
          {title}
        </T>
        <View style={styles.progress} accessibilityLabel={`Gợi ý ${hint.level}/3`}>
          {[1, 2, 3].map((n) => (
            <View key={n} style={[styles.progressDot, { backgroundColor: n <= hint.level ? theme.primary : theme.backgroundSelected }]} />
          ))}
        </View>
        <View style={styles.flex} />
        {hint.level < 3 ? (
          <Pressable accessibilityRole="button" onPress={onMore} hitSlop={4} style={styles.more}>
            <T kind="small" color="primary" style={styles.bold}>
              Thêm gợi ý ›
            </T>
          </Pressable>
        ) : null}
        <Pressable accessibilityRole="button" accessibilityLabel="Thu gợi ý lại" onPress={onClose} style={styles.fold}>
          <Icon name="chevron-down" color="textSecondary" />
        </Pressable>
      </Row>
      {onReveal ? (
        <ScrollView keyboardShouldPersistTaps="handled" style={styles.trayScroll}>
          {content}
          {sentence ? <T style={styles.hintText}>{sentence}</T> : (
            <Pressable accessibilityRole="button" onPress={onReveal} style={styles.more}>
              <T color="primary" style={styles.hintText}>Xem cả câu</T>
            </Pressable>
          )}
        </ScrollView>
      ) : content}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontFamily: Fonts.bodyBold },
  body: { flex: 1, minHeight: 0, gap: Spacing.two + 4 },
  compact: { gap: Spacing.one },
  chips: { flexDirection: 'row', gap: Spacing.one, justifyContent: 'space-between' },
  supportChip: { flexGrow: 1, minHeight: 48, alignItems: 'center', paddingHorizontal: Spacing.one },
  supportScroll: { flexGrow: 0, flexShrink: 1 },
  supportLine: { borderRadius: Radius.md, paddingHorizontal: Spacing.two, paddingVertical: 2 },
  chunkTranscript: { minHeight: 64, padding: Spacing.two },
  trayScroll: { flexGrow: 0 },
  question: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  keywords: { gap: Spacing.one },
  keywordList: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one + 2 },
  keywordChip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.two + 4,
    paddingVertical: 2,
  },
  keywordText: { fontFamily: Fonts.bodyBold, fontSize: 18, lineHeight: 24 },
  status: { minHeight: 32 },
  recDot: { width: 12, height: 12, borderRadius: Radius.pill },
  clock: { fontFamily: Fonts.heading, fontSize: 22, lineHeight: 30, minWidth: 56 },
  levelTrack: { flex: 1, height: 8, borderRadius: Radius.pill, overflow: 'hidden' },
  levelFill: { height: '100%', borderRadius: Radius.pill },
  transcript: { flex: 1, minHeight: 0 },
  said: { fontSize: 18, lineHeight: 28 },
  input: {
    flex: 1,
    minHeight: 96,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.three,
    fontFamily: Fonts.body,
    fontSize: 18,
    lineHeight: 28,
  },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sendWrap: { flex: 1, marginHorizontal: Spacing.two },
  side: {
    width: 72,
    minHeight: 60,
    borderRadius: 20,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingVertical: 6,
  },
  mic: { width: 72, height: 72, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  captionRow: { justifyContent: 'center', flexWrap: 'wrap', minHeight: 32 },
  link: { minHeight: 32, justifyContent: 'center', paddingHorizontal: Spacing.two },
  tray: { borderWidth: 1, borderRadius: Radius.lg, paddingHorizontal: Spacing.three, paddingTop: Spacing.one, paddingBottom: Spacing.two + 4, gap: Spacing.one, overflow: 'hidden' },
  trayHead: { gap: Spacing.one + 2 },
  trayTitle: { fontFamily: Fonts.headingSemi, fontSize: 18, lineHeight: 26 },
  progress: { flexDirection: 'row', gap: 6, marginLeft: Spacing.one },
  progressDot: { width: 8, height: 8, borderRadius: Radius.pill },
  more: { minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.one },
  fold: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', marginRight: -Spacing.two },
  hintText: { fontFamily: Fonts.bodyBold, fontSize: 18, lineHeight: 26 },
  blank: { textDecorationLine: 'underline' },
  cards: { gap: Spacing.two },
  phraseCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderRadius: 16, paddingVertical: Spacing.two, paddingHorizontal: Spacing.three - 4 },
  phraseText: { fontFamily: Fonts.bodyBold, fontSize: 18, lineHeight: 24 },
});
