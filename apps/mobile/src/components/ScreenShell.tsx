import { PropsWithChildren } from "react";
import { SafeAreaView, ScrollView, StyleSheet, ViewStyle } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";

interface ScreenShellProps extends PropsWithChildren {
  scroll?: boolean;
  contentStyle?: ViewStyle;
}

export function ScreenShell({ children, scroll = true, contentStyle }: ScreenShellProps) {
  const theme = useAppTheme();
  const content = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[styles.content, contentStyle]}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    children
  );

  return <SafeAreaView style={[styles.safe, { backgroundColor: theme.colors.background }]}>{content}</SafeAreaView>;
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1 },
  content: { padding: 24, gap: 16 },
});
