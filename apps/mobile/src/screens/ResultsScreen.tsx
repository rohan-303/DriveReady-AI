import { useEffect, useRef, useState } from "react";
import { Animated, Easing, StyleSheet, Text, View } from "react-native";
import type { SessionResults } from "@driveready/contracts";
import { Card } from "@/components/Card";
import { MetricBarChart } from "@/components/MetricBarChart";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { SparklineChart } from "@/components/SparklineChart";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

interface ResultsScreenProps {
  onViewInsights?: () => void;
}

function formatSignalValue(value: number, unit?: string) {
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

function trendTone(direction?: string) {
  if (direction === "improving") {
    return "success";
  }
  if (direction === "declining") {
    return "warning";
  }
  return "accent";
}

function contributorTone(result: SessionResults["topContributors"][number]) {
  return result.direction === "positive" ? "success" : "warning";
}

export function ResultsScreen({ onViewInsights }: ResultsScreenProps) {
  const theme = useAppTheme();
  const result = useAppStore((state) => state.latestResult);
  const history = useAppStore((state) => state.history);
  const scoreAnimation = useRef(new Animated.Value(0)).current;
  const contentFade = useRef(new Animated.Value(0)).current;
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (!result) {
      return;
    }

    scoreAnimation.setValue(0);
    contentFade.setValue(0);
    const listener = scoreAnimation.addListener(({ value }) => {
      setDisplayScore(Math.round(value));
    });

    Animated.parallel([
      Animated.timing(scoreAnimation, {
        toValue: result.readinessScore,
        duration: 1100,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.timing(contentFade, {
        toValue: 1,
        duration: 600,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();

    return () => scoreAnimation.removeListener(listener);
  }, [contentFade, result, scoreAnimation]);

  if (!result) {
    return (
      <ScreenShell>
        <Card>
          <Text style={[styles.title, { color: theme.colors.text }]}>Results unavailable</Text>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Complete a readiness check to see your score and structured session interpretation.
          </Text>
        </Card>
      </ScreenShell>
    );
  }

  const scoreHistory = history.map((item) => item.score);
  const subscoreCards = [
    { key: "reactionStability" as const, tone: "accent" as const },
    { key: "attentionControl" as const, tone: "success" as const },
    { key: "sustainedFocus" as const, tone: "warning" as const },
  ];

  return (
    <ScreenShell>
      <Animated.View
        style={{
          opacity: contentFade,
          transform: [
            {
              translateY: contentFade.interpolate({
                inputRange: [0, 1],
                outputRange: [12, 0],
              }),
            },
          ],
        }}
      >
        <Card>
          <View style={styles.heroHeader}>
            <View style={styles.heroCopy}>
              <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Driver Attention Readiness</Text>
              <Text style={[styles.title, { color: theme.colors.text }]}>Today&apos;s pre-drive signal</Text>
              <Text style={[styles.headline, { color: theme.colors.text }]}>{result.interpretation.headline}</Text>
            </View>
            <View style={[styles.scoreHalo, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.border }]}>
              <Text accessibilityLabel={`Readiness score ${displayScore}`} style={[styles.score, { color: theme.colors.text }]}>
                {displayScore}
              </Text>
              <Text style={[styles.scoreLabel, { color: theme.colors.textMuted }]}>out of 100</Text>
            </View>
          </View>
          <View style={styles.metaRow}>
            <Text style={[styles.band, { color: theme.colors.accent }]}>
              {result.riskBand === "low" ? "Low risk band" : result.riskBand === "moderate" ? "Moderate risk band" : "Elevated risk band"}
            </Text>
            <View style={[styles.trendChip, { backgroundColor: theme.colors.elevated }]}>
              <Text style={[styles.trendChipText, { color: theme.colors.text }]}>{result.baselineDeltaSummary.trend.label}</Text>
            </View>
          </View>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>{result.interpretation.summary}</Text>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Grounded interpretation</Text>
          <Text style={[styles.explanation, { color: theme.colors.text }]}>{result.explanation}</Text>
          <View style={styles.evidenceList}>
            {result.interpretation.evidence.map((item) => (
              <View key={item} style={styles.evidenceRow}>
                <View style={[styles.evidenceDot, { backgroundColor: theme.colors.accent }]} />
                <Text style={[styles.evidenceText, { color: theme.colors.textMuted }]}>{item}</Text>
              </View>
            ))}
          </View>
          <Text style={[styles.disclaimer, { color: theme.colors.textMuted }]}>{result.interpretation.disclaimer}</Text>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Signal stability</Text>
          <View style={styles.stabilityHeader}>
            <View style={styles.stabilityCopy}>
              <Text style={[styles.chartTitle, { color: theme.colors.text }]}>{result.signalStability.label}</Text>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>{result.signalStability.summary}</Text>
            </View>
            <View style={[styles.stabilityBadge, { backgroundColor: theme.colors.elevated }]}>
              <Text style={[styles.stabilityScore, { color: theme.colors.text }]}>{result.signalStability.score}</Text>
            </View>
          </View>
          {result.signalStability.evidence.map((item) => (
            <Text key={item} style={[styles.caption, { color: theme.colors.textMuted }]}>
              {`\u2022 ${item}`}
            </Text>
          ))}
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Subscores and how they were derived</Text>
          <MetricBarChart
            items={subscoreCards.map((item) => ({
              label: result.subscoreDetails[item.key].title,
              value: result.subscoreDetails[item.key].score,
              tone: item.tone,
            }))}
          />
          <View style={styles.subscoreGrid}>
            {subscoreCards.map((card) => {
              const detail = result.subscoreDetails[card.key];
              return (
                <View key={detail.key} style={[styles.subscoreCard, { backgroundColor: theme.colors.elevated, borderColor: theme.colors.border }]}>
                  <View style={styles.subscoreHeader}>
                    <Text style={[styles.subscoreTitle, { color: theme.colors.text }]}>{detail.title}</Text>
                    <Text style={[styles.subscoreValue, { color: theme.colors.text }]}>{detail.score}</Text>
                  </View>
                  <Text style={[styles.subscoreMeasure, { color: theme.colors.textMuted }]}>{detail.whatItMeasures}</Text>
                  <Text style={[styles.subscoreCaption, { color: theme.colors.text }]}>What affected it today</Text>
                  {detail.affectedBy.slice(0, 2).map((item) => (
                    <Text key={item} style={[styles.subscoreNote, { color: theme.colors.textMuted }]}>
                      {`\u2022 ${item}`}
                    </Text>
                  ))}
                  <Text style={[styles.subscoreCaption, { color: theme.colors.text }]}>Baseline comparison</Text>
                  <Text style={[styles.subscoreBaseline, { color: theme.colors.textMuted }]}>{detail.baselineComparison}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Trend vs baseline</Text>
          {scoreHistory.length > 1 ? (
            <>
              <SparklineChart data={scoreHistory} color={theme.colors.accent} height={120} />
              <View style={styles.trendSummaryRow}>
                <Text style={[styles.body, { color: theme.colors.textMuted, flex: 1 }]}>
                  {result.baselineDeltaSummary.overallDeltaPct}% versus your recent baseline across {result.baselineDeltaSummary.comparedToSessions} sessions.
                </Text>
                <View
                  style={[
                    styles.trendBadge,
                    {
                      backgroundColor:
                        trendTone(result.baselineDeltaSummary.trend.direction) === "success"
                          ? "rgba(31, 169, 113, 0.14)"
                          : trendTone(result.baselineDeltaSummary.trend.direction) === "warning"
                            ? "rgba(231, 166, 59, 0.16)"
                            : theme.colors.elevated,
                    },
                  ]}
                >
                  <Text style={[styles.trendBadgeText, { color: theme.colors.text }]}>
                    {result.baselineDeltaSummary.trend.label}
                  </Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              Keep building sessions to unlock a stronger personal baseline trend.
            </Text>
          )}
        </Card>

        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Top measured contributors</Text>
          <MetricBarChart
            items={result.topContributors.map((item) => ({
              label: item.label,
              value: Math.min(item.impact * 100, 100),
              tone: contributorTone(item),
            }))}
          />
          <View style={styles.contributorList}>
            {result.topContributors.slice(0, 3).map((item) => (
              <View key={`${item.feature}-${item.label}`} style={[styles.contributorCard, { backgroundColor: theme.colors.elevated }]}>
                <Text style={[styles.contributorTitle, { color: theme.colors.text }]}>{item.label}</Text>
                <Text style={[styles.contributorBody, { color: theme.colors.textMuted }]}>{item.narrative}</Text>
                <Text style={[styles.contributorMeta, { color: theme.colors.textMuted }]}>
                  Current: {item.currentValue !== undefined ? formatSignalValue(item.currentValue, item.unit) : "n/a"}
                  {item.baselineValue !== undefined && item.baselineValue !== null
                    ? ` · Baseline: ${formatSignalValue(item.baselineValue, item.unit)}`
                    : ""}
                  {item.deltaPct !== undefined && item.deltaPct !== null ? ` · Delta: ${item.deltaPct}%` : ""}
                </Text>
              </View>
            ))}
          </View>
        </Card>

        {onViewInsights ? <PrimaryButton label="View detailed insights" onPress={onViewInsights} /> : null}
      </Animated.View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 20 },
  heroCopy: { flex: 1, gap: 8 },
  eyebrow: { fontSize: 13, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase" },
  sectionLabel: { fontSize: 13, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  headline: { fontSize: 20, lineHeight: 27, fontWeight: "600" },
  scoreHalo: {
    width: 126,
    height: 126,
    borderRadius: 36,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  score: { fontSize: 50, fontWeight: "700" },
  scoreLabel: { fontSize: 12, lineHeight: 16, fontWeight: "600" },
  metaRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  band: { fontSize: 18, fontWeight: "700" },
  trendChip: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  trendChipText: { fontSize: 13, lineHeight: 18, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
  explanation: { fontSize: 17, lineHeight: 28, fontWeight: "600" },
  evidenceList: { gap: 10 },
  evidenceRow: { flexDirection: "row", alignItems: "flex-start", gap: 10 },
  evidenceDot: { width: 8, height: 8, borderRadius: 999, marginTop: 8 },
  evidenceText: { flex: 1, fontSize: 15, lineHeight: 22 },
  disclaimer: { fontSize: 13, lineHeight: 18 },
  chartTitle: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  caption: { fontSize: 14, lineHeight: 21 },
  stabilityHeader: { flexDirection: "row", gap: 16, alignItems: "center" },
  stabilityCopy: { flex: 1, gap: 6 },
  stabilityBadge: { minWidth: 74, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 14, alignItems: "center" },
  stabilityScore: { fontSize: 28, lineHeight: 32, fontWeight: "700" },
  subscoreGrid: { gap: 12 },
  subscoreCard: { borderRadius: 22, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 16, gap: 10 },
  subscoreHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  subscoreTitle: { fontSize: 18, lineHeight: 24, fontWeight: "700", flex: 1 },
  subscoreValue: { fontSize: 28, lineHeight: 30, fontWeight: "700" },
  subscoreMeasure: { fontSize: 15, lineHeight: 22 },
  subscoreCaption: { fontSize: 13, lineHeight: 18, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  subscoreNote: { fontSize: 14, lineHeight: 21 },
  subscoreBaseline: { fontSize: 14, lineHeight: 21 },
  trendSummaryRow: { flexDirection: "row", gap: 12, alignItems: "center" },
  trendBadge: { borderRadius: 999, paddingHorizontal: 12, paddingVertical: 10 },
  trendBadgeText: { fontSize: 13, lineHeight: 18, fontWeight: "700" },
  contributorList: { gap: 12 },
  contributorCard: { borderRadius: 20, paddingHorizontal: 16, paddingVertical: 16, gap: 8 },
  contributorTitle: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  contributorBody: { fontSize: 14, lineHeight: 21 },
  contributorMeta: { fontSize: 13, lineHeight: 18, fontWeight: "600" },
});
