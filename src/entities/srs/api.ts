import { leafKey } from '@/features/knowledge-tree/model';
import {
  getDictionaryDataset,
  getLearningDictionaryKey,
  type DictionaryOccurrence,
} from '@/entities/dictionary/api';
import type { LanguagePair } from '@/entities/language-pair/api';
import { supabase } from '@/lib/supabase';

export type SrsSkill = 'recognition' | 'recall';
export type SrsRating = 'again' | 'hard' | 'good' | 'easy';

export type SrsProgress = {
  id: string;
  user_id: string;
  word_entry_id: string;
  due_at: string;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  lapses: number;
  next_direction: SrsSkill;
  last_direction: SrsSkill | null;
  last_rating: SrsRating | null;
  last_reviewed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type DailyReviewItem = {
  id: string;
  learningKey: string;
  skill: SrsSkill;
  occurrence: DictionaryOccurrence;
  progress: SrsProgress | null;
  isNew: boolean;
};

export type DailyReviewLanguageOverview = {
  learningKey: string;
  representativePair: LanguagePair;
  pairCount: number;
  wordCount: number;
  leafCount: number;
  dueCount: number;
  newCount: number;
  todayCount: number;
};

export type DailyReviewOverview = {
  totalToday: number;
  languages: DailyReviewLanguageOverview[];
};

export type SrsSchedulePreview = {
  dueAt: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextDirection: SrsSkill;
};

const DAILY_NEW_LIMIT = 8;
const MAX_SESSION_ITEMS = 30;

const srsSelect =
  'id, user_id, word_entry_id, due_at, interval_days, ease_factor, repetitions, lapses, next_direction, last_direction, last_rating, last_reviewed_at, created_at, updated_at';

async function getCurrentUserId(): Promise<string> {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error('User is not authenticated');
  }

  return user.id;
}

function clamp(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

function addMinutes(date: Date, minutes: number) {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function oppositeDirection(direction: SrsSkill): SrsSkill {
  return direction === 'recognition' ? 'recall' : 'recognition';
}

export function calculateSrsSchedule(
  current: SrsProgress | null,
  rating: SrsRating,
  testedDirection: SrsSkill,
  now = new Date(),
): SrsSchedulePreview {
  const previousInterval = Math.max(0, Number(current?.interval_days ?? 0));
  const previousEase = clamp(Number(current?.ease_factor ?? 2.5), 1.3, 3);
  const previousRepetitions = Math.max(0, current?.repetitions ?? 0);
  const previousLapses = Math.max(0, current?.lapses ?? 0);

  if (rating === 'again') {
    return {
      dueAt: addMinutes(now, 10).toISOString(),
      intervalDays: 0,
      easeFactor: clamp(previousEase - 0.2, 1.3, 3),
      repetitions: 0,
      lapses: previousLapses + 1,
      nextDirection: testedDirection,
    };
  }

  if (rating === 'hard') {
    const intervalDays = previousRepetitions === 0
      ? 0.5
      : clamp(Math.max(1, previousInterval * 1.2), 1, 3650);

    return {
      dueAt: addDays(now, intervalDays).toISOString(),
      intervalDays,
      easeFactor: clamp(previousEase - 0.15, 1.3, 3),
      repetitions: previousRepetitions + 1,
      lapses: previousLapses,
      nextDirection: testedDirection,
    };
  }

  if (rating === 'good') {
    const nextRepetitions = previousRepetitions + 1;
    const intervalDays = nextRepetitions === 1
      ? 1
      : nextRepetitions === 2
        ? 3
        : clamp(Math.max(1, previousInterval * previousEase), 1, 3650);

    return {
      dueAt: addDays(now, intervalDays).toISOString(),
      intervalDays,
      easeFactor: previousEase,
      repetitions: nextRepetitions,
      lapses: previousLapses,
      nextDirection: oppositeDirection(testedDirection),
    };
  }

  const nextRepetitions = previousRepetitions + 1;
  const nextEase = clamp(previousEase + 0.15, 1.3, 3);
  const intervalDays = nextRepetitions === 1
    ? 3
    : nextRepetitions === 2
      ? 7
      : clamp(Math.max(2, previousInterval * (nextEase + 0.15) * 1.25), 2, 3650);

  return {
    dueAt: addDays(now, intervalDays).toISOString(),
    intervalDays,
    easeFactor: nextEase,
    repetitions: nextRepetitions,
    lapses: previousLapses,
    nextDirection: oppositeDirection(testedDirection),
  };
}

export async function getSrsProgressForWords(wordEntryIds: string[]): Promise<SrsProgress[]> {
  if (wordEntryIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from('word_review_progress')
    .select(srsSelect)
    .in('word_entry_id', wordEntryIds);

  if (error) {
    throw error;
  }

  return (data ?? []) as SrsProgress[];
}

async function getAllSrsProgress(): Promise<SrsProgress[]> {
  const { data, error } = await supabase
    .from('word_review_progress')
    .select(srsSelect);

  if (error) {
    throw error;
  }

  return (data ?? []) as SrsProgress[];
}

async function getManuallyLearnedWordIds(): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('study_progress')
    .select('word_entry_id')
    .eq('is_learned', true);

  if (error) {
    throw error;
  }

  return new Set((data ?? []).map((row) => row.word_entry_id as string));
}

function buildProgressMap(progressRows: SrsProgress[]) {
  return new Map(progressRows.map((row) => [row.word_entry_id, row]));
}

function sortDueItems(items: DailyReviewItem[]) {
  return [...items].sort((left, right) => {
    const leftDue = left.progress?.due_at ? new Date(left.progress.due_at).getTime() : 0;
    const rightDue = right.progress?.due_at ? new Date(right.progress.due_at).getTime() : 0;
    return leftDue - rightDue;
  });
}

function buildGroupQueue(
  occurrences: DictionaryOccurrence[],
  learningKey: string,
  progressMap: Map<string, SrsProgress>,
  learnedWordIds: Set<string>,
  now: Date,
): DailyReviewItem[] {
  const dueItems: DailyReviewItem[] = [];
  const newItems: DailyReviewItem[] = [];

  for (const occurrence of occurrences) {
    const wordEntryId = occurrence.wordEntry.id;

    if (learnedWordIds.has(wordEntryId)) {
      continue;
    }

    const progress = progressMap.get(wordEntryId) ?? null;

    if (progress) {
      if (new Date(progress.due_at).getTime() <= now.getTime()) {
        dueItems.push({
          id: wordEntryId,
          learningKey,
          skill: progress.next_direction,
          occurrence,
          progress,
          isNew: false,
        });
      }
      continue;
    }

    newItems.push({
      id: wordEntryId,
      learningKey,
      skill: 'recognition',
      occurrence,
      progress: null,
      isNew: true,
    });
  }

  const due = sortDueItems(dueItems);
  const introductions = newItems.slice(0, DAILY_NEW_LIMIT);
  return [...due, ...introductions].slice(0, MAX_SESSION_ITEMS);
}

async function loadReviewSourceData() {
  const [dataset, progressRows, learnedWordIds] = await Promise.all([
    getDictionaryDataset(),
    getAllSrsProgress(),
    getManuallyLearnedWordIds(),
  ]);

  return {
    dataset,
    progressMap: buildProgressMap(progressRows),
    learnedWordIds,
  };
}

export async function getDailyReviewOverview(): Promise<DailyReviewOverview> {
  const { dataset, progressMap, learnedWordIds } = await loadReviewSourceData();
  const now = new Date();
  const groups = new Map<string, DictionaryOccurrence[]>();

  for (const occurrence of dataset.occurrences) {
    const learningKey = getLearningDictionaryKey(occurrence.pair);
    const current = groups.get(learningKey) ?? [];
    current.push(occurrence);
    groups.set(learningKey, current);
  }

  const languages: DailyReviewLanguageOverview[] = [];

  for (const [learningKey, occurrences] of groups) {
    const pairsById = new Map(occurrences.map((item) => [item.pair.id, item.pair]));
    const queue = buildGroupQueue(occurrences, learningKey, progressMap, learnedWordIds, now);
    const dueCount = queue.filter((item) => !item.isNew).length;
    const newCount = queue.filter((item) => item.isNew).length;

    const representativePair = occurrences[0]?.pair;
    if (!representativePair) {
      continue;
    }

    languages.push({
      learningKey,
      representativePair,
      pairCount: pairsById.size,
      wordCount: occurrences.length,
      leafCount: new Set(occurrences.map(item => leafKey(item.wordEntry))).size,
      dueCount,
      newCount,
      todayCount: queue.length,
    });
  }

  languages.sort((left, right) => {
    if (right.todayCount !== left.todayCount) {
      return right.todayCount - left.todayCount;
    }

    return right.wordCount - left.wordCount;
  });

  return {
    totalToday: languages.reduce((total, item) => total + item.todayCount, 0),
    languages,
  };
}

export async function getDailyReviewQueue(learningKey: string): Promise<DailyReviewItem[]> {
  const { dataset, progressMap, learnedWordIds } = await loadReviewSourceData();
  const occurrences = dataset.occurrences.filter(
    (occurrence) => getLearningDictionaryKey(occurrence.pair) === learningKey,
  );

  return buildGroupQueue(occurrences, learningKey, progressMap, learnedWordIds, new Date());
}

export async function recordSrsReview(
  wordEntryId: string,
  skill: SrsSkill,
  rating: SrsRating,
): Promise<SrsProgress> {
  const userId = await getCurrentUserId();

  const { data: existing, error: readError } = await supabase
    .from('word_review_progress')
    .select(srsSelect)
    .eq('user_id', userId)
    .eq('word_entry_id', wordEntryId)
    .maybeSingle();

  if (readError) {
    throw readError;
  }

  const current = (existing as SrsProgress | null) ?? null;
  const now = new Date();
  const schedule = calculateSrsSchedule(current, rating, skill, now);
  const payload = {
    user_id: userId,
    word_entry_id: wordEntryId,
    due_at: schedule.dueAt,
    interval_days: schedule.intervalDays,
    ease_factor: schedule.easeFactor,
    repetitions: schedule.repetitions,
    lapses: schedule.lapses,
    next_direction: schedule.nextDirection,
    last_direction: skill,
    last_rating: rating,
    last_reviewed_at: now.toISOString(),
    updated_at: now.toISOString(),
  };

  if (current) {
    const { data, error } = await supabase
      .from('word_review_progress')
      .update(payload)
      .eq('id', current.id)
      .select(srsSelect)
      .single();

    if (error) {
      throw error;
    }

    return data as SrsProgress;
  }

  const { data, error } = await supabase
    .from('word_review_progress')
    .insert(payload)
    .select(srsSelect)
    .single();

  if (error) {
    throw error;
  }

  return data as SrsProgress;
}
