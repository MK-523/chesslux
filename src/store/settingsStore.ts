import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { ThemeName } from "../theme/theme";

type SettingsState = {
  hydrated: boolean;
  themeName: ThemeName;
  boardThemeKey: string;
  showCoords: boolean;
  haptics: boolean;
  sounds: boolean;
  setThemeName: (t: ThemeName) => void;
  setBoardThemeKey: (k: string) => void;
  setShowCoords: (v: boolean) => void;
  setHaptics: (v: boolean) => void;
  setSounds: (v: boolean) => void;
  hydrate: () => void;
};

const KEY = "chesslux_settings_v1";

export const useSettingsStore = create<SettingsState>((set, get) => ({
  hydrated: false,
  themeName: "dark",
  boardThemeKey: "blue",
  showCoords: true,
  haptics: true,
  sounds: true,
  setThemeName: (themeName) => {
    set({ themeName });
    persist(get());
  },
  setBoardThemeKey: (boardThemeKey) => {
    set({ boardThemeKey });
    persist(get());
  },
  setShowCoords: (showCoords) => {
    set({ showCoords });
    persist(get());
  },
  setHaptics: (haptics) => {
    set({ haptics });
    persist(get());
  },
  setSounds: (sounds) => {
    set({ sounds });
    persist(get());
  },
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
          themeName: parsed.themeName ?? "dark",
          boardThemeKey: parsed.boardThemeKey ?? "blue",
          showCoords: parsed.showCoords ?? true,
          haptics: parsed.haptics ?? true,
          sounds: parsed.sounds ?? true,
        });
      } catch {
        set({ hydrated: true });
      }
    })();
  },
}));

function persist(s: SettingsState) {
  AsyncStorage.setItem(
    KEY,
    JSON.stringify({
      themeName: s.themeName,
      boardThemeKey: s.boardThemeKey,
      showCoords: s.showCoords,
      haptics: s.haptics,
      sounds: s.sounds,
    })
  );
}
