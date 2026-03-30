import type { SessionHistoryItem, SessionHistoryResponse } from "@driveready/contracts";

export const scoreHistory = [66, 71, 74, 69, 76, 79, 78];
export const reactionHistory = [342, 330, 336, 351, 327, 322, 334];
export const attentionHistory = [71, 74, 76, 72, 81, 84, 83];
export const sustainedHistory = [62, 68, 71, 67, 74, 79, 77];

const start = new Date("2026-03-16T13:00:00.000Z").getTime();

export const demoHistoryItems: SessionHistoryItem[] = scoreHistory.map((score, index) => ({
  sessionId: `history-${index + 1}`,
  score,
  riskBand: score >= 82 ? "low" : score >= 62 ? "moderate" : "elevated",
  createdAt: new Date(start + index * 86400000).toISOString(),
  subscores: {
    reactionStability: [64, 69, 73, 68, 75, 77, 74][index],
    attentionControl: attentionHistory[index],
    sustainedFocus: sustainedHistory[index],
  },
  interpretationHeadline:
    index >= 4 ? "Stronger attention-readiness signal" : index === 3 ? "Mixed attention-readiness signal" : "Building baseline signal",
  explanationExcerpt:
    index >= 4
      ? "Reaction timing and inhibition stayed steadier than earlier sessions, with only a modest late-task drop."
      : "Performance was usable for baseline building, with a few signals still more variable than recent sessions.",
  baselineDeltaSummary: {
    overallDeltaPct: index >= 4 ? -4.2 : -11.6,
    comparedToSessions: index,
  },
  signalStability: {
    score: index >= 4 ? 78 : 54 + index * 3,
    label: index >= 4 ? "High signal stability" : index >= 2 ? "Moderate signal stability" : "Limited signal stability",
    level: index >= 4 ? "high" : index >= 2 ? "moderate" : "limited",
    summary:
      "This stability indicator reflects how complete and internally consistent the measured session signals were, plus how mature your baseline is. It is not a probability of real-world driving safety.",
    evidence: [
      `Usable trial coverage stayed solid across ${index + 1} baseline-building sessions.`,
      "Within-session variability gradually tightened over the recent window.",
      `${index} prior sessions were available for baseline context at the time.`,
    ],
  },
  topContributors: [
    {
      feature: index >= 4 ? "gng_hit_rate" : "reaction_cv",
      direction: index >= 4 ? "positive" : "negative",
      impact: index >= 4 ? 0.18 : 0.22,
      label: index >= 4 ? "Go-target accuracy" : "Response timing variability",
      narrative:
        index >= 4
          ? "Go-target accuracy stayed strong compared with your typical control performance."
          : "Response timing varied more than your recent reaction baseline.",
      subscore: index >= 4 ? "attentionControl" : "reactionStability",
      currentValue: index >= 4 ? 0.95 : 0.14,
      baselineValue: index >= 4 ? 0.92 : 0.1,
      deltaPct: index >= 4 ? 3.3 : 40,
      unit: "pct",
    },
  ],
}));

export const demoHistorySummary: SessionHistoryResponse["summary"] = {
  readiness: { direction: "improving", label: "Improving", change: 7.3 },
  reactionStability: { direction: "improving", label: "Improving", change: 8.1 },
  attentionControl: { direction: "stable", label: "Stable", change: 3.6 },
  sustainedFocus: { direction: "improving", label: "Improving", change: 9.2 },
};

export const demoReportSummary: SessionHistoryResponse["reportSummary"] = {
  sessionCount: demoHistoryItems.length,
  averageScore: 73.3,
  latestScore: demoHistoryItems[demoHistoryItems.length - 1]?.score,
  latestRiskBand: demoHistoryItems[demoHistoryItems.length - 1]?.riskBand,
  summaryLines: [
    "Average readiness across the recent window: 73.3.",
    "Current trend: improving.",
    "Latest session signal stability: High signal stability.",
  ],
};
