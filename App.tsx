import "react-native-gesture-handler";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import { StatusBar } from "expo-status-bar";
import RootTabs from "./src/app/navigation/RootTabs";
import { useSettingsStore } from "./src/store/settingsStore";
import { useStatsStore } from "./src/store/statsStore";
import { usePuzzleStore } from "./src/store/puzzleStore";

export default function App() {
  const themeName = useSettingsStore((state) => state.themeName);
  const hydrateSettings = useSettingsStore((state) => state.hydrate);
  const hydrateStats = useStatsStore((state) => state.hydrate);
  const hydratePuzzles = usePuzzleStore((state) => state.hydrate);

  useEffect(() => {
    hydrateSettings();
    hydrateStats();
    hydratePuzzles();
  }, [hydratePuzzles, hydrateSettings, hydrateStats]);

  return (
    <SafeAreaProvider>
      <StatusBar style={themeName === "dark" ? "light" : "dark"} />
      <NavigationContainer>
        <RootTabs />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
