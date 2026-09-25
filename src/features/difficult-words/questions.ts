import type { WordEntry } from '@/entities/word-entry/api';
export type TestMode =
  'source-to-target' | 'target-to-source' | 'meaning-to-source' | 'meaning-to-target';

export type TestQuestion = {
  wordEntry: WordEntry;
  question: string;
  correctAnswer: string;
  options: string[];
};

function shuffle<T>(items: T[]): T[] {
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    const temporary = result[index];
    result[index] = result[randomIndex];
    result[randomIndex] = temporary;
  }

  return result;
}

function getQuestionText(wordEntry: WordEntry, mode: TestMode): string | null {
  switch (mode) {
    case 'source-to-target':
      return wordEntry.source_text;
    case 'target-to-source':
      return wordEntry.target_text;
    case 'meaning-to-source':
    case 'meaning-to-target':
      return wordEntry.meaning;
    default:
      return null;
  }
}

function getAnswerText(wordEntry: WordEntry, mode: TestMode): string {
  switch (mode) {
    case 'source-to-target':
    case 'meaning-to-target':
      return wordEntry.target_text;
    case 'target-to-source':
    case 'meaning-to-source':
      return wordEntry.source_text;
  }
}

export function buildQuestions(
  wordEntries: WordEntry[],
  mode: TestMode,
  pool?: WordEntry[],
  written = false,
): TestQuestion[] {
  const eligibleEntries = wordEntries.filter((wordEntry) => {
    if (mode === 'meaning-to-source' || mode === 'meaning-to-target') {
      return Boolean(wordEntry.meaning?.trim());
    }

    return true;
  });

  const uniqueAnswers = Array.from(
    new Set((pool ?? eligibleEntries).map((wordEntry) => getAnswerText(wordEntry, mode))),
  );

  if (!written && uniqueAnswers.length < 4) {
    return [];
  }

  const questions = eligibleEntries
    .map((wordEntry): TestQuestion | null => {
      const question = getQuestionText(wordEntry, mode);

      if (!question) {
        return null;
      }

      const correctAnswer = getAnswerText(wordEntry, mode);
      if (written) return { wordEntry, question, correctAnswer, options: [] };
      const wrongAnswers = shuffle(
        uniqueAnswers.filter((answer) => answer !== correctAnswer),
      ).slice(0, 3);

      if (wrongAnswers.length < 3) {
        return null;
      }

      return {
        wordEntry,
        question,
        correctAnswer,
        options: shuffle([correctAnswer, ...wrongAnswers]),
      };
    })
    .filter((question): question is TestQuestion => question !== null);

  return shuffle(questions);
}

/** Server sessions accept at most 1000 words; randomize across every topic. */
export function sampleTestWords<T>(words: T[], limit = 1000): T[] {
  return words.length > limit ? shuffle(words).slice(0, limit) : words;
}
