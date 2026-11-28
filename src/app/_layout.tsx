
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useColorScheme } from "@/hooks/use-color-scheme";
import "react-native-reanimated";

export default function RootLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  const backgroundColor = isDark ? "#101827" : "#F5F9FF";

  return (
    <>
      <StatusBar
        style={isDark ? "light" : "dark"}
        backgroundColor={backgroundColor}
      />

      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor,
          },
          animation: "fade_from_bottom",
          gestureEnabled: true,
          animationDuration: 350,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="Login/login" />
      </Stack>
    </>
  );
}
