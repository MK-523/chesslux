import React from "react";
import { View, Text } from "react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";

export default function Row({ left, right }: { left: string; right: string }) {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];
  return (
    <View style={{ flexDirection: "row", justifyContent: "space-between", paddingVertical: 10 }}>
      <Text style={{ color: t.subtext, fontWeight: "700" }}>{left}</Text>
      <Text style={{ color: t.text, fontWeight: "700" }}>{right}</Text>
    </View>
  );
}
