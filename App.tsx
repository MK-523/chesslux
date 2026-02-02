import "react-native-gesture-handler";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { NavigationContainer } from "@react-navigation/native";
import RootTabs from "./src/app/navigation/RootTabs";
import { useSettingsStore } from "./src/store/settingsStore";

export default function App() {
  useSettingsStore((s) => s.hydrate)();

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootTabs />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
