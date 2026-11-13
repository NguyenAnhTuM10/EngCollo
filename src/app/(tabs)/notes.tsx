import { useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { FixList, PhraseCard, VersionCards, versionList } from '@/components/lesson';
import { Card, Row, Screen, T, Tag } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { findLesson } from '@/data/lessons';
import { useStore } from '@/lib/store';
import type { Note } from '@/lib/types';

export default function NotesScreen() {
  const notes = useStore((s) => s.notes);
  const list = Object.values(notes).sort((a, b) => b.date.localeCompare(a.date));
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <Screen>
      <View style={{ gap: Spacing.one, paddingTop: Spacing.two }}>
        <T kind="title">Sổ tay</T>
        <T color="textSecondary">Mọi thứ ở đây đều xây từ chính câu trả lời của bạn.</T>
      </View>

      {list.length === 0 ? (
        <Card tone="backgroundElement">
          <T color="textSecondary">Chưa có ghi chú. Học xong bài đầu tiên, sổ tay sẽ tự được ghi.</T>
        </Card>
      ) : (
        list.map((note) => (
          <NoteCard
            key={note.lessonId}
            note={note}
            open={openId === note.lessonId}
            onToggle={() => setOpenId(openId === note.lessonId ? null : note.lessonId)}
          />
        ))
      )}
    </Screen>
  );
}

function NoteCard({ note, open, onToggle }: { note: Note; open: boolean; onToggle: () => void }) {
  const unit = findLesson(note.lessonId)?.unit;
  const versions = versionList(note, note.nextBand ?? note.targetBand, note.targetBand);
  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={{ gap: Spacing.one }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Tag label={unit ? unit.title : 'Bài học'} />
          <T kind="small" color="textSecondary">
            {note.date} {open ? '▲' : '▼'}
          </T>
        </Row>
        <T kind="bodyBold">{note.question}</T>
        {open ? null : (
          <T kind="small" color="textSecondary">
            {note.collocations.length} cụm từ · {note.fixes.length} điểm cần nhớ
          </T>
        )}
      </Pressable>

      {open ? (
        <View style={{ gap: Spacing.three, paddingTop: Spacing.two }}>
          <Section title="1. Cụm từ và cách nói khác">
            {note.collocations.map((c) => (
              <PhraseCard key={c.phrase} item={c} />
            ))}
          </Section>

          {note.pattern ? (
            <Section title={`2. Mẫu câu ghép với “${note.pattern.connector}”`}>
              <T>{note.pattern.sentence}</T>
            </Section>
          ) : null}

          <Section title={note.source === 'sample' ? '3. Bài mẫu' : '3. Bài nói đã sửa'}>
            {/* The notebook is the full reference: nothing folded here. */}
            <VersionCards entries={versions.map((v) => ({ ...v, later: false }))} />
          </Section>

          <Section title="4. Lỗi cá nhân">
            {note.fixes.length > 0 ? <FixList fixes={note.fixes} /> : <T color="textSecondary">Không có lỗi nào được ghi.</T>}
          </Section>
        </View>
      ) : null}
    </Card>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: Spacing.two }}>
      <T kind="caption" color="textSecondary">
        {title}
      </T>
      {children}
    </View>
  );
}
