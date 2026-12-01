import * as Speech from 'expo-speech';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Fonts, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { compareRepeat, type RepeatResult } from '@/lib/diff';
import { feel } from '@/lib/motion';
import { highlightSegments } from '@/lib/offline';
import { dictationAvailable, useDictation } from '@/lib/voice';

import { speak } from './lesson';
import { Button, Card, Icon, Row, T } from './ui';

type RepeatSentenceProps = {
  sentence: string;
  phrases?: string[];
  autoPlay?: boolean;
  onResult?: (result: RepeatResult) => void;
  onNext?: () => void;
  nextLabel?: string;
};

type MicPhase = 'idle' | 'starting' | 'stopping';
type MicAttempt = { text: string; started: boolean; stopTimer?: ReturnType<typeof setTimeout> };

export function RepeatSentence(props: RepeatSentenceProps) {
  return <RepeatExercise key={props.sentence} {...props} />;
}

function RepeatExercise({ sentence, phrases = [], autoPlay = true, onResult, onNext, nextLabel }: RepeatSentenceProps) {
  const theme = useTheme();
  const [canDictate] = useState(dictationAvailable);
  const [typed, setTyped] = useState('');
  const [transcript, setTranscript] = useState('');
  const [result, setResult] = useState<RepeatResult | null>(null);
  const [micPhase, setMicPhase] = useState<MicPhase>('idle');
  const [micNote, setMicNote] = useState<string | null>(null);
  const attempt = useRef<MicAttempt | null>(null);
  const played = useRef(false);
  const { listening, error, start, stop, abort } = useDictation((text) => {
    if (!attempt.current) return;
    attempt.current.text = text;
    setTranscript(text);
  });

  const play = (rate?: number) => {
    if (attempt.current) return;
    played.current = true;
    speak(sentence, rate);
  };
  const playOnMount = useEffectEvent(() => {
    if (autoPlay && !played.current) play();
  });
  useEffect(() => {
    // Deferring lets the dev-mode effect replay cancel the first scheduled playback.
    const timer = setTimeout(playOnMount, 0);
    return () => {
      clearTimeout(timer);
      clearTimeout(attempt.current?.stopTimer);
      attempt.current = null;
      if (played.current) void Speech.stop();
    };
  }, []);

  const check = (text: string) => {
    const said = text.trim();
    if (!said) return;
    const nextResult = compareRepeat(sentence, said);
    setResult(nextResult);
    onResult?.(nextResult);
  };

  const finishMic = (current: MicAttempt) => {
    if (attempt.current !== current) return;
    // Release this attempt before scoring so late events cannot report it twice.
    clearTimeout(current.stopTimer);
    attempt.current = null;
    setMicPhase('idle');
    if (current.text.trim()) check(current.text);
    else setMicNote('Bạn thử nhắc câu lại nhé.');
  };
  const finishOnEnd = useEffectEvent(finishMic);
  useEffect(() => {
    const current = attempt.current;
    if (!current) return;
    if (listening) {
      current.started = true;
      return;
    }
    if (!current.started && !error) return;
    const timer = setTimeout(() => finishOnEnd(current), 0);
    return () => clearTimeout(timer);
  }, [listening, error]);

  const toggleMic = async () => {
    const current = attempt.current;
    if (current) {
      if (!listening || current.stopTimer !== undefined) return;
      feel('tap');
      setMicPhase('stopping');
      // Recognition can return its final words after stop. Recover if it never sends an end event.
      current.stopTimer = setTimeout(() => {
        abort();
        finishMic(current);
      }, 1500);
      stop();
      return;
    }

    const nextAttempt: MicAttempt = { text: '', started: false };
    attempt.current = nextAttempt;
    feel('tap');
    setResult(null);
    setTranscript('');
    setMicNote(null);
    setMicPhase('starting');
    try {
      await Speech.stop();
      if (attempt.current !== nextAttempt) return;
      await start('');
      // Native permission can finish after the learner skips this sentence.
      if (attempt.current !== nextAttempt) abort();
    } catch {
      if (attempt.current !== nextAttempt) return;
      finishMic(nextAttempt);
      setMicNote('Chưa bật được micro. Bạn thử lại nhé.');
    }
  };

  const toggleFromKeyboard = useEffectEvent(() => void toggleMic());
  useEffect(() => {
    if (!canDictate || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space') return;
      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.isContentEditable || target?.closest('input, textarea, select, button, a, [role="button"], [role="radio"]')) return;
      event.preventDefault();
      if (!event.repeat) toggleFromKeyboard();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [canDictate]);

  const stopping = micPhase === 'stopping';
  const starting = micPhase === 'starting' && !listening;
  const micBusy = starting || stopping;
  const micLabel = stopping ? 'Đang nhận từ cuối…' : starting ? 'Đang bật micro…'
    : listening ? 'Chạm để dừng' : 'Chạm để nhắc câu';
  const note = error ?? micNote;

  return (
    <View style={styles.exercise}>
      <Card>
        <T kind="bodyBold" style={styles.sentence}>
          {result
            ? result.words.map(({ text, ok }, index) => (
                <Text key={index} style={{ color: ok ? theme.success : theme.textSecondary }}>
                  {index > 0 ? ' ' : ''}{text}
                </Text>
              ))
            : highlightSegments(sentence, phrases).map(({ text, phrase }, index) => (
                <Text key={index} style={phrase ? { color: theme.primary, backgroundColor: theme.primarySoft } : undefined}>
                  {text}
                </Text>
              ))}
        </T>
      </Card>

      <Row style={styles.center}>
        <Button label="Nghe lại" variant="ghost" icon="volume-high" disabled={micPhase !== 'idle'} onPress={() => play(0.95)} />
        <Button label="Chậm hơn" variant="ghost" icon="speedometer-slow" disabled={micPhase !== 'idle'} onPress={() => play(0.7)} />
      </Row>

      {canDictate ? (
        <View style={styles.micArea}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={micLabel}
            accessibilityState={{ disabled: micBusy, busy: micBusy }}
            disabled={micBusy}
            onPress={() => void toggleMic()}
            style={({ pressed }) => [
              styles.mic,
              { backgroundColor: listening ? theme.primary : theme.primarySoft, opacity: pressed ? 0.8 : 1 },
            ]}>
            <Icon name={listening || stopping ? 'stop' : 'microphone'} size="lg" color={listening ? 'onPrimary' : 'primary'} />
          </Pressable>
          <T color="textSecondary">{micLabel}{Platform.OS === 'web' && !micBusy ? ' · Phím cách' : ''}</T>
          {(listening || stopping) && transcript ? (
            <T style={styles.transcript} numberOfLines={2} ellipsizeMode="head">{transcript}</T>
          ) : !result && micPhase === 'idle' && note ? (
            <T color="textSecondary" style={styles.transcript} accessibilityLiveRegion="polite">{note}</T>
          ) : null}
        </View>
      ) : (
        <View style={styles.fallback}>
          <T color="textSecondary">Máy không nhận dạng được giọng nói.</T>
          <TextInput
            accessibilityLabel="Gõ câu bạn vừa nói"
            placeholder="Gõ câu bạn vừa nói"
            placeholderTextColor={theme.textSecondary}
            value={typed}
            onChangeText={setTyped}
            onSubmitEditing={() => check(typed)}
            style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
          />
          <Button label="Kiểm tra" variant="secondary" disabled={!typed.trim()} onPress={() => check(typed)} />
        </View>
      )}

      {result ? (
        <View style={styles.feedback} accessibilityLiveRegion="polite">
          <T kind="bodyBold">Bạn nhắc được {result.matched}/{result.total} từ</T>
          {result.complete ? (
            <T color="success">Nhắc trọn câu!</T>
          ) : result.gaps.length > 0 ? (
            <T color="textSecondary">Còn thiếu: {result.gaps.slice(0, 2).join(' · ')}</T>
          ) : null}
        </View>
      ) : null}

      {onNext ? <Button label={nextLabel ?? 'Tiếp'} onPress={onNext} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  exercise: { gap: Spacing.two },
  sentence: { fontSize: 20, lineHeight: 28 },
  center: { justifyContent: 'center' },
  micArea: { alignItems: 'center', gap: Spacing.one },
  mic: { width: 72, height: 72, borderRadius: Radius.pill, alignItems: 'center', justifyContent: 'center' },
  transcript: { alignSelf: 'stretch', textAlign: 'center' },
  fallback: { gap: Spacing.two },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontFamily: Fonts.body,
    fontSize: 16,
    lineHeight: 24,
  },
  feedback: { gap: Spacing.half },
});
