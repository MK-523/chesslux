import React from "react";
import { TextInput, View, Text } from "react-native";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";

export default function TextInputBox({
  title,
  value,
  onChange,
  placeholder,
  multiline = false,
  height,
}: {
  title: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
  height?: number;
}) {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  return (
    <View style={{ gap: 8 }}>
      <Text style={{ color: t.subtext, fontWeight: "800", fontSize: 12 }}>{title}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.subtext}
        multiline={multiline}
        style={{
          backgroundColor: t.card2,
          borderWidth: 1,
          borderColor: t.border,
          borderRadius: 14,
          padding: 12,
          color: t.text,
          height,
          textAlignVertical: multiline ? "top" : "center",
        }}
      />
    </View>
  );
}
