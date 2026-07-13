import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Chessboard from "../../components/Chessboard/Chessboard";
import Card from "../../components/UI/Card";
import Pill from "../../components/UI/Pill";
import { provideFeedback } from "../../services/feedback";
import { useChessStore } from "../../store/chessStore";
import { useSettingsStore } from "../../store/settingsStore";
import { useStatsStore } from "../../store/statsStore";
import { themes } from "../../theme/theme";

export default function PlayScreen() {
  const themeName = useSettingsStore((state) => state.themeName);
  const haptics = useSettingsStore((state) => state.haptics);
  const sounds = useSettingsStore((state) => state.sounds);
  const theme = themes[themeName];
  const reset = useChessStore((state) => state.reset);
  const undo = useChessStore((state) => state.undo);
  const history = useChessStore((state) => state.historySAN);
  const fen = useChessStore((state) => state.fen);
  const chess = useChessStore((state) => state.chess);
  const lastError = useChessStore((state) => state.lastError);
  const setMode = useChessStore((state) => state.setMode);
  const incrementGames = useStatsStore((state) => state.incGames);

  const gameStatus = chess.isCheckmate()
    ? `Checkmate — ${chess.turn() === "w" ? "Black" : "White"} wins.`
    : chess.isDraw()
    ? "Draw. Start a new game to play again."
    : chess.inCheck()
    ? `${chess.turn() === "w" ? "White" : "Black"} is in check.`
    : `${chess.turn() === "w" ? "White" : "Black"} to move.`;
  const gameOver = chess.isGameOver();
  const newGame = () => {
    setMode("LOCAL");
    reset();
    incrementGames();
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
    >
      <View style={{ gap: 8 }}>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>ChessLux</Text>
        <Text style={{ color: theme.subtext }}>
          A focused pass-and-play board for two players on one device.
        </Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill label="Local game" />
          <Pill label="Tap to move" />
          <Pill label={history.length ? `${history.length} ply` : "New position"} />
        </View>
      </View>

      <View style={{ alignItems: "center" }}>
        <Chessboard size={440} interactive={!gameOver} />
      </View>
      <Text
        accessibilityLiveRegion="polite"
        style={{ color: gameOver ? theme.good : theme.text, textAlign: "center", fontWeight: "800" }}
      >
        {gameStatus}
      </Text>
      <View style={{ flexDirection: "row", gap: 10 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: history.length === 0 }}
          disabled={history.length === 0}
          onPress={() => {
            if (!undo()) provideFeedback("error", { haptics, sounds }).catch(() => undefined);
          }}
          style={{
            flex: 1, opacity: history.length === 0 ? 0.45 : 1, padding: 12,
            borderRadius: 14, backgroundColor: theme.card, borderWidth: 1,
            borderColor: theme.border, alignItems: "center",
          }}
        >
          <Text style={{ color: theme.text, fontWeight: "900" }}>Undo</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={newGame}
          style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: theme.accent, alignItems: "center" }}
        >
          <Text style={{ color: "#FFFFFF", fontWeight: "900" }}>New game</Text>
        </Pressable>
      </View>
      {lastError ? (
        <Text accessibilityLiveRegion="polite" style={{ color: theme.bad, textAlign: "center" }}>
          {lastError}
        </Text>
      ) : null}
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 8 }}>Moves</Text>
        <ScrollView style={{ maxHeight: 120 }} nestedScrollEnabled>
          <Text style={{ color: theme.subtext, lineHeight: 20 }}>
            {history.length ? history.join("  ") : "Make a move to start."}
          </Text>
        </ScrollView>
        <Text style={{ color: theme.subtext, marginTop: 10, fontSize: 12 }} numberOfLines={2}>
          FEN: {fen}
        </Text>
      </Card>
    </ScrollView>
  );
}
