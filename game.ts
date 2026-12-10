export type PlotState = { crop: string | null; plantedAt: number | null; readyAt: number | null };
export type SaveState = { selectedProvince: string; unlocked: string[]; plots: PlotState[]; coins: number; xp: number; inventory: Record<string, number> };
export const EMPTY_PLOT: PlotState = { crop: null, plantedAt: null, readyAt: null };
export const CROPS: Record<string, { growMs: number; reward: number; xp: number; seedCost: number }> = {
  'گندم': {growMs: 25_000, reward: 8, xp: 4, seedCost: 3},
  'برنج': {growMs: 35_000, reward: 12, xp: 6, seedCost: 5},
  'چای': {growMs: 45_000, reward: 15, xp: 7, seedCost: 6},
  'سیب': {growMs: 55_000, reward: 18, xp: 9, seedCost: 8},
  'خرما': {growMs: 65_000, reward: 22, xp: 11, seedCost: 10},
  'زعفران': {growMs: 80_000, reward: 30, xp: 15, seedCost: 14},
  'پسته': {growMs: 70_000, reward: 26, xp: 13, seedCost: 12},
  'انگور': {growMs: 50_000, reward: 17, xp: 8, seedCost: 7},
  'مرکبات': {growMs: 50_000, reward: 17, xp: 8, seedCost: 7},
  'توت‌فرنگی': {growMs: 40_000, reward: 14, xp: 7, seedCost: 6}
};
export const initialState = (provinceId = 'gilan'): SaveState => ({
  selectedProvince: provinceId, unlocked: [provinceId],
  plots: Array.from({length: 9}, () => ({...EMPTY_PLOT})),
  coins: 100, xp: 0, inventory: {}
});
