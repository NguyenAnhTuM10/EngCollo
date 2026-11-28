import * as Speech from 'expo-speech';
import { useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';

import { joinSpeech } from './logic';

type Lib = typeof import('expo-speech-recognition');
type Subscription = { remove: () => void };

// The native module is missing in Expo Go, where importing the package throws.
// Loading it lazily lets the app fall back to keyboard dictation there instead of crashing.
let lib: Lib | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  lib = require('expo-speech-recognition') as Lib;
} catch {
  lib = null;
}

/** True when this build can turn speech into text (development/production build, or a supporting browser). */
export function dictationAvailable(): boolean {
  try {
    return lib?.ExpoSpeechRecognitionModule.isRecognitionAvailable() ?? false;
  } catch {
    return false;
  }
}

const ERRORS: Record<string, string> = {
  'not-allowed': 'App chưa được phép dùng micro. Bạn bật quyền Micro và Nhận dạng giọng nói trong Cài đặt nhé.',
  'service-not-allowed': 'Máy chưa bật nhận dạng giọng nói. Bạn bật Siri & Đọc chính tả trong Cài đặt nhé.',
  'language-not-supported': 'Máy chưa hỗ trợ nhận dạng tiếng Anh. Bạn gõ câu trả lời giúp mình nhé.',
  'no-speech': 'Mình chưa nghe thấy gì. Bạn thử nói lại nhé.',
  'speech-timeout': 'Mình chưa nghe thấy gì. Bạn thử nói lại nhé.',
  network: 'Nhận dạng giọng nói cần mạng. Bạn kiểm tra kết nối rồi thử lại nhé.',
  'audio-capture': 'Không thu được âm thanh từ micro. Bạn thử lại nhé.',
  interrupted: 'Phần thu âm bị ngắt giữa chừng. Bạn bấm nói lại nhé.',
};

/**
 * Speech-to-text for an answer box. While listening, `onText` receives the box's previous
 * content plus everything recognised so far, so the learner sees their words appear live.
 */
/**
 * What the recogniser has picked up so far in this session, so the learner can tell
 * "microphone hears nothing" apart from "hears me but no words yet".
 * - waiting: listening, no sound yet
 * - silent: listening for a while and still no sound (likely wrong or muted microphone)
 * - sound: some sound detected
 * - words: words recognised
 */
export type Heard = 'waiting' | 'silent' | 'sound' | 'words';

const SILENCE_WARNING_MS = 5000;

/** The message shown when the recogniser heard nothing for a while: the learner may simply not have spoken yet. */
export const SILENCE_ERROR = ERRORS['no-speech'];

/** iOS and Android report the input level roughly from -2 to 10; map it to 0–1 for a level bar. */
export function normaliseLevel(value: number): number {
  return Math.max(0, Math.min(1, (value + 2) / 12));
}

export function useDictation(onText: (text: string) => void) {
  const [listening, setListening] = useState(false);
  const [heard, setHeard] = useState<Heard>('waiting');
  const [error, setError] = useState<string | null>(null);
  const [level, setLevel] = useState(0);
  const subs = useRef<Subscription[]>([]);
  const committed = useRef('');
  const onTextRef = useRef(onText);
  const silenceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    onTextRef.current = onText;
  });

  const clearSilenceTimer = () => {
    if (silenceTimer.current) clearTimeout(silenceTimer.current);
    silenceTimer.current = null;
  };

  /** Move forward only (waiting/silent → sound → words), never back. */
  const markHeard = (next: 'sound' | 'words') => {
    clearSilenceTimer();
    setHeard((prev) => (prev === 'words' ? prev : next));
  };

  const cleanup = () => {
    clearSilenceTimer();
    subs.current.forEach((s) => s.remove());
    subs.current = [];
    setListening(false);
    setLevel(0);
  };

  useEffect(
    () => () => {
      if (silenceTimer.current) clearTimeout(silenceTimer.current);
      if (subs.current.length > 0) {
        subs.current.forEach((s) => s.remove());
        subs.current = [];
        try {
          lib?.ExpoSpeechRecognitionModule.abort();
        } catch {
          // Nothing to abort.
        }
      }
    },
    [],
  );

  const start = async (currentText: string) => {
    const mod = lib?.ExpoSpeechRecognitionModule;
    if (!mod || subs.current.length > 0) return;
    setError(null);
    Speech.stop(); // do not let the app's own voice be transcribed

    // Browsers ask for the microphone themselves when recognition starts.
    if (Platform.OS !== 'web') {
      const permission = await mod.requestPermissionsAsync();
      if (!permission.granted) {
        setError(ERRORS['not-allowed']);
        return;
      }
    }

    committed.current = currentText;
    setHeard('waiting');
    subs.current = [
      mod.addListener('start', () => {
        setListening(true);
        clearSilenceTimer();
        silenceTimer.current = setTimeout(
          () => setHeard((prev) => (prev === 'waiting' ? 'silent' : prev)),
          SILENCE_WARNING_MS,
        );
      }),
      mod.addListener('soundstart', () => markHeard('sound')),
      mod.addListener('speechstart', () => markHeard('sound')),
      mod.addListener('volumechange', (event) => {
        setLevel(normaliseLevel(event.value));
        if (event.value > 0) markHeard('sound');
      }),
      mod.addListener('nomatch', () =>
        setError('Mình nghe thấy âm thanh nhưng chưa nhận ra từ nào. Bạn nói gần micro và rõ hơn một chút nhé.'),
      ),
      mod.addListener('result', (event) => {
        const spoken = event.results[0]?.transcript ?? '';
        if (spoken.trim()) markHeard('words');
        const text = joinSpeech(committed.current, spoken);
        // Some platforms deliver speech in segments: keep each finished segment before the next one starts.
        if (event.isFinal) committed.current = text;
        onTextRef.current(text);
      }),
      mod.addListener('error', (event) => {
        if (event.error !== 'aborted') setError(ERRORS[event.error] ?? 'Chưa nhận được giọng nói. Bạn thử lại nhé.');
      }),
      mod.addListener('end', cleanup),
    ];

    try {
      mod.start({
        lang: 'en-US',
        interimResults: true,
        continuous: true,
        addsPunctuation: true,
        maxAlternatives: 1,
        iosTaskHint: 'dictation',
        volumeChangeEventOptions: { enabled: true, intervalMillis: 300 },
      });
    } catch {
      cleanup();
      setError('Chưa bật được micro. Bạn thử lại nhé.');
    }
  };

  const stop = () => {
    try {
      lib?.ExpoSpeechRecognitionModule.stop();
    } catch {
      cleanup();
    }
  };

  /** Drops the take: stops recognition and ignores any words still on their way. */
  const abort = () => {
    cleanup();
    try {
      lib?.ExpoSpeechRecognitionModule.abort();
    } catch {
      // Nothing to abort.
    }
  };

  return { listening, heard, error, level, start, stop, abort };
}
