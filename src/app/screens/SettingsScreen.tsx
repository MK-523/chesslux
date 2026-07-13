import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Card from "../../components/UI/Card";
import Pill from "../../components/UI/Pill";
import SwitchRow from "../../components/UI/SwitchRow";
import { useSettingsStore } from "../../store/settingsStore";
import { boardThemes, ThemeName, themes } from "../../theme/theme";

export default function SettingsScreen() {
  const themeName = useSettingsStore((state) => state.themeName);
  const boardThemeKey = useSettingsStore((state) => state.boardThemeKey);
  const showCoords = useSettingsStore((state) => state.showCoords);
  const haptics = useSettingsStore((state) => state.haptics);
  const sounds = useSettingsStore((state) => state.sounds);
  const setThemeName = useSettingsStore((state) => state.setThemeName);
  const setBoardThemeKey = useSettingsStore((state) => state.setBoardThemeKey);
  const setShowCoords = useSettingsStore((state) => state.setShowCoords);
  const setHaptics = useSettingsStore((state) => state.setHaptics);
  const setSounds = useSettingsStore((state) => state.setSounds);
  const theme = themes[themeName];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Settings</Text>
        <Text style={{ color: theme.subtext, marginTop: 4 }}>
          Appearance and feedback preferences are saved on this device.
        </Text>
      </View>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 10 }}>App theme</Text>
        <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
          {(["dark", "light"] as ThemeName[]).map((option) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: themeName === option }}
              key={option} onPress={() => setThemeName(option)}
              style={{
                paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14,
                backgroundColor: themeName === option ? theme.accent : theme.card2,
                borderWidth: 1, borderColor: themeName === option ? theme.accent : theme.border,
              }}>
              <Text style={{ color: themeName === option ? "#FFFFFF" : theme.text, fontWeight: "900" }}>
                {option[0].toUpperCase() + option.slice(1)}
              </Text>
            </Pressable>
          ))}
        </View>
      </Card>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 10 }}>Board</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {Object.keys(boardThemes).map((key) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: key === boardThemeKey }}
              key={key} onPress={() => setBoardThemeKey(key)}>
              <Pill label={key === boardThemeKey ? `${key} ✓` : key} />
            </Pressable>
          ))}
        </View>
        <View style={{ marginTop: 12 }}>
          <SwitchRow title="Show coordinates" value={showCoords} onChange={setShowCoords} />
        </View>
      </Card>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900" }}>Move feedback</Text>
        <Text style={{ color: theme.subtext, marginTop: 5, marginBottom: 4, lineHeight: 19 }}>
          Haptics run on supported devices. Sounds confirm moves, solved puzzles, and errors.
        </Text>
        <SwitchRow title="Haptics" value={haptics} onChange={setHaptics} />
        <SwitchRow title="Sounds" value={sounds} onChange={setSounds} />
      </Card>
    </ScrollView>
  );
}
