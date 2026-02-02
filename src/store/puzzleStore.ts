import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";

type PuzzleState = {
  hydrated: boolean;
  puzzleIndex: number;
  streak: number;
  hydrate: () => void;
  nextPuzzle: () => void;
  win: () => void;
  lose: () => void;
};

const KEY = "chesslux_puzzle_v1";

export const usePuzzleStore = create<PuzzleState>((set, get) => ({
  hydrated: false,
  puzzleIndex: 0,
  streak: 0,
  hydrate: () => {
    if (get().hydrated) return;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (!raw) {
          set({ hydrated: true });
          return;
        }
        const parsed = JSON.parse(raw);
        set({
          hydrated: true,
          puzzleIndex: parsed.puzzleIndex ?? 0,
          streak: parsed.streak ?? 0,
        });
      } catch {
        set({ hydrated: true });
      }
    })();
  },
  nextPuzzle: () => {
    set((s) => ({ puzzleIndex: s.puzzleIndex + 1 }));
    persist(get());
  },
  win: () => {
    set((s) => ({ streak: s.streak + 1 }));
    persist(get());
  },
  lose: () => {
    set({ streak: 0 });
    persist(get());
  },
}));

function persist(s: PuzzleState) {
  AsyncStorage.setItem(
    KEY,
    JSON.stringify({
      puzzleIndex: s.puzzleIndex,
      streak: s.streak,
    })
  );
}
