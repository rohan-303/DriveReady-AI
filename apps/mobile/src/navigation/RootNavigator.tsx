import { useState } from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { OnboardingScreen } from "@/screens/OnboardingScreen";
import { HomeScreen } from "@/screens/HomeScreen";
import { HistoryScreen } from "@/screens/HistoryScreen";
import { InsightsScreen } from "@/screens/InsightsScreen";
import { ProcessingScreen } from "@/screens/ProcessingScreen";
import { ProfileScreen } from "@/screens/ProfileScreen";
import { ResultsScreen } from "@/screens/ResultsScreen";
import { TestFlowScreen } from "@/screens/TestFlowScreen";
import { useAppTheme } from "@/theme/ThemeProvider";

type RootStackParamList = {
  Onboarding: undefined;
  Home: undefined;
  History: undefined;
  Insights: undefined;
  Profile: undefined;
  TestFlow: undefined;
  Processing: undefined;
  Results: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  const theme = useAppTheme();
  const [seenOnboarding, setSeenOnboarding] = useState(false);

  return (
    <NavigationContainer
      theme={{
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: theme.colors.background,
          card: theme.colors.background,
          text: theme.colors.text,
          border: theme.colors.border,
          primary: theme.colors.accent,
        },
      }}
    >
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!seenOnboarding ? (
          <Stack.Screen
            name="Onboarding"
            children={() => <OnboardingScreen onContinue={() => setSeenOnboarding(true)} />}
          />
        ) : (
          <>
            <Stack.Screen
              name="Home"
              children={({ navigation }) => (
                <HomeScreen
                  onStartSession={() => {
                    navigation.navigate("TestFlow");
                  }}
                  onViewHistory={() => navigation.navigate("History")}
                  onViewProfile={() => navigation.navigate("Profile")}
                />
              )}
            />
            <Stack.Screen name="History" component={HistoryScreen} />
            <Stack.Screen name="Profile" component={ProfileScreen} />
            <Stack.Screen
              name="TestFlow"
              children={({ navigation }) => (
                <TestFlowScreen onFinished={() => navigation.replace("Processing")} />
              )}
            />
            <Stack.Screen
              name="Processing"
              children={({ navigation }) => (
                <ProcessingScreen onDone={() => navigation.replace("Results")} />
              )}
            />
            <Stack.Screen
              name="Results"
              children={({ navigation }) => (
                <ResultsScreen onViewInsights={() => navigation.navigate("Insights")} />
              )}
            />
            <Stack.Screen
              name="Insights"
              children={({ navigation }) => (
                <InsightsScreen onBack={() => navigation.goBack()} />
              )}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
