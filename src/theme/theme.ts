export type ThemeName = "dark" | "light";

export type Theme = {
  bg: string;
  card: string;
  card2: string;
  text: string;
  subtext: string;
  border: string;
  accent: string;
  good: string;
  bad: string;
};

export type BoardTheme = {
  light: string;
  dark: string;
};

export const themes: Record<ThemeName, Theme> = {
  dark: {
    bg: "#0B0F17",
    card: "#111827",
    card2: "#0F172A",
    text: "#E5E7EB",
    subtext: "#9CA3AF",
    border: "rgba(255,255,255,0.08)",
    accent: "#60A5FA",
    good: "#34D399",
    bad: "#F87171",
  },
  light: {
    bg: "#F5F7FB",
    card: "#FFFFFF",
    card2: "#F0F3FA",
    text: "#111827",
    subtext: "#4B5563",
    border: "rgba(17,24,39,0.10)",
    accent: "#2563EB",
    good: "#059669",
    bad: "#DC2626",
  },
};

export const boardThemes: Record<string, BoardTheme> = {
  blue: { light: "#E7EEF7", dark: "#2F5D9B" },
  green: { light: "#EAF4EA", dark: "#2F6B3A" },
  wood: { light: "#F0D9B5", dark: "#B58863" },
  mono: { light: "#E5E7EB", dark: "#374151" },
};
