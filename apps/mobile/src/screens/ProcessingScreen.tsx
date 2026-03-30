import { useEffect, useRef } from "react";
import { ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { PrimaryButton } from "@/components/PrimaryButton";
import { ScreenShell } from "@/components/ScreenShell";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

interface ProcessingScreenProps {
  onDone: () => void;
}

export function ProcessingScreen({ onDone }: ProcessingScreenProps) {
  const theme = useAppTheme();
  const isProcessing = useAppStore((state) => state.isProcessing);
  const lastError = useAppStore((state) => state.lastError);
  const processSession = useAppStore((state) => state.processSession);
  const clearError = useAppStore((state) => state.clearError);
  const pulse = useRef(new Animated.Value(0)).current;
  const didStart = useRef(false);

  useEffect(() => {
    if (didStart.current) {
      return;
    }
    didStart.current = true;
    processSession()
      .then(() => {
        onDone();
      })
      .catch(() => undefined);
  }, [onDone, processSession]);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, easing: Easing.in(Easing.quad), useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  return (
    <ScreenShell>
      <Card>
        <Animated.View
          style={[
            styles.pulseShell,
            {
              backgroundColor: theme.colors.elevated,
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1.02] }) }],
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.74, 1] }),
            },
          ]}
        >
          <ActivityIndicator size="large" color={theme.colors.accent} />
        </Animated.View>
        <Text style={[styles.title, { color: theme.colors.text }]}>Analyzing your session</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Comparing timing, accuracy, and inhibition patterns with your recent baseline and structured readiness model.
        </Text>
        <View style={styles.statusList}>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.accent }]} />
            <Text style={[styles.statusItem, { color: theme.colors.textMuted }]}>Capturing behavioral features</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.info }]} />
            <Text style={[styles.statusItem, { color: theme.colors.textMuted }]}>Comparing with personal baseline</Text>
          </View>
          <View style={styles.statusRow}>
            <View style={[styles.dot, { backgroundColor: theme.colors.success }]} />
            <Text style={[styles.statusItem, { color: theme.colors.textMuted }]}>Preparing explanation layer</Text>
          </View>
        </View>
        {lastError ? <Text style={[styles.error, { color: theme.colors.risk }]}>{lastError}</Text> : null}
        {!isProcessing && lastError ? (
          <PrimaryButton
            label="Try analysis again"
            onPress={() => {
              clearError();
              processSession().then(onDone).catch(() => undefined);
            }}
          />
        ) : null}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  pulseShell: {
    width: 88,
    height: 88,
    borderRadius: 28,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 26, lineHeight: 32, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
  statusList: { gap: 8 },
  statusRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  dot: { width: 8, height: 8, borderRadius: 999 },
  statusItem: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  error: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
});
