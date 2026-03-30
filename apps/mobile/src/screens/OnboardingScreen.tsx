import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useAppTheme } from "@/theme/ThemeProvider";

interface OnboardingScreenProps {
  onContinue: () => void;
}

export function OnboardingScreen({ onContinue }: OnboardingScreenProps) {
  const theme = useAppTheme();

  return (
    <ScreenShell>
      <View style={styles.hero}>
        <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>DriveReady AI</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>
          A one-minute attention check designed for calm, informed decision support.
        </Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Measure reaction stability, inhibitory control, and sustained attention before driving with careful interpretation and strong privacy boundaries.
        </Text>
      </View>

      <Card>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Important boundary</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          This system estimates attention-related readiness indicators from short cognitive tasks. It does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.
        </Text>
      </Card>

      <Card>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>What to expect</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Three short tasks take about a minute. Results are compared with your personal baseline so trends become more meaningful over time.
        </Text>
      </Card>

      <PrimaryButton label="Continue to Home" onPress={onContinue} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  hero: { gap: 12, paddingTop: 12 },
  eyebrow: { fontSize: 14, fontWeight: "700", letterSpacing: 1.2, textTransform: "uppercase" },
  title: { fontSize: 34, lineHeight: 40, fontWeight: "700" },
  sectionTitle: { fontSize: 18, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
});
