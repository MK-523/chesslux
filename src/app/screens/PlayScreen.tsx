import React, { useEffect } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import Chessboard from "../../components/Chessboard/Chessboard";
import Card from "../../components/UI/Card";
import Pill from "../../components/UI/Pill";
import { useChessStore } from "../../store/chessStore";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";
import { useStatsStore } from "../../store/statsStore";

export default function PlayScreen() {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  const reset = useChessStore((s) => s.reset);
  const undo = useChessStore((s) => s.undo);
  const history = useChessStore((s) => s.historySAN);
  const fen = useChessStore((s) => s.fen);
  const mode = useChessStore((s) => s.mode);
  const setMode = useChessStore((s) => s.setMode);

  const hydrateStats = useStatsStore((s) => s.hydrate);
  const incGames = useStatsStore((s) => s.incGames);

  useEffect(() => {
    hydrateStats();
  }, [hydrateStats]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, gap: 12 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ color: t.text, fontSize: 22, fontWeight: "900" }}>ChessLux</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill label={mode} />
          <Pill label="Tap-to-move" />
          <Pill label="Themes" />
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Chessboard size={360} />
      </View>

      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          onPress={() => undo()}
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 14,
            backgroundColor: t.card,
            borderWidth: 1,
            borderColor: t.border,
            alignItems: "center",
          }}
        >
          <Text style={{ color: t.text, fontWeight: "900" }}>Undo</Text>
        </Pressable>
        <Pressable
          onPress={() => {
            setMode("LOCAL");
            reset();
            incGames();
          }}
          style={{
            flex: 1,
            padding: 12,
            borderRadius: 14,
            backgroundColor: t.card,
            borderWidth: 1,
            borderColor: t.border,
            alignItems: "center",
          }}
        >
          <Text style={{ color: t.text, fontWeight: "900" }}>New Game</Text>
        </Pressable>
      </View>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Moves</Text>
        <ScrollView style={{ maxHeight: 120 }}>
          <Text style={{ color: t.subtext, lineHeight: 20 }}>
            {history.length ? history.join("  ") : "Make a move to start."}
          </Text>
        </ScrollView>
        <Text style={{ color: t.subtext, marginTop: 10, fontSize: 12 }} numberOfLines={1}>
          FEN: {fen}
        </Text>
      </Card>
    </View>
  );
}
