import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Journey, type JourneyStage, type SceneKind } from '@/components/journey';
import { JourneyHeader } from '@/components/journey-header';
import { Row, T, Tag, type IconName } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { suggestedTalkLesson, TALK_TOPICS } from '@/data/talk';
import { dayKey, daysThisWeek, streak } from '@/lib/logic';
import { useStore } from '@/lib/store';

/** Everyday conversation follows a river from its spring (bottom of the map) to the sea on the horizon (top). */
const RIVER: Record<string, SceneKind> = {
  talk: 'spring',
  food: 'stream',
  shop: 'village',
  move: 'bridge',
  day: 'fields',
  feel: 'sea',
};

function greeting(done: number) {
  if (done === 0) return 'Collocation để nói chuyện hằng ngày, không cần IELTS. Xuôi dòng nào!';
  if (done < 6) return `${done * 3} cụm giao tiếp rồi. Dòng sông đang chảy về biển!`;
  return `${done * 3} cụm rồi! Biển lớn ngay phía trước.`;
}

export default function TalkScreen() {
  const { activeDays, weeklyGoal, xp, talkDone } = useStore();
  const today = dayKey();
  const next = suggestedTalkLesson(talkDone);
  const learned = Object.keys(talkDone).length * 3;

  const stages: JourneyStage[] = TALK_TOPICS.map((topic) => ({
    id: topic.id,
    title: topic.title,
    place: topic.place,
    icon: topic.icon as IconName,
    scene: RIVER[topic.id] ?? 'stream',
    stops: topic.lessons.map((lesson) => {
      const done = lesson.id in talkDone;
      const phrases = lesson.phrases.map((name) => topic.phrases.find((p) => p.phrase === name)).filter((p) => p !== undefined);
      return {
        id: lesson.id,
        icon: topic.icon as IconName,
        label: lesson.title,
        a11y: `${topic.title}, ${lesson.title}: ${lesson.phrases.join(', ')}`,
        done,
        current: lesson.id === next?.id,
        title: `${topic.title} · ${lesson.title}`,
        onStart: () => router.push({ pathname: '/talk/[id]', params: { id: lesson.id } }),
        details: (
          <>
            <Row style={styles.wrap}>
              <Tag label="3 cụm" />
              {done ? <Tag label="Đã học" tone="success" /> : null}
            </Row>
            <View style={styles.list}>
              {phrases.map((p) => (
                <T key={p.phrase}>
                  <T kind="bodyBold">{p.phrase}</T>
                  {`: ${p.meaning}`}
                </T>
              ))}
            </View>
            <T kind="small" color="textSecondary">
              Cuối bài: {lesson.scene.vi.charAt(0).toLowerCase()}
              {lesson.scene.vi.slice(1)}
            </T>
          </>
        ),
      };
    }),
  }));

  return (
    <Journey
      stages={stages}
      direction="up"
      terrain="river"
      goal={{ icon: 'waves', title: 'Biển lớn', caption: 'Nói chuyện tự nhiên bằng cả cụm từ.' }}
      header={
        <JourneyHeader
          streakDays={streak(activeDays, today)}
          xp={xp}
          goal={{ icon: 'chat-processing-outline', value: String(learned), label: 'cụm giao tiếp' }}
          message={greeting(Object.keys(talkDone).length)}
          week={{ done: daysThisWeek(activeDays, today), goal: weeklyGoal }}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flexWrap: 'wrap' },
  list: { gap: Spacing.one },
});
