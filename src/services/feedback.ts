// Feedback for a learner's attempt: from the EngCollo API when the learner agreed to AI processing,
// otherwise (or when the API fails) from the built-in phrase bank and model answers.

import { API_PATHS, isFeedbackResponse, type FeedbackResponse } from '@shared/api';

import { findLesson } from '@/data/lessons';
import { offlineTurn } from '@/lib/offline';
import { useStore } from '@/lib/store';
import type { AnswerFeedback, Collocation, TurnRequest, TurnResponse } from '@/lib/types';

import { ApiError, apiAvailable, postJson } from './api/client';

/** Whether an AI backend is configured in this build. */
export const aiConnected = apiAvailable();

/** AI is used only when a backend exists AND the learner explicitly agreed (Apple guideline 5.1.2(i)). */
export function aiAllowed(): boolean {
  return aiConnected && useStore.getState().aiConsent?.status === 'granted';
}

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

  if (!aiAllowed()) {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return local();
  }

  try {
    // The topic bank is a suggestion list: the AI only uses a phrase when it fits what the learner said.
    const data = await postJson<unknown>(API_PATHS.feedback, {
      ...req,
      topicPhrases: found.unit.phrases.map((p) => p.phrase),
    });
    // A server that is newer, older or broken must not crash the lesson.
    if (!isFeedbackResponse(req.kind, data)) throw new ApiError(200, 'bad_response', 'Unexpected feedback shape');
    return withSource<R['kind']>(req.kind, data as FeedbackResponse<R['kind']> & Omit<TurnResponse<R['kind']>, 'source'>);
  } catch (error) {
    // Keep the lesson going: fall back to the phrase bank and model answers (shown as such in the UI).
    console.warn('AI unavailable, using built-in samples:', error);
    return local();
  }
}
