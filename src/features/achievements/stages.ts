import type { Achievement } from './api';
const kinds = ['words', 'tests', 'streak', 'pets'] as const;
export function groupAchievements(items: Achievement[]) {
  return kinds.flatMap((kind) => {
    const stages = items.filter((item) => item.kind === kind).sort((a, b) => a.target - b.target);
    if (!stages.length) return [];
    const next = stages.find((item) => item.count < item.target) ?? stages[stages.length - 1];
    const reward = stages.find((item) => !item.claimed && item.count >= item.target);
    return [
      { kind, stages, next, reward, complete: stages.every((item) => item.count >= item.target) },
    ];
  });
}
