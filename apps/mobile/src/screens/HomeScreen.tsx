import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { SparklineChart } from "@/components/SparklineChart";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

interface HomeScreenProps {
  onStartSession: () => void;
  onViewHistory?: () => void;
  onViewProfile?: () => void;
}

export function HomeScreen({ onStartSession, onViewHistory, onViewProfile }: HomeScreenProps) {
  const theme = useAppTheme();
  const history = useAppStore((state) => state.history);
  const latestResult = useAppStore((state) => state.latestResult);
  const trendData = history.map((item) => item.score);

  return (
    <ScreenShell>
      <View style={styles.header}>
        <Text style={[styles.greeting, { color: theme.colors.textMuted }]}>Today&apos;s readiness</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>Steady, careful, and ready to check in.</Text>
      </View>

      <Card>
        <Text style={[styles.scoreLabel, { color: theme.colors.textMuted }]}>Current signal</Text>
        <Text style={[styles.score, { color: theme.colors.text }]}>
          {latestResult ? latestResult.readinessScore : "No check yet"}
        </Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Complete a 45 to 75 second readiness check to estimate today&apos;s attention pattern against your baseline.
        </Text>
        <PrimaryButton label="Start 1-minute check" onPress={onStartSession} />
      </Card>

      <Card>
        <Text style={[styles.sectionEyebrow, { color: theme.colors.accent }]}>Pattern view</Text>
        <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Trend preview</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Baseline-aware trend cards, history charts, and factor contributors build up as repeated sessions establish your personal reference pattern.
        </Text>
        {trendData.length > 1 ? <SparklineChart data={trendData} color={theme.colors.accent} /> : null}
        {onViewHistory ? <PrimaryButton label="View history" onPress={onViewHistory} /> : null}
        {onViewProfile ? <PrimaryButton label="Open settings" onPress={onViewProfile} /> : null}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: { gap: 10 },
  greeting: { fontSize: 15, fontWeight: "600" },
  title: { fontSize: 32, lineHeight: 38, fontWeight: "700" },
  scoreLabel: { fontSize: 14, fontWeight: "600" },
  score: { fontSize: 42, fontWeight: "700" },
  sectionEyebrow: { fontSize: 13, fontWeight: "700", letterSpacing: 0.9, textTransform: "uppercase" },
  sectionTitle: { fontSize: 20, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
});
