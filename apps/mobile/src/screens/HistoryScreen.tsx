import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { MetricBarChart } from "@/components/MetricBarChart";
import { ScreenShell } from "@/components/ScreenShell";
import { SparklineChart } from "@/components/SparklineChart";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

export function HistoryScreen() {
  const theme = useAppTheme();
  const history = useAppStore((state) => state.history);
  const historySummary = useAppStore((state) => state.historySummary);
  const reportSummary = useAppStore((state) => state.reportSummary);
  const [selectedSessionId, setSelectedSessionId] = useState<string | undefined>(undefined);
  const scores = history.map((item) => item.score);
  const reactionScores = history.map((item) => item.subscores.reactionStability);
  const controlScores = history.map((item) => item.subscores.attentionControl);
  const sustainedScores = history.map((item) => item.subscores.sustainedFocus);

  const selectedSession = useMemo(() => {
    const fallback = history.at(-1);
    return history.find((item) => item.sessionId === selectedSessionId) ?? fallback;
  }, [history, selectedSessionId]);

  return (
    <ScreenShell>
      <Card>
        <Text style={[styles.title, { color: theme.colors.text }]}>Readiness history</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Review overall trend status, compare sessions, and open a report-style detail summary for any recorded session.
        </Text>
      </Card>

      <Card>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Report summary</Text>
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
              {reportSummary?.averageScore ?? 0}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>Average score</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
              {reportSummary?.latestScore ?? 0}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>Latest score</Text>
          </View>
        </View>
        <View style={styles.reportCopy}>
          {(reportSummary?.summaryLines ?? ["Complete more sessions to generate a report summary."]).map((line) => (
            <Text key={line} style={[styles.caption, { color: theme.colors.textMuted }]}>
              {`\u2022 ${line}`}
            </Text>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Overall readiness</Text>
        {scores.length > 1 ? <SparklineChart data={scores} color={theme.colors.accent} height={126} /> : null}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>
              {historySummary?.readiness.label ?? "Needs more sessions"}
            </Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>Trend summary</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.summaryValue, { color: theme.colors.text }]}>{history.length}</Text>
            <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>Completed sessions</Text>
          </View>
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Subscore trends</Text>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Reaction Stability</Text>
          {reactionScores.length > 1 ? <SparklineChart data={reactionScores} color={theme.colors.primary} height={94} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.reactionStability.label ?? "Needs more sessions"}
          </Text>
        </View>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Attention Control</Text>
          {controlScores.length > 1 ? <SparklineChart data={controlScores} color={theme.colors.success} height={94} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.attentionControl.label ?? "Needs more sessions"}
          </Text>
        </View>
        <View style={styles.chartBlock}>
          <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Sustained Focus</Text>
          {sustainedScores.length > 1 ? <SparklineChart data={sustainedScores} color={theme.colors.warning} height={94} /> : null}
          <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
            {historySummary?.sustainedFocus.label ?? "Needs more sessions"}
          </Text>
        </View>
      </Card>

      <Card>
        <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Session comparison</Text>
        {history.length ? (
          history
            .slice()
            .reverse()
            .map((item) => {
              const isSelected = item.sessionId === selectedSession?.sessionId;
              return (
                <Pressable
                  key={item.sessionId}
                  onPress={() => setSelectedSessionId(item.sessionId)}
                  style={[
                    styles.row,
                    {
                      borderBottomColor: theme.colors.border,
                      backgroundColor: isSelected ? theme.colors.elevated : "transparent",
                    },
                  ]}
                >
                  <View style={styles.rowCopy}>
                    <Text style={[styles.rowDate, { color: theme.colors.text }]}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                    <Text style={[styles.rowHeadline, { color: theme.colors.textMuted }]}>
                      {item.interpretationHeadline ?? "Session completed"}
                    </Text>
                    {item.signalStability ? (
                      <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
                        {item.signalStability.label}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.rowMetrics}>
                    <View style={[styles.scorePill, { backgroundColor: theme.colors.surface }]}>
                      <Text style={[styles.scorePillText, { color: theme.colors.text }]}>{item.score}</Text>
                    </View>
                    <Text style={[styles.bandLabel, { color: theme.colors.textMuted }]}>{item.riskBand}</Text>
                  </View>
                </Pressable>
              );
            })
        ) : (
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Complete a few sessions to unlock longitudinal reporting.
          </Text>
        )}
      </Card>

      {selectedSession ? (
        <Card>
          <Text style={[styles.sectionLabel, { color: theme.colors.textMuted }]}>Selected session detail</Text>
          <View style={styles.detailHero}>
            <View>
              <Text style={[styles.chartTitle, { color: theme.colors.text }]}>
                {new Date(selectedSession.createdAt).toLocaleDateString()}
              </Text>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
                {selectedSession.interpretationHeadline ?? "Session summary"}
              </Text>
            </View>
            <View style={[styles.detailScore, { backgroundColor: theme.colors.elevated }]}>
              <Text style={[styles.detailScoreValue, { color: theme.colors.text }]}>{selectedSession.score}</Text>
              <Text style={[styles.summaryLabel, { color: theme.colors.textMuted }]}>{selectedSession.riskBand}</Text>
            </View>
          </View>

          <MetricBarChart
            items={[
              { label: "Reaction Stability", value: selectedSession.subscores.reactionStability, tone: "accent" },
              { label: "Attention Control", value: selectedSession.subscores.attentionControl, tone: "success" },
              { label: "Sustained Focus", value: selectedSession.subscores.sustainedFocus, tone: "warning" },
            ]}
          />

          {selectedSession.explanationExcerpt ? (
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>{selectedSession.explanationExcerpt}</Text>
          ) : null}

          <View style={styles.detailGrid}>
            <View style={[styles.detailCard, { backgroundColor: theme.colors.elevated }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>Baseline comparison</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>
                {selectedSession.baselineDeltaSummary?.overallDeltaPct ?? 0}%
              </Text>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
                Compared to {selectedSession.baselineDeltaSummary?.comparedToSessions ?? 0} prior sessions
              </Text>
            </View>
            <View style={[styles.detailCard, { backgroundColor: theme.colors.elevated }]}>
              <Text style={[styles.detailLabel, { color: theme.colors.textMuted }]}>Signal stability</Text>
              <Text style={[styles.detailValue, { color: theme.colors.text }]}>
                {selectedSession.signalStability?.score ?? 0}
              </Text>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
                {selectedSession.signalStability?.label ?? "Unavailable"}
              </Text>
            </View>
          </View>

          {selectedSession.signalStability ? (
            <View style={styles.reportCopy}>
              <Text style={[styles.chartTitle, { color: theme.colors.text }]}>What signal stability means</Text>
              <Text style={[styles.caption, { color: theme.colors.textMuted }]}>
                {selectedSession.signalStability.summary}
              </Text>
              {selectedSession.signalStability.evidence.map((line) => (
                <Text key={line} style={[styles.caption, { color: theme.colors.textMuted }]}>
                  {`\u2022 ${line}`}
                </Text>
              ))}
            </View>
          ) : null}

          <View style={styles.reportCopy}>
            <Text style={[styles.chartTitle, { color: theme.colors.text }]}>Contributor evidence</Text>
            {selectedSession.topContributors.map((item) => (
              <Text key={`${selectedSession.sessionId}-${item.feature}`} style={[styles.caption, { color: theme.colors.textMuted }]}>
                {`\u2022 ${item.label}: ${item.narrative ?? item.label}`}
              </Text>
            ))}
          </View>
        </Card>
      ) : null}
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
  sectionLabel: { fontSize: 13, fontWeight: "700", letterSpacing: 0.8, textTransform: "uppercase" },
  summaryRow: { flexDirection: "row", gap: 12 },
  summaryCard: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 16, gap: 6 },
  summaryValue: { fontSize: 22, lineHeight: 28, fontWeight: "700" },
  summaryLabel: { fontSize: 13, lineHeight: 18, fontWeight: "600" },
  chartBlock: { gap: 8 },
  chartTitle: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  caption: { fontSize: 14, lineHeight: 21 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 12,
    borderRadius: 18,
    paddingHorizontal: 12,
  },
  rowCopy: { flex: 1, gap: 4 },
  rowDate: { fontSize: 16, lineHeight: 22, fontWeight: "700" },
  rowHeadline: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  rowMetrics: { alignItems: "flex-end", gap: 6 },
  scorePill: { borderRadius: 16, minWidth: 58, paddingHorizontal: 12, paddingVertical: 10, alignItems: "center" },
  scorePillText: { fontSize: 18, lineHeight: 22, fontWeight: "700" },
  bandLabel: { fontSize: 12, lineHeight: 16, fontWeight: "700", textTransform: "capitalize" },
  detailHero: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  detailScore: { borderRadius: 20, paddingHorizontal: 18, paddingVertical: 16, alignItems: "center", minWidth: 88 },
  detailScoreValue: { fontSize: 32, lineHeight: 36, fontWeight: "700" },
  detailGrid: { flexDirection: "row", gap: 12 },
  detailCard: { flex: 1, borderRadius: 20, paddingHorizontal: 16, paddingVertical: 16, gap: 6 },
  detailLabel: { fontSize: 13, lineHeight: 18, fontWeight: "700", textTransform: "uppercase", letterSpacing: 0.6 },
  detailValue: { fontSize: 24, lineHeight: 28, fontWeight: "700" },
  reportCopy: { gap: 6 },
});
