import React from "react";
import { View, Text } from "react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";

export default function Pill({ label }: { label: string }) {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];
  return (
    <View
      style={{
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 999,
        backgroundColor: t.card2,
        borderWidth: 1,
        borderColor: t.border,
      }}
    >
      <Text style={{ color: t.subtext, fontSize: 12, fontWeight: "700" }}>{label}</Text>
    </View>
  );
}
