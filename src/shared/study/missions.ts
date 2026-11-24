export type Mission = {
  id: 'words' | 'test';
  count: number;
  target: number;
  points: number;
  claimed: boolean;
};
export type Missions = {
  day: string;
  streak: number;
  activeToday: boolean;
  resetsAt: string;
  quests: Mission[];
};
