import { useEffect } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useTaskEngine } from "@/features/tasks/useTaskEngine";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

interface TestFlowScreenProps {
  onFinished: () => void;
}

export function TestFlowScreen({ onFinished }: TestFlowScreenProps) {
  const theme = useAppTheme();
  const activeSessionId = useAppStore((state) => state.activeSessionId);
  const beginSession = useAppStore((state) => state.beginSession);
  const lastError = useAppStore((state) => state.lastError);
  const clearError = useAppStore((state) => state.clearError);
  const stageEvents = useAppStore((state) => state.stageEvents);
  const engine = useTaskEngine();

  useEffect(() => {
    if (!activeSessionId) {
      beginSession().catch(() => undefined);
    }
  }, [activeSessionId, beginSession]);

  useEffect(() => {
    if (engine.isFinished) {
      stageEvents(engine.taskEvents);
    }
  }, [engine.isFinished, engine.taskEvents, stageEvents]);

  if (!engine.task) {
    return null;
  }

  if (!activeSessionId) {
    return (
      <ScreenShell>
        <Card>
          <ActivityIndicator size="large" color={theme.colors.accent} />
          <Text style={[styles.title, { color: theme.colors.text }]}>Preparing your session</Text>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Creating a secure session and readying the task engine.
          </Text>
        </Card>
      </ScreenShell>
    );
  }

  if (engine.isFinished) {
    return (
      <ScreenShell>
        <Card>
          <Text style={[styles.title, { color: theme.colors.text }]}>Session complete</Text>
          <Text style={[styles.body, { color: theme.colors.textMuted }]}>
            Your task events have been captured and are ready for structured analysis.
          </Text>
          {lastError ? <Text style={[styles.error, { color: theme.colors.risk }]}>{lastError}</Text> : null}
          <PrimaryButton label="Process results" onPress={onFinished} />
        </Card>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell>
      <Card>
        <Text style={[styles.eyebrow, { color: theme.colors.accent }]}>Task {engine.taskIndex + 1} of 3</Text>
        <Text style={[styles.title, { color: theme.colors.text }]}>{engine.task.title}</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>{engine.task.subtitle}</Text>
        {lastError ? (
          <Pressable onPress={clearError} style={[styles.inlineNotice, { backgroundColor: theme.colors.elevated }]}>
            <Text style={[styles.noticeText, { color: theme.colors.risk }]}>Connection issue detected. Demo-safe fallback is ready if needed.</Text>
          </Pressable>
        ) : null}
        {engine.phase === "intro" ? (
          <PrimaryButton label="Begin task" onPress={engine.startTask} />
        ) : (
          <>
            <View style={[styles.progressTrack, { backgroundColor: theme.colors.elevated }]}>
              <View
                style={[
                  styles.progressValue,
                  { backgroundColor: theme.colors.accent, width: `${Math.max(engine.progress * 100, 8)}%` },
                ]}
              />
            </View>
            <Pressable
              onPress={engine.handlePress}
              accessibilityLabel="Task response area"
              style={[
                styles.target,
                {
                  backgroundColor: engine.visibleStimulus ? theme.colors.accent : theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
            >
              <Text style={[styles.targetLabel, { color: engine.visibleStimulus ? theme.colors.background : theme.colors.textMuted }]}>
                {engine.visibleStimulus ? engine.trial?.stimulusType : "Wait"}
              </Text>
            </Pressable>
            {engine.phase === "stimulus" && engine.trial?.expectedResponse === false ? (
              <PrimaryButton label="Hold response" onPress={engine.skipNoGo} />
            ) : null}
          </>
        )}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: { fontSize: 14, fontWeight: "700", textTransform: "uppercase", letterSpacing: 1 },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
  progressTrack: { height: 8, borderRadius: 999, overflow: "hidden" },
  progressValue: { height: "100%", borderRadius: 999 },
  target: {
    minHeight: 280,
    borderWidth: 1,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  targetLabel: { fontSize: 20, fontWeight: "700", textTransform: "capitalize" },
  inlineNotice: { borderRadius: 16, paddingHorizontal: 14, paddingVertical: 12 },
  noticeText: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  error: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
});
