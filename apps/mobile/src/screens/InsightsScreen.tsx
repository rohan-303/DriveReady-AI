import { StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { MetricBarChart } from "@/components/MetricBarChart";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { SparklineChart } from "@/components/SparklineChart";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

interface InsightsScreenProps {
  onBack: () => void;
}

function formatMetric(value: number, unit?: string) {
  if (unit === "pct") {
    return `${Math.round(value * 100)}%`;
  }
  if (unit === "ms") {
    return `${Math.round(value)} ms`;
  }
  if (unit === "count") {
    return `${Math.round(value)}`;
  }
  return `${Math.round(value)}`;
}

export function InsightsScreen({ onBack }: InsightsScreenProps) {
  const theme = useAppTheme();
  const result = useAppStore((state) => state.latestResult);
  const history = useAppStore((state) => state.history);
  const historySummary = useAppStore((state) => state.historySummary);
  const baseline = useAppStore((state) => state.baseline);

  const scoreHistory = history.map((item) => item.score);
  const reactionScoreHistory = history.map((item) => item.subscores.reactionStability);
  const controlScoreHistory = history.map((item) => item.subscores.attentionControl);
  const sustainedScoreHistory = history.map((item) => item.subscores.sustainedFocus);
  const contributorItems =
    result?.topContributors.map((item) => ({
      label: item.label,
      value: Math.min(item.impact * 100, 100),
      tone: item.direction === "positive" ? ("success" as const) : ("warning" as const),
    })) ?? [];

  return (
    <ScreenShell>
      <Card>
        <Text style={[styles.title, { color: theme.colors.text }]}>Detailed insights</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Review how the current session was derived, how it compares with baseline, and how the pattern is moving across recent sessions.
        </Text>
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Longitudinal readiness</Text>
        {scoreHistory.length > 1 ? <SparklineChart data={scoreHistory} color={theme.colors.accent} height={122} /> : null}
        <View style={styles.trendRow}>
          <View style={[styles.trendCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.trendTitle, { color: theme.colors.textMuted }]}>Overall trend</Text>
            <Text style={[styles.trendValue, { color: theme.colors.text }]}>
              {historySummary?.readiness.label ?? "Needs more sessions"}
            </Text>
          </View>
          <View style={[styles.trendCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.trendTitle, { color: theme.colors.textMuted }]}>Baseline sessions</Text>
            <Text style={[styles.trendValue, { color: theme.colors.text }]}>{baseline?.sampleCount ?? 0}</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Subscore trend report</Text>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartLabel, { color: theme.colors.text }]}>Reaction Stability</Text>
          {reactionScoreHistory.length > 1 ? <SparklineChart data={reactionScoreHistory} color={theme.colors.primary} height={92} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.reactionStability.label ?? "Needs more sessions"} across recent sessions.
          </Text>
        </View>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartLabel, { color: theme.colors.text }]}>Attention Control</Text>
          {controlScoreHistory.length > 1 ? <SparklineChart data={controlScoreHistory} color={theme.colors.success} height={92} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.attentionControl.label ?? "Needs more sessions"} across recent sessions.
          </Text>
        </View>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartLabel, { color: theme.colors.text }]}>Sustained Focus</Text>
          {sustainedScoreHistory.length > 1 ? <SparklineChart data={sustainedScoreHistory} color={theme.colors.warning} height={92} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.sustainedFocus.label ?? "Needs more sessions"} across recent sessions.
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Trial-by-trial timing</Text>
        {result?.trialSeries.reactionLatencies.length ? (
          <>
            <Text style={[styles.chartLabel, { color: theme.colors.text }]}>Reaction task</Text>
            <SparklineChart data={result.trialSeries.reactionLatencies} color={theme.colors.primary} height={110} />
          </>
        ) : null}
        {result?.trialSeries.sustainedLatencies.length ? (
          <>
            <Text style={[styles.chartLabel, { color: theme.colors.text }]}>Sustained attention task</Text>
            <SparklineChart data={result.trialSeries.sustainedLatencies} color={theme.colors.warning} height={110} />
          </>
        ) : (
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Complete a session to populate trial-by-trial timing detail.
          </Text>
        )}
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Subscore calculation details</Text>
        {result ? (
          Object.values(result.subscoreDetails).map((detail) => (
            <View key={detail.key} style={[styles.detailCard, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.border }]}>
              <View style={styles.detailHeader}>
                <Text style={[styles.detailTitle, { color: theme.colors.text }]}>{detail.title}</Text>
                <Text style={[styles.detailScore, { color: theme.colors.text }]}>{detail.score}</Text>
              </View>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{detail.whatItMeasures}</Text>
              <Text style={[styles.miniLabel, { color: theme.colors.text }]}>How it was calculated</Text>
              {detail.howCalculated.map((line) => (
                <Text key={line} style={[styles.detailCopy, { color: theme.colors.textMuted }]}>
                  {`\u2022 ${line}`}
                </Text>
              ))}
              <Text style={[styles.miniLabel, { color: theme.colors.text }]}>Measured signals</Text>
              {detail.measuredSignals.slice(0, 3).map((signal) => (
                <View key={`${detail.key}-${signal.feature}`} style={styles.signalRow}>
                  <Text style={[styles.signalLabel, { color: theme.colors.text }]}>{signal.label}</Text>
                  <Text style={[styles.signalValue, { color: theme.colors.textMuted }]}>
                    {formatMetric(signal.value, signal.unit)}
                    {signal.baselineValue !== undefined && signal.baselineValue !== null
                      ? ` vs ${formatMetric(signal.baselineValue, signal.unit)}`
                      : ""}
                  </Text>
                </View>
              ))}
            </View>
          ))
        ) : (
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Complete a session to unlock calculation detail.
          </Text>
        )}
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Contributor breakdown</Text>
        {contributorItems.length ? (
          <>
            <MetricBarChart items={contributorItems} />
            {result?.topContributors.slice(0, 3).map((item) => (
              <View key={`${item.feature}-${item.label}`} style={styles.copyBlock}>
                <Text style={[styles.chartLabel, { color: theme.colors.text }]}>{item.label}</Text>
                <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{item.narrative}</Text>
              </View>
            ))}
          </>
        ) : (
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Complete a session to populate contributor-level detail for this view.
          </Text>
        )}
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.textMuted }]}>Recent sessions</Text>
        {history.length ? (
          history
            .slice()
            .reverse()
            .slice(0, 5)
            .map((item) => (
              <View key={item.sessionId} style={[styles.historyRow, { borderBottomColor: theme.colors.border }]}>
                <View style={styles.historyMeta}>
                  <Text style={[styles.chartLabel, { color: theme.colors.text }]}>{new Date(item.createdAt).toLocaleDateString()}</Text>
                  <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{item.interpretationHeadline ?? "Session summary"}</Text>
                </View>
                <View style={[styles.sessionBadge, { backgroundColor: theme.colors.elevated }]}>
                  <Text style={[styles.sessionBadgeText, { color: theme.colors.text }]}>{item.score}</Text>
                </View>
              </View>
            ))
        ) : (
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Session history will appear here as you build a baseline.
          </Text>
        )}
      </Card>

      <PrimaryButton label="Back to results" onPress={onBack} />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  label: { fontSize: 14, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.8 },
  body: { fontSize: 16, lineHeight: 24 },
  trendRow: { flexDirection: "row", gap: 12 },
  trendCard: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 16, gap: 6 },
  trendTitle: { fontSize: 13, lineHeight: 18, fontWeight: "600" },
  trendValue: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  chartBlock: { gap: 8 },
  chartLabel: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  caption: { fontSize: 14, lineHeight: 21 },
  detailCard: { borderRadius: 20, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 16, gap: 10 },
  detailHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  detailTitle: { fontSize: 18, lineHeight: 24, fontWeight: "700", flex: 1 },
  detailScore: { fontSize: 28, lineHeight: 30, fontWeight: "700" },
  miniLabel: { fontSize: 13, lineHeight: 18, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  detailCopy: { fontSize: 14, lineHeight: 21 },
  signalRow: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  signalLabel: { flex: 1, fontSize: 14, lineHeight: 20, fontWeight: "600" },
  signalValue: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  copyBlock: { gap: 4 },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  historyMeta: { flex: 1, gap: 4 },
  sessionBadge: { minWidth: 56, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 10, alignItems: "center" },
  sessionBadgeText: { fontSize: 18, lineHeight: 22, fontWeight: "700" },
});
