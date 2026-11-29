// C-05 "Nối ý" (SPEAKING.md §2.7, docs/speaking/man-hinh.md C-05): the learner joins two of the sentences
// they built at C-04 with a linking word. Step 1: how do the two ideas relate (the app's guess is only a
// gentle note, never a "wrong"). Step 2: pick the linking word, see the joined sentence, edit it.
// Nothing here is checked or marked wrong; every step can be skipped.

import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { highlightSegments } from '@/lib/offline';
import { feel } from '@/lib/motion';
import { CONNECTORS, joinConnector, RELATION_LABEL, type ConnectPair, type Connector, type Relation } from '@/lib/sentence';
import type { JoinedSentence } from '@/lib/types';

import { speak } from './lesson';
import { Button, Card, Chip, Icon, Row, T } from './ui';

type Frame = (body: ReactNode, footer: ReactNode, fraction: number) => ReactNode;

const RELATIONS: Relation[] = ['cause', 'contrast', 'add'];

export function ConnectIdeas({
  pair,
  doneLabel = 'Sang phần nói',
  frame,
  onSave,
  onDone,
}: {
  pair: ConnectPair;
  doneLabel?: string;
  frame: Frame;
  /** The joined sentence the learner keeps. Not called when the step is skipped. */
  onSave: (joined: JoinedSentence) => void;
  onDone: () => void;
}) {
  const theme = useTheme();
  const { first, second } = pair;
  const [picked, setPicked] = useState<Relation | null>(null);
  /** The relation the learner settled on: their pick when it matches the app's guess, else after the note. */
  const [relation, setRelation] = useState<Relation | null>(null);
  const [connector, setConnector] = useState<Connector | null>(null);
  const [text, setText] = useState<string | null>(null);

  const pickRelation = (r: Relation) => {
    setPicked(r);
    setRelation(r === pair.relation ? r : null);
    setConnector(null);
    setText(null);
  };
  const settle = (r: Relation) => {
    feel('select');
    setPicked(r);
    setRelation(r);
  };
  const needsNote = picked !== null && relation === null;

  const body = (
    <>
      <T kind="caption" color="textSecondary">
        Nối ý · câu bạn đã ráp
      </T>
      <Card style={styles.sentences}>
        {[first, second].map((side, i) => (
          <Row key={side.phrase} style={styles.top}>
            <T kind="bodyBold" color="textSecondary" style={styles.number}>
              {i + 1}
            </T>
            <View style={styles.flex}>
              <Phrased sentence={side.sentence} phrase={side.phrase} />
            </View>
          </Row>
        ))}
      </Card>

      <T kind="heading">Hai ý này quan hệ thế nào?</T>
      <View style={styles.chips} accessibilityRole="radiogroup">
        {RELATIONS.map((r) => (
          <Chip key={r} label={RELATION_LABEL[r]} active={picked === r} onPress={() => pickRelation(r)} />
        ))}
      </View>

      {needsNote && picked ? (
        <Card tone="primarySoft" style={styles.note}>
          <Row style={styles.top}>
            <Icon name="lightbulb-on-outline" size="md" color="primary" />
            <T style={styles.flex} accessibilityLiveRegion="polite">
              {`App nghĩ hai ý này ${RELATION_LABEL[pair.relation].toLowerCase()}. Bạn vẫn có thể giữ cách của mình.`}
            </T>
          </Row>
          <Row style={styles.noteButtons}>
            <View style={styles.flex}>
              <Button label={`Đổi sang ${RELATION_LABEL[pair.relation]}`} variant="secondary" onPress={() => settle(pair.relation)} />
            </View>
            <View style={styles.flex}>
              <Button label={`Giữ ${RELATION_LABEL[picked]}`} variant="secondary" onPress={() => settle(picked)} />
            </View>
          </Row>
        </Card>
      ) : null}

      {relation ? (
        <>
          <T kind="caption" color="textSecondary">
            Bước 2 · Chọn cách nối
          </T>
          <View style={styles.options} accessibilityRole="radiogroup">
            {CONNECTORS[relation]
              // Once joined, only the chosen word stays (tap it to choose again): the joined sentence needs the room.
              .filter((c) => text === null || c.word === connector?.word)
              .map((c) => {
                const active = connector?.word === c.word;
                return (
                  <Pressable
                    key={c.word}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      feel('select');
                      setConnector(c);
                      setText(null);
                    }}
                    style={[styles.option, { backgroundColor: active ? theme.primarySoft : theme.card, borderColor: active ? theme.primary : theme.border }]}>
                    <T kind="bodyBold" color={active ? 'primary' : 'text'}>
                      {c.word}
                    </T>
                    <T kind="small" color="textSecondary" style={styles.flex}>
                      {c.formula}
                    </T>
                  </Pressable>
                );
              })}
          </View>
        </>
      ) : (
        <T kind="small" color="textSecondary">
          Chọn quan hệ ở trên trước
        </T>
      )}

      {text !== null ? (
        <Card tone="successSoft" style={styles.sentences}>
          <Row style={styles.between}>
            <Row style={styles.flex}>
              <Icon name="check-circle" size="md" color="success" />
              <T kind="bodyBold" color="success">
                Câu bạn ghép
              </T>
            </Row>
            <Pressable accessibilityRole="button" accessibilityLabel="Nghe câu ghép" onPress={() => speak(text)} style={styles.iconButton}>
              <Icon name="volume-high" size="md" color="success" />
            </Pressable>
          </Row>
          <TextInput
            accessibilityLabel="Câu bạn ghép"
            value={text}
            onChangeText={setText}
            multiline
            autoCapitalize="sentences"
            textAlignVertical="top"
            style={[styles.input, { color: theme.text, backgroundColor: theme.card, borderColor: theme.border }]}
          />
        </Card>
      ) : null}
    </>
  );

  const footer =
    text === null ? (
      <>
        <Button
          label="Ghép câu"
          disabled={!connector}
          onPress={() => {
            if (!connector) return;
            feel('success');
            setText(joinConnector(first.sentence, second.sentence, connector));
          }}
        />
        <Button label="Bỏ qua, nói luôn" variant="ghost" onPress={onDone} />
      </>
    ) : (
      <>
        <Button
          label={doneLabel}
          disabled={text.trim().length === 0}
          onPress={() => {
            if (relation && connector) {
              onSave({ phrases: [first.phrase, second.phrase], relation, connector: connector.word, sentence: text.trim() });
            }
            onDone();
          }}
        />
        <Button label="Bỏ qua, nói luôn" variant="ghost" onPress={onDone} />
      </>
    );

  return frame(body, footer, 1);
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
  top: { alignItems: 'flex-start' },
  between: { justifyContent: 'space-between', alignItems: 'center' },
  number: { width: 20 },
  sentences: { gap: Spacing.two },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  note: { gap: Spacing.two, paddingVertical: Spacing.two },
  noteButtons: { gap: Spacing.two },
  options: { gap: Spacing.two },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  input: {
    minHeight: 76,
    maxHeight: 120,
    borderWidth: 1.5,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 17,
    lineHeight: 24,
  },
  iconButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
