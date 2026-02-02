import React, { useEffect } from "react";
import { View, Text } from "react-native";
import Card from "../../components/UI/Card";
import Row from "../../components/UI/Row";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";
import { useStatsStore } from "../../store/statsStore";
import { usePuzzleStore } from "../../store/puzzleStore";

export default function ProfileScreen() {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  const hydrateStats = useStatsStore((s) => s.hydrate);
  const hydratePuzzle = usePuzzleStore((s) => s.hydrate);

  const gamesPlayed = useStatsStore((s) => s.gamesPlayed);
  const movesMade = useStatsStore((s) => s.movesMade);
  const puzzleSolved = useStatsStore((s) => s.puzzleSolved);
  const puzzleAttempts = useStatsStore((s) => s.puzzleAttempts);
  const bestPuzzleStreak = useStatsStore((s) => s.bestPuzzleStreak);

  const streak = usePuzzleStore((s) => s.streak);

  useEffect(() => {
    hydrateStats();
    hydratePuzzle();
  }, [hydrateStats, hydratePuzzle]);

  return (
    <View style={{ flex: 1, backgroundColor: t.bg, padding: 16, gap: 12 }}>
      <Text style={{ color: t.text, fontSize: 22, fontWeight: "900" }}>Profile</Text>

      <Card>
        <Text style={{ color: t.text, fontWeight: "900", marginBottom: 8 }}>Stats</Text>
        <Row left="Games played" right={`${gamesPlayed}`} />
        <Row left="Moves made" right={`${movesMade}`} />
        <Row left="Puzzle attempts" right={`${puzzleAttempts}`} />
        <Row left="Puzzle solved" right={`${puzzleSolved}`} />
        <Row left="Puzzle streak" right={`${streak}`} />
        <Row left="Best streak" right={`${bestPuzzleStreak}`} />
      </Card>
    </View>
  );
}
