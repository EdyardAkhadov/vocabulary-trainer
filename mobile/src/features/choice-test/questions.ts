export type TestDirection = 'source-to-target' | 'target-to-source' | 'meaning-to-source' | 'meaning-to-target';

export function answersInTarget(direction: TestDirection) {
  return direction === 'source-to-target' || direction === 'meaning-to-target';
}

function promptFor(word: TestWord, direction: TestDirection) {
  if (direction === 'source-to-target') return word.source_text.trim();
  if (direction === 'target-to-source') return word.target_text.trim();
  return word.meaning?.trim() ?? '';
}

export type TestWord = {
  id: string;
  source_text: string;
  target_text: string;
  meaning?: string | null;
  pronunciation_locale?: string | null;
};

export type ChoiceQuestion = {
  wordId: string;
  prompt: string;
  correctAnswer: string;
  options: string[];
  pronunciationLocale?: string | null;
  clarification?: string;
};

export function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const other = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  return shuffled;
}

export function visibleKey(text: string) {
  return text.normalize('NFC').trim().replace(/\s+/g, ' ').toLowerCase();
}

// Preview while the reward service grades the submitted answer.
export function previewAnswer(choice: string, expected: string, format: 'choice' | 'written') {
  return format === 'written' ? visibleKey(choice) === visibleKey(expected) : choice === expected;
}

export function buildWrittenQuestions(words: readonly TestWord[], direction: TestDirection): ChoiceQuestion[] {
  const answerField = answersInTarget(direction) ? 'target_text' : 'source_text';
  return shuffle(words.filter(word => promptFor(word, direction) && word[answerField].trim()))
    .slice(0, 1000).map(word => ({
      wordId: word.id, prompt: promptFor(word, direction),
      correctAnswer: word[answerField], options: [],
    }));
}

export function buildChoiceQuestions(
  words: readonly TestWord[],
  allWords: readonly TestWord[],
  direction: TestDirection,
  choicePool: readonly TestWord[] = words,
): ChoiceQuestion[] {
  const answerField = answersInTarget(direction) ? 'target_text' : 'source_text';
  const choices = new Map<string, string>();
  const answersByPrompt = new Map<string, Set<string>>();

  for (const word of allWords) {
    const prompt = visibleKey(promptFor(word, direction));
    const answer = visibleKey(word[answerField]);
    const equivalents = answersByPrompt.get(prompt) ?? new Set<string>();
    equivalents.add(answer);
    answersByPrompt.set(prompt, equivalents);
  }

  for (const word of choicePool) {
    const answer = word[answerField];
    const key = visibleKey(answer);
    if (key) choices.set(key, answer);
  }
  if (choices.size < 4) return [];

  const pool = shuffle([...choices]);
  const questions: ChoiceQuestion[] = [];
  for (const word of shuffle(words)) {
    const prompt = promptFor(word, direction);
    const correctAnswer = word[answerField];
    const acceptable = answersByPrompt.get(visibleKey(prompt));
    if (!prompt || !correctAnswer.trim() || !acceptable) continue;

    const distractors: string[] = [];
    const offset = Math.floor(Math.random() * pool.length);
    for (let step = 0; step < pool.length && distractors.length < 3; step += 1) {
      const [key, answer] = pool[(offset + step) % pool.length];
      if (!acceptable.has(key)) distractors.push(answer);
    }
    if (distractors.length < 3) continue;

    questions.push({
      wordId: word.id,
      prompt,
      correctAnswer,
      options: shuffle([correctAnswer, ...distractors]),
      pronunciationLocale: word.pronunciation_locale,
    });
    // The shared Supabase test API accepts at most 1000 questions.
    if (questions.length === 1000) break;
  }
  return questions;
}
