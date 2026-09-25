export type AnswerFormat = 'mixed' | 'choice' | 'written';
export function planFormats(ids: string[], format: AnswerFormat, uniqueAnswers: number) {
  const actual: AnswerFormat = uniqueAnswers < 4 ? 'written' : format;
  return {
    format: actual,
    written: ids.filter(
      (_, index) => actual === 'written' || (actual === 'mixed' && index % 2 === 1),
    ),
  };
}
