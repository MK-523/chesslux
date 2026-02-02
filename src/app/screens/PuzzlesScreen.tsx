import React, { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable } from "react-native";
import Chessboard from "../../components/Chessboard/Chessboard";
import Card from "../../components/UI/Card";
import Pill from "../../components/UI/Pill";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";
import puzzles from "../../chess/puzzles/puzzles.small.json";
import { usePuzzleStore } from "../../store/puzzleStore";
import { useChessStore } from "../../store/chessStore";
import { useStatsStore } from "../../store/statsStore";

function norm4(uci: string) {
  return uci.slice(0, 4);
}

export default function PuzzlesScreen() {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  const hydratePuzzle = usePuzzleStore((s) => s.hydrate);
  const idx = usePuzzleStore((s) => s.puzzleIndex);
  const streak = usePuzzleStore((s) => s.streak);
  const winStreak = usePuzzleStore((s) => s.win);
  const loseStreak = usePuzzleStore((s) => s.lose);
  const nextPuzzle = usePuzzleStore((s) => s.nextPuzzle);

  const hydrateStats = useStatsStore((s) => s.hydrate);
  const incAttempt = useStatsStore((s) => s.incPuzzleAttempt);
  const incSolved = useStatsStore((s) => s.incPuzzleSolved);
  const setBestStreak = useStatsStore((s) => s.setBestPuzzleStreak);
  const bestStreak = useStatsStore((s) => s.bestPuzzleStreak);

  const setMode = useChessStore((s) => s.setMode);
  const reset = useChessStore((s) => s.reset);
  const lastMoveUci = useChessStore((s) => s.lastMoveUci);
  const playUci = useChessStore((s) => s.playUci);

  const puzzle = useMemo(() => {
    const arr = puzzles as any[];
    return arr[idx % arr.length];
  }, [idx]);

  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "win" | "lose">("idle");

  useEffect(() => {
    hydratePuzzle();
    hydrateStats();
  }, [hydratePuzzle, hydrateStats]);

  useEffect(() => {
    setMode("PUZZLE");
    reset(puzzle.fen);
    setStep(0);
    setStatus("idle");
  }, [puzzle.id, puzzle.fen, reset, setMode]);

  useEffect(() => {
    if (status !== "idle") return;
    if (!lastMoveUci) return;

    incAttempt();

    const expectedUser = puzzle.solutionUci[step];
    if (!expectedUser) {
      setStatus("win");
      return;
    }

    if (norm4(lastMoveUci) !== norm4(expectedUser)) {
      setStatus("lose");
      loseStreak();
      return;
    }

    let nextStep = step + 1;

    if (nextStep >= puzzle.solutionUci.length) {
      setStatus("win");
      winStreak();
      incSolved();
      const newStreak = streak + 1;
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setStep(nextStep);
      return;
    }

    const oppUci = puzzle.solutionUci[nextStep];
    const ok = playUci(oppUci);

    if (!ok) {
      setStatus("lose");
      loseStreak();
      return;
    }

    nextStep += 1;

    if (nextStep >= puzzle.solutionUci.length) {
      setStatus("win");
      winStreak();
      incSolved();
      const newStreak = streak + 1;
      if (newStreak > bestStreak) setBestStreak(newStreak);
      setStep(nextStep);
      return;
    }

    setStep(nextStep);
  }, [
    lastMoveUci,
    status,
    step,
    puzzle,
    playUci,
    incAttempt,
    loseStreak,
    winStreak,
    incSolved,
    streak,
    bestStreak,
    setBestStreak,
  ]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, gap: 12 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ color: t.text, fontSize: 22, fontWeight: "900" }}>Puzzles</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill label={`Loaded: ${(puzzles as any[]).length}`} />
          <Pill label={`Streak: ${streak}`} />
          <Pill label={`Best: ${bestStreak}`} />
          <Pill label={`Rating: ${puzzle.rating ?? "?"}`} />
        </View>
        <Text style={{ color: t.subtext }} numberOfLines={1}>
          {puzzle.id} · {(puzzle.themes ?? []).slice(0, 3).join(", ")}
        </Text>
      </View>

      <View style={{ alignItems: "center" }}>
        <Chessboard size={360} />
      </View>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Status</Text>
        <Text style={{ color: t.subtext, lineHeight: 20 }}>
          {status === "idle"
            ? `Find the best line. Step ${Math.min(step + 1, puzzle.solutionUci.length)} of ${puzzle.solutionUci.length}`
            : status === "win"
            ? "Solved."
            : "Incorrect. Reset or go Next."}
        </Text>

        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Pressable
            onPress={() => {
              setMode("PUZZLE");
              reset(puzzle.fen);
              setStep(0);
              setStatus("idle");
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
            <Text style={{ color: t.text, fontWeight: "900" }}>Reset</Text>
          </Pressable>

          <Pressable
            onPress={() => {
              nextPuzzle();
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
            <Text style={{ color: t.text, fontWeight: "900" }}>Next</Text>
          </Pressable>
        </View>
      </Card>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Debug</Text>
        <Text style={{ color: t.subtext }}>Expected: {puzzle.solutionUci[step] ?? "-"}</Text>
        <Text style={{ color: t.subtext }}>Last move: {lastMoveUci ?? "-"}</Text>
      </Card>
    </View>
  );
}
