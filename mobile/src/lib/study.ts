import { supabase } from './supabase';

export type StudyDirection = 'recognition' | 'recall';

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

type ExistingReview = {
  id: string;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  lapses: number;
};

type ExistingProgress = {
  id: string;
  times_seen: number;
  times_correct: number;
  times_wrong: number;
  last_answered_at: string | null;
};

type StoredReview = ExistingReview & { last_reviewed_at: string | null };

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/** Boolean answers from tests use the same schedule as explicit card ratings. */
export function nextReview(
  current: ExistingReview | null,
  remembered: boolean | ReviewRating,
  direction: StudyDirection,
  now: Date,
) {
  const ease = clamp(Number(current?.ease_factor ?? 2.5), 1.3, 3);
  const repetitions = Math.max(0, Number(current?.repetitions ?? 0));
  const lapses = Math.max(0, Number(current?.lapses ?? 0));
  const rating = typeof remembered === 'boolean' ? (remembered ? 'good' : 'again') : remembered;
  if (rating === 'again') {
    return {
      due_at: new Date(now.getTime() + 10 * 60_000).toISOString(),
      interval_days: 0,
      ease_factor: clamp(ease - 0.2, 1.3, 3),
      repetitions: 0,
      lapses: lapses + 1,
      next_direction: direction,
    };
  }
  if (rating === 'hard' || rating === 'easy') {
    const hard = rating === 'hard';
    const nextEase = clamp(ease + (hard ? -0.15 : 0.15), 1.3, 3);
    const previous = Number(current?.interval_days ?? 0);
    const days = hard
      ? repetitions === 0 ? 0.5 : clamp(previous * 1.2, 1, 3650)
      : repetitions === 0 ? 3 : repetitions === 1 ? 7 : clamp(previous * (nextEase + 0.15) * 1.25, 2, 3650);
    return {
      due_at: new Date(now.getTime() + days * 86400000).toISOString(),
      interval_days: days, ease_factor: nextEase, repetitions: repetitions + 1, lapses,
      next_direction: hard ? direction : direction === 'recognition' ? 'recall' : 'recognition',
    };
  }
  const nextRepetitions = repetitions + 1;
  const intervalDays =
    nextRepetitions === 1
      ? 1
      : nextRepetitions === 2
        ? 3
        : clamp(Math.max(1, Number(current?.interval_days ?? 0) * ease), 1, 3650);
  return {
    due_at: new Date(now.getTime() + intervalDays * 24 * 60 * 60_000).toISOString(),
    interval_days: intervalDays,
    ease_factor: ease,
    repetitions: nextRepetitions,
    lapses,
    next_direction: direction === 'recognition' ? 'recall' : 'recognition',
  };
}

async function readReview(userId: string, wordId: string): Promise<StoredReview | null> {
  const { data, error } = await supabase
    .from('word_review_progress')
    .select('id,interval_days,ease_factor,repetitions,lapses,last_reviewed_at')
    .eq('user_id', userId)
    .eq('word_entry_id', wordId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function readProgress(userId: string, wordId: string): Promise<ExistingProgress | null> {
  const { data, error } = await supabase
    .from('study_progress')
    .select('id,times_seen,times_correct,times_wrong,last_answered_at')
    .eq('user_id', userId)
    .eq('word_entry_id', wordId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function writeReview(
  userId: string,
  wordId: string,
  direction: StudyDirection,
  remembered: boolean | ReviewRating,
  review: ExistingReview | null,
  now: Date,
) {
  const schedule = nextReview(review, remembered, direction, now);
  const reviewPayload = {
    user_id: userId,
    word_entry_id: wordId,
    ...schedule,
    last_direction: direction,
    last_rating: typeof remembered === 'boolean' ? (remembered ? 'good' : 'again') : remembered,
    last_reviewed_at: now.toISOString(),
    updated_at: now.toISOString(),
  };
  const reviewWrite = review
    ? supabase.from('word_review_progress').update(reviewPayload).eq('id', review.id)
    : supabase.from('word_review_progress').insert(reviewPayload);
  const { error: reviewError } = await reviewWrite;
  if (reviewError) throw reviewError;
}

async function writeProgress(
  userId: string,
  wordId: string,
  correct: boolean,
  progress: ExistingProgress | null,
  now: Date,
) {
  const studyPayload = {
    user_id: userId,
    word_entry_id: wordId,
    times_seen: (progress?.times_seen ?? 0) + 1,
    times_correct: (progress?.times_correct ?? 0) + (correct ? 1 : 0),
    times_wrong: (progress?.times_wrong ?? 0) + (correct ? 0 : 1),
    ...(progress ? {} : { is_learned: false, learned_at: null }),
    last_answered_at: now.toISOString(),
    updated_at: now.toISOString(),
  };
  const studyWrite = progress
    ? supabase.from('study_progress').update(studyPayload).eq('id', progress.id)
    : supabase.from('study_progress').insert(studyPayload);
  const { error: studyError } = await studyWrite;
  if (studyError) throw studyError;
}

export async function saveStudyReview(
  userId: string,
  wordId: string,
  direction: StudyDirection,
  correct: boolean | ReviewRating,
  answeredAt: Date,
) {
  const review = await readReview(userId, wordId);
  // A retry can reach this point after the database wrote the row but the response was lost.
  if (review?.last_reviewed_at && Date.parse(review.last_reviewed_at) >= answeredAt.getTime())
    return;
  await writeReview(userId, wordId, direction, correct, review, answeredAt);
}

export async function saveStudyResult(
  userId: string,
  wordId: string,
  correct: boolean,
  answeredAt: Date,
) {
  const progress = await readProgress(userId, wordId);
  if (progress?.last_answered_at && Date.parse(progress.last_answered_at) === answeredAt.getTime())
    return;
  await writeProgress(userId, wordId, correct, progress, answeredAt);
}

export async function saveCardReview(
  userId: string,
  wordId: string,
  direction: StudyDirection,
  remembered: boolean,
) {
  const now = new Date();
  const [review, progress] = await Promise.all([
    readReview(userId, wordId),
    readProgress(userId, wordId),
  ]);
  await writeReview(userId, wordId, direction, remembered, review, now);
  await writeProgress(userId, wordId, remembered, progress, now);
}
/** Manual changes affect the learned flag, not answer counts or the review schedule. */
export async function setWordLearned(userId: string, wordId: string, learned: boolean) {
  const now = new Date().toISOString();
  const flags = { is_learned: learned, learned_at: learned ? now : null, updated_at: now };
  const update = () => supabase.from('study_progress').update(flags)
    .eq('user_id', userId).eq('word_entry_id', wordId).select('id').maybeSingle();
  const existing = await update();
  if (existing.error) throw existing.error;
  if (existing.data) return;

  const { error } = await supabase.from('study_progress').insert({
    user_id: userId, word_entry_id: wordId, times_seen: 0, times_correct: 0,
    times_wrong: 0, last_answered_at: null, ...flags,
  });
  if (!error) return;
  if (error.code !== '23505') throw error;
  // A concurrent review may have created the row since the first update.
  const retry = await update();
  if (retry.error || !retry.data) throw retry.error ?? error;
}

