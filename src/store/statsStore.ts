import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

type Stats = {
  gamesPlayed: number;
  movesMade: number;
  puzzleSolved: number;
  puzzleAttempts: number;
  bestPuzzleStreak: number;
};
type StatsState = Stats & {
  hydrated: boolean;
  hydrate: () => void;
  incGames: () => void;
  incMoves: (n?: number) => void;
  incPuzzleAttempt: () => void;
  incPuzzleSolved: () => void;
  setBestPuzzleStreak: (v: number) => void;
};

const KEY = "chesslux_stats_v1";
const initial: Stats = {
  gamesPlayed: 0, movesMade: 0, puzzleSolved: 0,
  puzzleAttempts: 0, bestPuzzleStreak: 0,
};
function nonNegativeInteger(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.floor(value) : 0;
}

export const useStatsStore = create<StatsState>((set, get) => ({
  hydrated: false,
  ...initial,
  hydrate: () => {
    if (get().hydrated) return;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!raw) { set({ hydrated: true }); return; }
        const parsed: Partial<Stats> = JSON.parse(raw);
        set({
          hydrated: true,
          gamesPlayed: nonNegativeInteger(parsed.gamesPlayed),
          movesMade: nonNegativeInteger(parsed.movesMade),
          puzzleSolved: nonNegativeInteger(parsed.puzzleSolved),
          puzzleAttempts: nonNegativeInteger(parsed.puzzleAttempts),
          bestPuzzleStreak: nonNegativeInteger(parsed.bestPuzzleStreak),
        });
      } catch { set({ hydrated: true }); }
    })();
  },
  incGames: () => { set((s) => ({ gamesPlayed: s.gamesPlayed + 1 })); persist(get()); },
  incMoves: (n = 1) => { set((s) => ({ movesMade: s.movesMade + n })); persist(get()); },
  incPuzzleAttempt: () => { set((s) => ({ puzzleAttempts: s.puzzleAttempts + 1 })); persist(get()); },
  incPuzzleSolved: () => { set((s) => ({ puzzleSolved: s.puzzleSolved + 1 })); persist(get()); },
  setBestPuzzleStreak: (v) => { set({ bestPuzzleStreak: v }); persist(get()); },
}));

function persist(s: StatsState) {
  void AsyncStorage.setItem(KEY, JSON.stringify({
    gamesPlayed: s.gamesPlayed,
    movesMade: s.movesMade,
    puzzleSolved: s.puzzleSolved,
    puzzleAttempts: s.puzzleAttempts,
    bestPuzzleStreak: s.bestPuzzleStreak,
  })).catch(() => undefined);
}
