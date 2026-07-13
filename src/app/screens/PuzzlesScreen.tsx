import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Chessboard from "../../components/Chessboard/Chessboard";
import Card from "../../components/UI/Card";
import Pill from "../../components/UI/Pill";
import {
  advancePuzzle,
  displayThemes,
  preparePuzzle,
  PuzzleProgress,
} from "../../chess/domain/puzzle";
import { puzzles } from "../../chess/puzzles/puzzles";
import { provideFeedback } from "../../services/feedback";
import { useSettingsStore } from "../../store/settingsStore";
import { usePuzzleStore } from "../../store/puzzleStore";
import { useChessStore } from "../../store/chessStore";
import { useStatsStore } from "../../store/statsStore";
import { themes } from "../../theme/theme";

const INITIAL_PROGRESS: PuzzleProgress = {
  status: "invalid", nextUserIndex: 1, error: "Puzzle is loading.",
};

export default function PuzzlesScreen() {
  const themeName = useSettingsStore((state) => state.themeName);
  const haptics = useSettingsStore((state) => state.haptics);
  const sounds = useSettingsStore((state) => state.sounds);
  const theme = themes[themeName];
  const index = usePuzzleStore((state) => state.puzzleIndex);
  const streak = usePuzzleStore((state) => state.streak);
  const winStreak = usePuzzleStore((state) => state.win);
  const loseStreak = usePuzzleStore((state) => state.lose);
  const nextPuzzle = usePuzzleStore((state) => state.nextPuzzle);
  const incrementAttempt = useStatsStore((state) => state.incPuzzleAttempt);
  const incrementSolved = useStatsStore((state) => state.incPuzzleSolved);
  const setBestStreak = useStatsStore((state) => state.setBestPuzzleStreak);
  const bestStreak = useStatsStore((state) => state.bestPuzzleStreak);
  const setMode = useChessStore((state) => state.setMode);
  const reset = useChessStore((state) => state.reset);
  const lastMoveUci = useChessStore((state) => state.lastMoveUci);
  const lastMoveSource = useChessStore((state) => state.lastMoveSource);
  const lastError = useChessStore((state) => state.lastError);
  const playUci = useChessStore((state) => state.playUci);

  const puzzle = puzzles[index % puzzles.length];
  const themesForDisplay = useMemo(
    () => displayThemes(puzzle.themes).slice(0, 3), [puzzle.themes]
  );
  const [progress, setProgress] = useState<PuzzleProgress>(INITIAL_PROGRESS);
  const [orientation, setOrientation] = useState<"white" | "black">("white");

  const startPuzzle = useCallback(() => {
    setMode("PUZZLE");
    const prepared = preparePuzzle(puzzle);
    if (!prepared.ok) {
      reset();
      setProgress({ status: "invalid", nextUserIndex: 1, error: prepared.error });
      return;
    }
    if (!reset(prepared.startFen)) {
      setProgress({
        status: "invalid", nextUserIndex: 1,
        error: "The puzzle position could not be loaded.",
      });
      return;
    }
    setOrientation(prepared.solverColor);
    setProgress(prepared.progress);
  }, [puzzle, reset, setMode]);

  useEffect(() => { startPuzzle(); }, [startPuzzle]);
  useEffect(() => {
    if (progress.status !== "ready") return;
    if (!lastMoveUci || lastMoveSource !== "user") return;
    incrementAttempt();
    const next = advancePuzzle(puzzle, progress, lastMoveUci);
    if (next.progress.status === "incorrect") {
      setProgress(next.progress);
      loseStreak();
      provideFeedback("error", { haptics, sounds }).catch(() => undefined);
      return;
    }
    if (next.progress.status === "invalid") {
      setProgress(next.progress);
      loseStreak();
      provideFeedback("error", { haptics, sounds }).catch(() => undefined);
      return;
    }
    if (next.progress.status === "solved") {
      setProgress(next.progress);
      winStreak();
      incrementSolved();
      const nextStreak = streak + 1;
      if (nextStreak > bestStreak) setBestStreak(nextStreak);
      provideFeedback("success", { haptics, sounds }).catch(() => undefined);
      return;
    }
    setProgress(next.progress);
    if (next.autoReply && !playUci(next.autoReply, "system")) {
      setProgress({
        ...next.progress,
        status: "invalid",
        error: "The puzzle's automatic reply is not legal in this position.",
      });
    }
  }, [
    bestStreak, haptics, incrementAttempt, incrementSolved, lastMoveSource,
    lastMoveUci, loseStreak, playUci, progress, puzzle, setBestStreak,
    sounds, streak, winStreak,
  ]);

  const solverMoveCount = puzzle.solutionUci.length / 2;
  const currentSolverMove = Math.min(
    solverMoveCount, Math.floor((progress.nextUserIndex + 1) / 2)
  );
  const statusText = progress.status === "ready"
    ? `Find the best move. Solver move ${currentSolverMove} of ${solverMoveCount}.`
    : progress.status === "solved"
    ? "Solved. Excellent line."
    : progress.status === "incorrect"
    ? "That move misses the tactic. Reset to try again or continue to the next puzzle."
    : progress.error ?? "This puzzle could not be loaded.";

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}
    >
      <View style={{ gap: 8 }}>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Puzzles</Text>
        <View style={{ flexDirection: "row", gap: 8, flexWrap: "wrap" }}>
          <Pill label={`Collection: ${puzzles.length.toLocaleString()}`} />
          <Pill label={`Streak: ${streak}`} />
          <Pill label={`Best: ${bestStreak}`} />
          <Pill label={`Rating: ${puzzle.rating ?? "unrated"}`} />
        </View>
        <Text style={{ color: theme.subtext }}>
          {themesForDisplay.length ? themesForDisplay.join(" · ") : "Tactical line"}
        </Text>
      </View>
      <View style={{ alignItems: "center" }}>
        <Chessboard size={360} orientation={orientation} interactive={progress.status === "ready"} />
      </View>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 8 }}>Status</Text>
        <Text
          accessibilityLiveRegion="polite"
          style={{
            color: progress.status === "solved" ? theme.good
              : progress.status === "incorrect" || progress.status === "invalid"
              ? theme.bad : theme.subtext,
            lineHeight: 20,
          }}
        >{statusText}</Text>
        {lastError ? <Text style={{ color: theme.bad, marginTop: 8 }}>{lastError}</Text> : null}
        <View style={{ flexDirection: "row", gap: 10, marginTop: 12 }}>
          <Pressable
            accessibilityRole="button" onPress={startPuzzle}
            style={{
              flex: 1, padding: 12, borderRadius: 14, backgroundColor: theme.card2,
              borderWidth: 1, borderColor: theme.border, alignItems: "center",
            }}
          >
            <Text style={{ color: theme.text, fontWeight: "900" }}>Reset</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button" onPress={nextPuzzle}
            style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: theme.accent, alignItems: "center" }}
          >
            <Text style={{ color: "#FFFFFF", fontWeight: "900" }}>Next puzzle</Text>
          </Pressable>
        </View>
      </Card>
      <Text style={{ color: theme.subtext, fontSize: 12, textAlign: "center" }}>
        Puzzle {index % puzzles.length + 1} of {puzzles.length} · ID {puzzle.id}
      </Text>
    </ScrollView>
  );
}
