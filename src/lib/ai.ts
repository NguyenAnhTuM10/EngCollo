import { findLesson } from '@/data/lessons';

import { offlineTurn } from './offline';
import type { AnswerFeedback, Collocation, TurnRequest, TurnResponse } from './types';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');

/** Whether an AI backend is configured. Without one, lessons still run on the built-in phrase bank. */
export const aiConnected = Boolean(API_URL);

/** The backend sends "" for a phrase that does not come from the learner's words. */
function cleanCollocation(c: Collocation): Collocation {
  return c.fromYou?.trim() ? c : { phrase: c.phrase, meaning: c.meaning, example: c.example, variations: c.variations };
}

function withSource<K extends TurnRequest['kind']>(kind: K, data: Omit<TurnResponse<K>, 'source'>): TurnResponse<K> {
  const result = { ...data, source: 'ai' } as TurnResponse<K>;
  if (kind === 'answer') {
    const answer = result as AnswerFeedback;
    answer.collocations = answer.collocations.map(cleanCollocation);
  }
  return result;
}

export async function requestTurn<R extends TurnRequest>(req: R): Promise<TurnResponse<R['kind']>> {
  const found = findLesson(req.lessonId);
  if (!found) throw new Error(`Unknown lesson ${req.lessonId}`);
  const local = () => offlineTurn(req, found.lesson, found.unit.phrases) as TurnResponse<R['kind']>;

  if (!API_URL) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return local();
  }

  try {
    const res = await fetch(`${API_URL}/turn`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // The topic bank is a suggestion list: the AI only uses a phrase when it fits what the learner said.
      body: JSON.stringify({ ...req, topicPhrases: found.unit.phrases.map((p) => p.phrase) }),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return withSource(req.kind, await res.json()) as TurnResponse<R['kind']>;
  } catch (error) {
    // Keep the lesson going: fall back to the phrase bank and model answers (shown as such in the UI).
    console.warn('AI unavailable, using built-in samples:', error);
    return local();
  }
}
