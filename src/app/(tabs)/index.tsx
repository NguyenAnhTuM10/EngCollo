import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Journey, type JourneyStage, type SceneKind } from '@/components/journey';
import { JourneyHeader } from '@/components/journey-header';
import { Row, T, Tag, type IconName } from '@/components/ui';
import { suggestedLesson, UNITS } from '@/data/lessons';
import { aiConnected } from '@/services/feedback';
import { dayKey, daysThisWeek, formatBand, streak } from '@/lib/logic';
import { topicProgress } from '@/lib/sentence';
import { useStore } from '@/lib/store';
import type { Lesson } from '@/lib/types';

/** The IELTS path climbs a mountain: from the village at its foot to the summit above the clouds. */
const CLIMB: Record<string, { scene: SceneKind; place: string; icon: IconName }> = {
  hometown: { scene: 'village', place: 'Làng chân núi', icon: 'home-heart' },
  education: { scene: 'meadow', place: 'Đồi cỏ', icon: 'school' },
  work: { scene: 'forest', place: 'Rừng thông', icon: 'briefcase' },
  health: { scene: 'lake', place: 'Hồ trên núi', icon: 'heart-pulse' },
  technology: { scene: 'cliffs', place: 'Vách đá', icon: 'cellphone' },
  environment: { scene: 'summit', place: 'Đỉnh mây', icon: 'leaf' },
};

function partIcon(part: Lesson['part']): IconName {
  return part === 1 ? 'chat-processing' : part === 2 ? 'card-text' : 'forum';
}

function greeting(done: number) {
  if (done === 0) return 'Chân núi đây rồi! Hôm nay mình đi một bước thôi nhé.';
  if (done < 4) return `Đã qua ${done} bài. Đi tiếp một bước nhỏ nào!`;
  return `${done} bài rồi đấy! Đỉnh núi gần hơn rồi.`;
}

export default function ClimbScreen() {
  const { activeDays, weeklyGoal, xp, completed, targetBand, level, learned } = useStore();
  const today = dayKey();
  const next = suggestedLesson(completed);

  const stages: JourneyStage[] = UNITS.map((unit) => {
    const look = CLIMB[unit.id] ?? CLIMB.hometown;
    const progress = topicProgress(unit.phrases.map((phrase) => phrase.phrase), learned);
    return {
      id: unit.id,
      title: unit.title,
      place: look.place,
      icon: look.icon,
      scene: look.scene,
      stops: unit.lessons.map((lesson) => {
        const label = `Part ${lesson.part}`;
        const done = lesson.id in completed;
        const stretch = lesson.part === 3 && level === 'l4';
        return {
          id: lesson.id,
          icon: partIcon(lesson.part),
          label,
          a11y: `${unit.title}, ${label}: ${lesson.question}`,
          done,
          reopenLabel: 'Mở lại',
          current: lesson.id === next?.lesson.id,
          title: `${unit.title} · ${label}${lesson.part === 2 ? ' · Cue card' : ''}`,
          onStart: () => router.push({ pathname: '/lesson/[id]', params: { id: lesson.id } }),
          details: (
            <>
              <Row style={styles.wrap}>
                <Tag label={label} tone={lesson.part === 2 ? 'success' : 'primary'} />
                {stretch ? <Tag label="Thử thách" tone="warning" /> : null}
                {done ? <Tag label="Đã học" tone="success" /> : null}
              </Row>
              <T kind="heading">{lesson.question}</T>
              <T color="textSecondary">{lesson.questionVi}</T>
              {progress.done > 0 ? (
                <T kind="bodyBold" color="success">{progress.done}/{progress.total} cụm đã học</T>
              ) : null}
            </>
          ),
        };
      }),
    };
  });

  return (
    <Journey
      stages={stages}
      direction="up"
      terrain="mountain"
      goal={{ icon: 'flag-checkered', title: `Đỉnh band ${formatBand(targetBand)}`, caption: 'Mỗi bài là một bước leo. Không bài nào bị khoá.' }}
      header={
        <JourneyHeader
          streakDays={streak(activeDays, today)}
          xp={xp}
          goal={{ icon: 'target', value: formatBand(targetBand), label: 'band mục tiêu' }}
          message={greeting(Object.keys(completed).length)}
          week={{ done: daysThisWeek(activeDays, today), goal: weeklyGoal }}
          notice={aiConnected ? null : 'Chưa kết nối AI: vẫn học đủ, phần sửa câu là bài mẫu.'}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  wrap: { flexWrap: 'wrap' },
});
