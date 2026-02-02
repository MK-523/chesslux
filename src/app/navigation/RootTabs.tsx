import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import PlayScreen from "../screens/PlayScreen";
import PuzzlesScreen from "../screens/PuzzlesScreen";
import AnalysisScreen from "../screens/AnalysisScreen";
import ProfileScreen from "../screens/ProfileScreen";
import SettingsScreen from "../screens/SettingsScreen";
import { useSettingsStore } from "../../store/settingsStore";
import { themes } from "../../theme/theme";

const Tab = createBottomTabNavigator();

export default function RootTabs() {
  const themeName = useSettingsStore((s) => s.themeName);
  const t = themes[themeName];

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: { backgroundColor: t.card, borderTopColor: t.border },
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.subtext,
      }}
    >
      <Tab.Screen name="Play" component={PlayScreen} />
      <Tab.Screen name="Puzzles" component={PuzzlesScreen} />
      <Tab.Screen name="Analysis" component={AnalysisScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}
