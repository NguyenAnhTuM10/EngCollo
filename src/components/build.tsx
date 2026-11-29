// C-04 "Ráp câu" (SPEAKING.md §2.7, docs/speaking/man-hinh.md C-04): for each chosen phrase the learner
// picks one of 2–3 sentence patterns (Dễ / Vừa / Khó) and builds their own sentence on it, from word
// tiles while the phrase is new, typed later. Without AI the check is basic (the phrase and the pattern's
// fixed words) and the screen says so. Nothing is ever "wrong": the screen says what is still missing.

import { useMemo, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { PATTERN_BY_ID } from '@/data/patterns';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { sameWords, shuffle } from '@/lib/drill';
import { feel } from '@/lib/motion';
import { highlightSegments, usesPhrase } from '@/lib/offline';
import { buildsWithTiles, buildTiles, builtTip, checkBuilt, tilesSentence } from '@/lib/sentence';
import type { BankPhrase, BuiltSentence, Pattern, PatternLevel, PhraseUse } from '@/lib/types';

import { Tiles } from './drill';
import { AnswerInput, speak } from './lesson';
import { Button, Card, Icon, Row, T, Tag } from './ui';

const LEVEL_LABEL: Record<PatternLevel, string> = { easy: 'Dễ', mid: 'Vừa', hard: 'Khó' };

type Frame = (body: ReactNode, footer: ReactNode, fraction: number) => ReactNode;

export function SentenceBuild({
  phrases,
  uses,
  levels = {},
  saved,
  pool,
  doneLabel,
  frame,
  onSave,
  onDone,
}: {
  /** The phrases to build with, in order (`buildQueue`). */
  phrases: BankPhrase[];
  uses: Record<string, PhraseUse>;
  /** Phrase levels 1–5 (default 1): levels 1–2 build from tiles. */
  levels?: Record<string, number>;
  /** Sentences already built for this question (reopened lesson): shown again, still editable. */
  saved: Record<string, BuiltSentence>;
  /** Other whole phrases of the topic, one of which joins the tiles as a loose tile. */
  pool: string[];
  doneLabel: string;
  frame: Frame;
  onSave: (phrase: string, built: BuiltSentence) => void;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(0);
  const phrase = phrases[index];
  if (!phrase) return null;
  const last = index === phrases.length - 1;
  return (
    <PhraseStep
      key={phrase.phrase}
      phrase={phrase}
      use={uses[phrase.phrase]}
      level={levels[phrase.phrase] ?? 1}
      saved={saved}
      order={phrases.map((p) => p.phrase)}
      position={index}
      loose={pool.filter((p) => !phrases.some((x) => x.phrase === p))}
      nextLabel={last ? doneLabel : 'Cụm tiếp theo'}
      frame={frame}
      onSave={onSave}
      onNext={() => (last ? onDone() : setIndex(index + 1))}
    />
  );
}

function PhraseStep({
  phrase,
  use,
  level,
  saved,
  order,
  position,
  loose,
  nextLabel,
  frame,
  onSave,
  onNext,
}: {
  phrase: BankPhrase;
  use: PhraseUse;
  level: number;
  saved: Record<string, BuiltSentence>;
  order: string[];
  position: number;
  loose: string[];
  nextLabel: string;
  frame: Frame;
  onSave: (phrase: string, built: BuiltSentence) => void;
  onNext: () => void;
}) {
  const theme = useTheme();
  const before = saved[phrase.phrase];
  const patterns = use.patterns.map((id) => PATTERN_BY_ID[id]).filter((p): p is Pattern => Boolean(p));
  // "gợi ý cho bạn": the easy pattern while the phrase is new, the next one from level 3.
  const recommended = patterns[level >= 3 ? Math.min(1, patterns.length - 1) : 0];
  const [patternId, setPatternId] = useState<string | null>(before?.patternId ?? null);
  const pattern = patternId ? PATTERN_BY_ID[patternId] : null;
  // Tiles need a sentence to rebuild: the hint, which is written on the first (easy) pattern.
  const tileMode = Boolean(pattern) && buildsWithTiles(level) && patternId === use.patterns[0];
  const tiles = useMemo(
    () => buildTiles(use.hint, phrase.phrase, shuffle(loose, `loose:${phrase.phrase}`)[0] ?? null, `tiles:${phrase.phrase}`),
    [use.hint, phrase.phrase, loose],
  );
  const [placed, setPlaced] = useState<number[]>([]);
  const [text, setText] = useState(before && before.patternId === patternId ? before.sentence : '');
  // A phrase built before (reopened lesson, or Back from the next step) shows its sentence again.
  const [done, setDone] = useState<string | null>(before?.sentence ?? null);
  const [tip, setTip] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);

  const choose = (id: string) => {
    feel('select');
    setPatternId(id);
    setPlaced([]);
    setText(before?.patternId === id ? before.sentence : '');
    setTip(null);
    setShowHint(false);
  };

  const check = () => {
    if (!pattern) return;
    if (tileMode) {
      const words = placed.map((i) => tiles.tiles[i]);
      if (sameWords(words, tiles.answer)) return accept(tilesSentence(words));
      const phraseTile = tiles.answer.find((t) => usesPhrase(t, phrase.phrase));
      feel('warning');
      return setTip(phraseTile && !words.includes(phraseTile) ? builtTip({ ok: false, missing: ['phrase'] }, pattern, phrase.phrase) : 'Thử đổi chỗ vài thẻ nhé.');
    }
    const result = checkBuilt(text, pattern, phrase);
    if (result.ok) return accept(text.trim());
    feel('warning');
    setTip(builtTip(result, pattern, phrase.phrase));
  };

  const accept = (sentence: string) => {
    if (!pattern) return;
    feel('success');
    speak(sentence);
    onSave(phrase.phrase, { patternId: pattern.id, sentence });
    setTip(null);
    setDone(sentence);
  };

  const builtSoFar = order
    .map((p) => (p === phrase.phrase && done ? { phrase: p, sentence: done } : saved[p] ? { phrase: p, sentence: saved[p].sentence } : null))
    .filter((x): x is { phrase: string; sentence: string } => Boolean(x));

  const header = (
    <>
      <T kind="caption" color="textSecondary">
        {`Ráp câu · cụm ${position + 1}/${order.length}`}
      </T>
      <Card tone="primarySoft" style={styles.phraseCard}>
        <Row style={styles.between}>
          <T kind="heading" style={styles.flex}>
            {phrase.phrase}
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel={`Nghe: ${phrase.phrase}`} onPress={() => speak(phrase.phrase)} style={styles.iconButton}>
            <Icon name="volume-high" size="md" color="primary" />
          </Pressable>
        </Row>
        <T kind="small" color="primary">
          {phrase.meaning}
        </T>
      </Card>
    </>
  );

  // ---- Done: the learner's sentence, with the phrase highlighted, and the ones built so far ----
  if (done) {
    return frame(
      <>
        {header}
        <Card tone="successSoft">
          <Row>
            <Icon name="check-circle" size="md" color="success" />
            <T kind="bodyBold" color="success">
              Câu hay đó!
            </T>
          </Row>
          <Phrased sentence={done} phrase={phrase.phrase} />
          <Pressable accessibilityRole="button" accessibilityLabel="Nghe câu của bạn" onPress={() => speak(done)} style={[styles.pill, { borderColor: theme.successBright }]}>
            <Icon name="volume-high" size="sm" color="success" />
            <T kind="small" color="success" style={styles.bold}>
              Nghe câu của bạn
            </T>
          </Pressable>
        </Card>
        {builtSoFar.length > 1 ? (
          <>
            <T kind="caption" color="textSecondary">
              Câu bạn đã ráp
            </T>
            <Card>
              {builtSoFar.map((b) => (
                <Row key={b.phrase} style={styles.top}>
                  <Icon name="check" size="sm" color="success" />
                  <View style={styles.flex}>
                    <Phrased sentence={b.sentence} phrase={b.phrase} />
                  </View>
                </Row>
              ))}
            </Card>
          </>
        ) : null}
      </>,
      <>
        <Button label={nextLabel} onPress={onNext} />
        <Button
          label="Ráp lại câu này"
          variant="ghost"
          onPress={() => {
            setDone(null);
            setPlaced([]);
            setTip(null);
          }}
        />
      </>,
      (position + 1) / order.length,
    );
  }

  // ---- Choose a pattern ----
  if (!pattern) {
    return frame(
      <>
        {header}
        <Card>
          <T kind="caption" color="textSecondary">
            Ý của bạn
          </T>
          <T>{use.vi}</T>
        </Card>
        <T kind="heading">Chọn một khung để ráp câu</T>
        <View style={styles.options}>
          {patterns.map((p) => (
            <Pressable
              key={p.id}
              accessibilityRole="button"
              accessibilityLabel={`${LEVEL_LABEL[p.level]}: ${p.formula}${p === recommended ? ', gợi ý cho bạn' : ''}`}
              onPress={() => choose(p.id)}
              style={[styles.option, { backgroundColor: theme.card, borderColor: theme.border }]}>
              <Tag label={LEVEL_LABEL[p.level]} tone="neutral" />
              <View style={styles.flex}>
                <T kind="bodyBold">{p.formula}</T>
                <T kind="small" color="textSecondary">
                  {p.vi}
                </T>
              </View>
              {p === recommended ? <Tag label="gợi ý cho bạn" tone="success" /> : null}
            </Pressable>
          ))}
        </View>
      </>,
      <T kind="small" color="textSecondary" style={styles.center}>
        Khung nào cũng được, bạn chọn
      </T>,
      position / order.length,
    );
  }

  // ---- Build on the chosen pattern: tiles while the phrase is new, typing later ----
  const ready = tileMode ? placed.length > 0 : text.trim().length > 0;
  return frame(
    <>
      <T kind="caption" color="textSecondary">
        {`Ráp câu · cụm ${position + 1}/${order.length}`}
      </T>
      <Card tone="primarySoft" style={styles.compact}>
        <Row style={styles.between}>
          <View style={styles.flex}>
            <T kind="bodyBold">{phrase.phrase}</T>
            <T kind="small" color="primary">
              {phrase.meaning}
            </T>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Nghe: ${phrase.phrase}`} onPress={() => speak(phrase.phrase)} style={styles.iconButton}>
            <Icon name="volume-high" size="md" color="primary" />
          </Pressable>
        </Row>
        <Row style={styles.between}>
          <Tag label={LEVEL_LABEL[pattern.level]} tone="neutral" />
          <T kind="bodyBold" color="primary" style={styles.flex}>
            {pattern.formula}
          </T>
          <Pressable accessibilityRole="button" accessibilityLabel="Đổi khung" onPress={() => setPatternId(null)} style={styles.change}>
            <T kind="small" color="primary" style={styles.bold}>
              Đổi
            </T>
          </Pressable>
        </Row>
      </Card>
      <T kind="small" color="textSecondary">{`Ý: ${use.vi}`}</T>
      {tileMode ? (
        <Tiles
          tiles={tiles.tiles}
          placed={placed}
          locked={false}
          onPlace={(i) => {
            setPlaced([...placed, i]);
            setTip(null);
          }}
          onRemove={(i) => {
            setPlaced(placed.filter((p) => p !== i));
            setTip(null);
          }}
        />
      ) : (
        <AnswerInput
          value={text}
          onChange={(t) => {
            setText(t);
            setTip(null);
          }}
          placeholder={pattern.cue}
          lines={2}
        />
      )}
      {tip ? (
        <Card tone="primarySoft" style={styles.compact}>
          <Row style={styles.top}>
            <Icon name="lightbulb-on-outline" size="md" color="primary" />
            <T style={styles.flex} accessibilityLiveRegion="polite">
              <T kind="bodyBold">Gần được rồi! </T>
              {tip}
            </T>
          </Row>
        </Card>
      ) : null}
      {showHint ? (
        <Card tone="backgroundElement">
          <T kind="caption" color="textSecondary">
            {patternId === use.patterns[0] ? 'Gợi ý câu' : 'Ví dụ của khung'}
          </T>
          <T>{patternId === use.patterns[0] ? use.hint : pattern.example}</T>
        </Card>
      ) : null}
      {tip ? null : (
        <T kind="small" color="textSecondary">
          Kiểm tra cơ bản: đúng cụm và đúng khung
        </T>
      )}
    </>,
    <>
      <Button label={tip ? 'Kiểm tra lại' : 'Kiểm tra'} onPress={check} disabled={!ready} />
      {!showHint ? <Button label="Xem gợi ý câu" variant="ghost" onPress={() => setShowHint(true)} /> : null}
    </>,
    position / order.length,
  );
}

/** A sentence with its phrase in bold. */
function Phrased({ sentence, phrase }: { sentence: string; phrase: string }) {
  return (
    <T>
      {highlightSegments(sentence, [phrase]).map((part, i) => (
        <T key={i} kind={part.phrase ? 'bodyBold' : 'body'} color={part.phrase ? 'success' : 'text'}>
          {part.text}
        </T>
      ))}
    </T>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bold: { fontWeight: '700' },
  center: { textAlign: 'center' },
  top: { alignItems: 'flex-start' },
  between: { justifyContent: 'space-between', alignItems: 'center' },
  phraseCard: { gap: Spacing.one },
  compact: { gap: Spacing.one, paddingVertical: Spacing.two },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  change: { minHeight: 48, justifyContent: 'center', paddingHorizontal: Spacing.two },
  options: { gap: Spacing.two },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: 56,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    alignSelf: 'flex-start',
    minHeight: 48,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
});
