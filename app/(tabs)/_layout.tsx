/**
 * Tab navigation layout for the NetCheck application.
 *
 * Configures the bottom tab navigator with 5 tabs:
 * - Home: App overview and quick actions
 * - HTTP: HTTP request testing
 * - WebSocket: WebSocket connection testing
 * - History: Request/connection history
 * - Settings: App settings and preferences
 */

import { Tabs } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { getColors } from '@/components';

/**
 * Icon component type for tab bar.
 */
type TabBarIconProps = {
  color: string;
  size: number;
  focused: boolean;
};

/**
 * Tab configuration with name, title, and icon.
 */
interface TabConfig {
  /** Route name */
  name: string;
  /** Display title */
  title: string;
  /** Ionicons icon name */
  icon: keyof typeof Ionicons.glyphMap;
  /** Ionicons icon name when focused */
  iconFocused: keyof typeof Ionicons.glyphMap;
}

/**
 * Tab configurations for all screens.
 */
const TABS: TabConfig[] = [
  {
    name: 'index',
    title: 'Home',
    icon: 'home-outline',
    iconFocused: 'home',
  },
  {
    name: 'http',
    title: 'HTTP',
    icon: 'globe-outline',
    iconFocused: 'globe',
  },
  {
    name: 'websocket',
    title: 'WebSocket',
    icon: 'git-network-outline',
    iconFocused: 'git-network',
  },
  {
    name: 'history',
    title: 'History',
    icon: 'time-outline',
    iconFocused: 'time',
  },
  {
    name: 'settings',
    title: 'Settings',
    icon: 'settings-outline',
    iconFocused: 'settings',
  },
];

/**
 * Creates a tab bar icon component.
 */
function createTabBarIcon(
  icon: keyof typeof Ionicons.glyphMap,
  iconFocused: keyof typeof Ionicons.glyphMap
) {
  return function TabBarIcon({ color, size, focused }: TabBarIconProps) {
    return <Ionicons name={focused ? iconFocused : icon} size={size} color={color} />;
  };
}

/**
 * Tab layout component.
 * Configures the bottom tab navigator.
 */
export default function TabLayout(): React.JSX.Element {
  const colorScheme = useColorScheme();
  const colors = getColors(colorScheme);

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: colors.surface,
        },
        headerTintColor: colors.text,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.tabBar,
          borderTopColor: colors.tabBarBorder,
          borderTopWidth: 0.5,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '500',
        },
      }}
    >
      {TABS.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: createTabBarIcon(tab.icon, tab.iconFocused),
            tabBarAccessibilityLabel: `${tab.title} tab`,
          }}
        />
      ))}
    </Tabs>
  );
}
