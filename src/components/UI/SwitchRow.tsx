import React from "react";
import { View, Text, Switch } from "react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";

export default function SwitchRow({
  title,
  value,
  onChange,
}: {
  title: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingVertical: 10 }}>
      <Text style={{ color: t.text, fontWeight: "700" }}>{title}</Text>
      <Switch value={value} onValueChange={onChange} />
    </View>
  );
}
