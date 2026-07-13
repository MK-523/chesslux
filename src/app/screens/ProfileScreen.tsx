import React from "react";
import { ScrollView, Text, View } from "react-native";
import Card from "../../components/UI/Card";
import Row from "../../components/UI/Row";
import { usePuzzleStore } from "../../store/puzzleStore";
import { useSettingsStore } from "../../store/settingsStore";
import { useStatsStore } from "../../store/statsStore";
import { themes } from "../../theme/theme";

export default function ProfileScreen() {
  const themeName = useSettingsStore((state) => state.themeName);
  const theme = themes[themeName];
  const gamesPlayed = useStatsStore((state) => state.gamesPlayed);
  const movesMade = useStatsStore((state) => state.movesMade);
  const puzzleSolved = useStatsStore((state) => state.puzzleSolved);
  const puzzleAttempts = useStatsStore((state) => state.puzzleAttempts);
  const bestPuzzleStreak = useStatsStore((state) => state.bestPuzzleStreak);
  const streak = usePuzzleStore((state) => state.streak);
  const accuracy = puzzleAttempts ? `${Math.round((puzzleSolved / puzzleAttempts) * 100)}%` : "—";
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.bg }}
      contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 32 }}>
      <View>
        <Text style={{ color: theme.text, fontSize: 22, fontWeight: "900" }}>Profile</Text>
        <Text style={{ color: theme.subtext, marginTop: 4 }}>
          Progress is stored locally and never leaves this device.
        </Text>
      </View>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 8 }}>Activity</Text>
        <Row left="Local games started" right={`${gamesPlayed}`} />
        <Row left="Board moves made" right={`${movesMade}`} />
        <Row left="Puzzle moves attempted" right={`${puzzleAttempts}`} />
        <Row left="Puzzles solved" right={`${puzzleSolved}`} />
      </Card>
      <Card>
        <Text style={{ color: theme.text, fontWeight: "900", marginBottom: 8 }}>Tactics</Text>
        <Row left="Current streak" right={`${streak}`} />
        <Row left="Best streak" right={`${bestPuzzleStreak}`} />
        <Row left="Solve rate" right={accuracy} />
      </Card>
    </ScrollView>
  );
}
