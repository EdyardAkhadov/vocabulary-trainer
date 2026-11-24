import {
  planFormats,
  selectMistakes,
  selectSession,
  type AnswerFormat,
} from '../../../../src/shared/study/quick-session';
import { listeningWords } from '../../../../src/shared/speech/listening-words';
import type { loadTestWords } from '../choice-test/api';
import { buildChoiceQuestions, buildWrittenQuestions, visibleKey, type ChoiceQuestion } from '../choice-test/questions';

export type QuickPracticeOptions = { size: number; format: AnswerFormat; listening: boolean };

export function planQuickPractice(
  collection: Awaited<ReturnType<typeof loadTestWords>>,
  options: QuickPracticeOptions,
  mistakes?: readonly { id: string; correct: boolean }[],
) {
  const { words, priorities, difficult } = collection;
  const direction = 'source-to-target';
  const usable = words.filter((word) => word.source_text.trim() && word.target_text.trim());
  const selected = mistakes
    ? selectMistakes(usable, mistakes)
    : selectSession(usable, priorities, difficult, options.size);
  const uniqueAnswers = new Set<string>();
  const answersByPrompt = new Map<string, Set<string>>();
  for (const word of usable) {
    const prompt = visibleKey(word.source_text);
    const answer = visibleKey(word.target_text);
    const answers = answersByPrompt.get(prompt) ?? new Set<string>();
    answers.add(answer);
    answersByPrompt.set(prompt, answers);
    uniqueAnswers.add(answer);
  }
  const requested = planFormats(
    selected.map((word) => word.id),
    mistakes ? 'written' : options.format,
    uniqueAnswers.size,
  );
  const plannedWritten = new Set(requested.written);
  const choices = buildChoiceQuestions(
    selected.filter((word) => !plannedWritten.has(word.id)),
    usable,
    direction,
    usable,
  );
  const byId = new Map(choices.map((question) => [question.wordId, question]));
  for (const question of buildWrittenQuestions(
    selected.filter((word) => !byId.has(word.id)),
    direction,
  )) {
    byId.set(question.wordId, question);
  }
  const questions = selected.flatMap<ChoiceQuestion>((word) => {
    const question = byId.get(word.id);
    if (!question) return [];
    const clarification =
      answersByPrompt.get(visibleKey(word.source_text))!.size > 1
        ? word.meaning?.trim()
        : undefined;
    return [{ ...question, clarification }];
  });
  const writtenIds = questions
    .filter((question) => !question.options.length)
    .map((question) => question.wordId);
  const listened = options.listening && !mistakes && options.format !== 'written';
  const listeningIds = new Set(
    listened
      ? listeningWords(selected, words)
          .filter((word) => !!byId.get(word.id)?.options.length)
          .map((word) => word.id)
      : [],
  );
  const format: AnswerFormat =
    writtenIds.length === questions.length ? 'written' : writtenIds.length ? 'mixed' : 'choice';
  return {
    questions,
    writtenIds,
    listeningIds,
    format,
    audioSkipped: listened && !listeningIds.size,
    difficultIds: selected.filter((word) => difficult.has(word.id)).map((word) => word.id),
  };
}
