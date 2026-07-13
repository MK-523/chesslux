import React, { useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Card from "../../components/UI/Card";
import TextInputBox from "../../components/UI/TextInputBox";
import Chessboard from "../../components/Chessboard/Chessboard";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";
import { parsePgn } from "../../chess/pgn/pgn";
import { useChessStore } from "../../store/chessStore";
import { EngineUpdate, stockfish } from "../../chess/engine/stockfish";

const INITIAL_ENGINE: EngineUpdate = {
  status: "loading", message: "Starting Stockfish…",
  evalCp: null, mate: null, bestMove: null,
};

export default function AnalysisScreen() {
  const themeName = useSettingsStore((state) => state.themeName);
  const theme = themes[themeName];
  const setMode = useChessStore((state) => state.setMode);
  const loadSANMoves = useChessStore((state) => state.loadSANMoves);
  const reset = useChessStore((state) => state.reset);
  const fen = useChessStore((state) => state.fen);
  const history = useChessStore((state) => state.historySAN);
  const storeError = useChessStore((state) => state.lastError);
  const [pgn, setPgn] = useState("");
  const [loadedMoves, setLoadedMoves] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);
  const [pgnError, setPgnError] = useState<string | null>(null);
  const [gameLabel, setGameLabel] = useState<string | null>(null);
  const [engine, setEngine] = useState<EngineUpdate>(INITIAL_ENGINE);
  const displayedMoves = useMemo(() => loadedMoves.slice(0, cursor), [loadedMoves, cursor]);

  useEffect(() => { setMode("ANALYSIS"); }, [setMode]);
  useEffect(() => stockfish.onUpdate(setEngine), []);
  useEffect(() => {
    const timer = setTimeout(() => stockfish.analyzeFen(fen, 16), 180);
    return () => clearTimeout(timer);
  }, [fen]);

  const loadPgn = () => {
    const result = parsePgn(pgn);
    if (!result.ok) { setPgnError(result.error); return; }
    if (!loadSANMoves(result.moves)) {
      setPgnError("The PGN contains a move that could not be replayed.");
      return;
    }
    setLoadedMoves(result.moves);
    setCursor(result.moves.length);
    setPgnError(null);
    const players = [result.headers.White, result.headers.Black].filter(Boolean).join(" vs ");
    setGameLabel(players || result.headers.Event || null);
  };
  const clear = () => {
    reset(); setLoadedMoves([]); setCursor(0); setPgn("");
    setPgnError(null); setGameLabel(null);
  };
  const scrubTo = (next: number) => {
    const bounded = Math.min(loadedMoves.length, Math.max(0, next));
    setCursor(bounded);
    loadSANMoves(loadedMoves.slice(0, bounded));
  };
  const evaluation = engine.mate !== null
    ? `Mate in ${Math.abs(engine.mate)}`
    : engine.evalCp !== null
    ? `${engine.evalCp >= 0 ? "+" : ""}${(engine.evalCp / 100).toFixed(2)}` : "—";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
      keyboardShouldPersistTaps="handled"
    >
      <View>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Analysis</Text>
        <Text style={{ color: theme.subtext, marginTop: 4 }}>
          Import a PGN, scrub the game, and inspect each position.
        </Text>
      </View>
      <Card>
        <TextInputBox
          title="Paste PGN" value={pgn}
          onChange={(value) => { setPgn(value); if (pgnError) setPgnError(null); }}
          placeholder="1. e4 e5 2. Nf3 Nc6 3. Bb5" multiline height={140}
        />
        {pgnError ? (
          <Text accessibilityLiveRegion="polite" style={{ color: theme.bad, marginTop: 10 }}>
            {pgnError}
          </Text>
        ) : null}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Pressable accessibilityRole="button" onPress={loadPgn}
            style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: theme.accent, alignItems: "center" }}>
            <Text style={{ color: "#FFFFFF", fontWeight: "900" }}>Load game</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={clear}
            style={{
              flex: 1, padding: 12, borderRadius: 14, backgroundColor: theme.card2,
              borderWidth: 1, borderColor: theme.border, alignItems: "center",
            }}>
            <Text style={{ color: theme.text, fontWeight: "900" }}>Clear</Text>
          </Pressable>
        </View>
      </Card>
      {gameLabel ? (
        <Text style={{ color: theme.text, fontWeight: "800", textAlign: "center" }}>{gameLabel}</Text>
      ) : null}
      <View style={{ alignItems: "center" }}>
        <Chessboard size={360} interactive={false} />
      </View>
      <Card>
        <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: theme.text, fontWeight: "900" }}>Stockfish</Text>
            <Text accessibilityLiveRegion="polite" style={{
              color: engine.status === "unavailable" ? theme.bad : theme.subtext,
              marginTop: 5, lineHeight: 19,
            }}>{engine.message}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ color: theme.subtext, fontSize: 12 }}>Evaluation</Text>
            <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>{evaluation}</Text>
          </View>
        </View>
        <Text style={{ color: theme.subtext, marginTop: 8 }}>Best move: {engine.bestMove ?? "—"}</Text>
        <Text style={{ color: theme.subtext, marginTop: 5, fontSize: 12 }}>
          Scores are from the side to move. Native builds keep PGN review but currently omit engine analysis.
        </Text>
      </Card>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 8 }}>Game scrubber</Text>
        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: cursor === 0 }}
            disabled={cursor === 0} onPress={() => scrubTo(cursor - 1)}
            style={{
              flex: 1, padding: 12, borderRadius: 14, opacity: cursor === 0 ? 0.45 : 1,
              backgroundColor: theme.card2, borderWidth: 1, borderColor: theme.border, alignItems: "center",
            }}>
            <Text style={{ color: theme.text, fontWeight: "900" }}>Back</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: cursor >= loadedMoves.length }}
            disabled={cursor >= loadedMoves.length} onPress={() => scrubTo(cursor + 1)}
            style={{
              flex: 1, padding: 12, borderRadius: 14,
              opacity: cursor >= loadedMoves.length ? 0.45 : 1,
              backgroundColor: theme.card2, borderWidth: 1, borderColor: theme.border, alignItems: "center",
            }}>
            <Text style={{ color: theme.text, fontWeight: "900" }}>Forward</Text>
          </Pressable>
        </View>
        <ScrollView style={{ marginTop: 12, maxHeight: 120 }} nestedScrollEnabled>
          <Text style={{ color: theme.subtext, lineHeight: 20 }}>
            {displayedMoves.length ? displayedMoves.join("  ") : "Load a PGN to see its moves."}
          </Text>
        </ScrollView>
        <Text style={{ color: theme.subtext, marginTop: 10, fontSize: 12 }}>
          Current ply: {history.length} / {loadedMoves.length}
        </Text>
        <Text style={{ color: theme.subtext, marginTop: 6, fontSize: 12 }} numberOfLines={2}>FEN: {fen}</Text>
        {storeError ? <Text style={{ color: theme.bad, marginTop: 8 }}>{storeError}</Text> : null}
      </Card>
    </ScrollView>
  );
}
