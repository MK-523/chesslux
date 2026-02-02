import React from "react";
import { View, Text, Pressable } from "react-native";
import Card from "../../components/UI/Card";
import SwitchRow from "../../components/UI/SwitchRow";
import Pill from "../../components/UI/Pill";
import { useSettingsStore } from "../../store/settingsStore";
import { boardThemes, themes, ThemeName } from "../../theme/theme";

export default function SettingsScreen() {
  const themeName = useSettingsStore((s) => s.themeName);
  const boardThemeKey = useSettingsStore((s) => s.boardThemeKey);
  const showCoords = useSettingsStore((s) => s.showCoords);
  const haptics = useSettingsStore((s) => s.haptics);
  const sounds = useSettingsStore((s) => s.sounds);

  const setThemeName = useSettingsStore((s) => s.setThemeName);
  const setBoardThemeKey = useSettingsStore((s) => s.setBoardThemeKey);
  const setShowCoords = useSettingsStore((s) => s.setShowCoords);
  const setHaptics = useSettingsStore((s) => s.setHaptics);
  const setSounds = useSettingsStore((s) => s.setSounds);

  const t = themes[themeName];

  const themeOptions: ThemeName[] = ["dark", "light"];
  const boardKeys = Object.keys(boardThemes);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, gap: 12 }}>
      <Text style={{ color: t.text, fontSize: 22, fontWeight: "900" }}>Settings</Text>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 10 }}>Theme</Text>
        <View style={{ flexDirection: "row", gap: 10, flexWrap: "wrap" }}>
          {themeOptions.map((opt) => (
            <Pressable
              key={opt}
              onPress={() => setThemeName(opt)}
              style={{
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderRadius: 14,
                backgroundColor: themeName === opt ? t.card2 : t.card,
                borderWidth: 1,
                borderColor: t.border,
              }}
            >
              <Text style={{ color: t.text, fontWeight: "900" }}>{opt}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 10 }}>Board</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          {boardKeys.map((k) => (
            <Pressable key={k} onPress={() => setBoardThemeKey(k)}>
              <Pill label={k === boardThemeKey ? `${k} ✓` : k} />
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 12 }}>
          <SwitchRow title="Show coordinates" value={showCoords} onChange={setShowCoords} />
        </View>
      </Card>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 10 }}>Feedback</Text>
        <SwitchRow title="Haptics" value={haptics} onChange={setHaptics} />
        <SwitchRow title="Sounds" value={sounds} onChange={setSounds} />
      </Card>
    </View>
  );
}
