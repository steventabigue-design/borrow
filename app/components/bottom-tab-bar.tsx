import { Ionicons } from "@expo/vector-icons";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

export interface BottomTabItem<T extends string = string> {
  key: T;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
}

interface BottomTabBarProps<T extends string> {
  tabs: BottomTabItem<T>[];
  activeTab: T;
  onTabChange: (tab: T) => void;
  colors: {
    surface: string;
    border: string;
    brand: string;
    textFaint: string;
  };
}

export default function BottomTabBar<T extends string>({
  tabs,
  activeTab,
  onTabChange,
  colors,
}: BottomTabBarProps<T>) {
  return (
    <View style={[s.tabBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {tabs.map((tab) => (
        <TouchableOpacity
          key={tab.key}
          style={[s.tab, activeTab === tab.key && { borderTopColor: colors.brand, borderTopWidth: 2 }]}
          onPress={() => onTabChange(tab.key)}
          activeOpacity={0.75}
        >
          <Ionicons
            name={tab.icon}
            size={16}
            color={activeTab === tab.key ? colors.brand : colors.textFaint}
          />
          <Text style={[s.tabLabel, { color: activeTab === tab.key ? colors.brand : colors.textFaint }]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 20 : 10,
  },
  tab: {
    flex: 1,
    paddingTop: 10,
    paddingBottom: 6,
    alignItems: "center",
    gap: 3,
    borderTopWidth: 2,
    borderTopColor: "transparent",
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: "600",
    letterSpacing: 0.3,
  },
});
