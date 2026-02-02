import React from "react";
import { View } from "react-native";
import { themes } from "../../theme/theme";
import { useSettingsStore } from "../../store/settingsStore";

export default function Card({ children, pad = 14 }: { children: React.ReactNode; pad?: number }) {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];
  return (
    <View
      style={{
        backgroundColor: t.card,
        borderRadius: 18,
        padding: pad,
        borderWidth: 1,
        borderColor: t.border,
      }}
    >
      {children}
    </View>
  );
}
