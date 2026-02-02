import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import Card from "../../components/UI/Card";
import TextInputBox from "../../components/UI/TextInputBox";
import Chessboard from "../../components/Chessboard/Chessboard";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";
import { loadPgnToSanMoves } from "../../chess/pgn/pgn";
import { useChessStore } from "../../store/chessStore";
import { stockfish } from "../../chess/engine/stockfish";

export default function AnalysisScreen() {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  const setMode = useChessStore((s) => s.setMode);
  const loadSANMoves = useChessStore((s) => s.loadSANMoves);
  const reset = useChessStore((s) => s.reset);
  const fen = useChessStore((s) => s.fen);
  const history = useChessStore((s) => s.historySAN);

  const [pgn, setPgn] = useState("");
  const [loadedMoves, setLoadedMoves] = useState<string[]>([]);
  const [cursor, setCursor] = useState(0);

  const [evalScore, setEvalScore] = useState<number | null>(null);
  const [bestMove, setBestMove] = useState<string | null>(null);
  const [mate, setMate] = useState<number | null>(null);

  const displayedMoves = useMemo(() => loadedMoves.slice(0, cursor), [loadedMoves, cursor]);

  useEffect(() => {
    setMode("ANALYSIS");
  }, [setMode]);

  useEffect(() => {
    const unsub = stockfish.onUpdate((u) => {
      if (u.evalCp !== null) {
        setEvalScore(u.evalCp / 100);
        setMate(null);
      }
      if (u.mate !== null) {
        setMate(u.mate);
        setEvalScore(null);
      }
      if (u.bestMove) setBestMove(u.bestMove);
    });

    return unsub;
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      stockfish.analyzeFen(fen, 16);
    }, 150);
    return () => clearTimeout(id);
  }, [fen]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, gap: 12 }}>
      <Text style={{ color: t.text, fontSize: 22, fontWeight: "900" }}>Analysis</Text>

      <Card>
        <TextInputBox
          title="Paste PGN"
          value={pgn}
          onChange={setPgn}
          placeholder="Paste a PGN here, then Load."
          multiline
          height={140}
        />

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Pressable
            onPress={() => {
              const moves = loadPgnToSanMoves(pgn);
              setLoadedMoves(moves);
              setCursor(moves.length);
              loadSANMoves(moves);
            }}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 14,
              backgroundColor: t.card2,
              borderWidth: 1,
              borderColor: t.border,
              alignItems: "center",
            }}
          >
            <Text style={{ color: t.text, fontWeight: "900" }}>Load</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              reset();
              setLoadedMoves([]);
              setCursor(0);
              setPgn("");
              setEvalScore(null);
              setBestMove(null);
              setMate(null);
            }}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 14,
              backgroundColor: t.card2,
              borderWidth: 1,
              borderColor: t.border,
              alignItems: "center",
            }}
          >
            <Text style={{ color: t.text, fontWeight: "900" }}>Clear</Text>
          </Pressable>
        </View>
      </Card>

      <View style={{ alignItems: "center" }}>
        <Chessboard size={360} />
      </View>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Engine</Text>
        <Text style={{ color: t.subtext }}>
          {evalScore === null && mate === null && bestMove === null
            ? "Engine unavailable (or still loading)."
            : mate !== null
            ? `Mate in ${Math.abs(mate)}`
            : `Eval: ${evalScore !== null ? evalScore.toFixed(2) : "..."}`}
        </Text>
        <Text style={{ color: t.subtext }}>Best move: {bestMove ?? "..."}</Text>
      </Card>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Scrub</Text>

        <View style={{ flexDirection: "row", gap: 10 }}>
          <Pressable
            onPress={() => {
              const next = Math.max(0, cursor - 1);
              setCursor(next);
              loadSANMoves(loadedMoves.slice(0, next));
            }}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 14,
              backgroundColor: t.card2,
              borderWidth: 1,
              borderColor: t.border,
              alignItems: "center",
            }}
          >
            <Text style={{ color: t.text, fontWeight: "900" }}>Back</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              const next = Math.min(loadedMoves.length, cursor + 1);
              setCursor(next);
              loadSANMoves(loadedMoves.slice(0, next));
            }}
            style={{
              flex: 1,
              padding: 12,
              borderRadius: 14,
              backgroundColor: t.card2,
              borderWidth: 1,
              borderColor: t.border,
              alignItems: "center",
            }}
          >
            <Text style={{ color: t.text, fontWeight: "900" }}>Forward</Text>
          </Pressable>
        </View>

        <ScrollView style={{ marginTop: 12, maxHeight: 120 }}>
          <Text style={{ color: t.subtext, lineHeight: 20 }}>
            {displayedMoves.length ? displayedMoves.join("  ") : "Load PGN to see moves."}
          </Text>
        </ScrollView>

        <Text style={{ color: t.subtext, marginTop: 10, fontSize: 12 }}>
          Current: {history.length} / {loadedMoves.length}
        </Text>

        <Text style={{ color: t.subtext, marginTop: 6, fontSize: 12 }} numberOfLines={1}>
          FEN: {fen}
        </Text>
      </Card>
    </View>
  );
}
