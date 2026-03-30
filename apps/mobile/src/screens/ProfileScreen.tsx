import { StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "@/components/Card";
import { ScreenShell } from "@/components/ScreenShell";
import { useAppStore } from "@/store/appStore";
import { useAppTheme } from "@/theme/ThemeProvider";

export function ProfileScreen() {
  const theme = useAppTheme();
  const demoMode = useAppStore((state) => state.demoMode);
  const setDemoMode = useAppStore((state) => state.setDemoMode);

  return (
    <ScreenShell>
      <Card>
        <Text style={[styles.title, { color: theme.colors.text }]}>Privacy and settings</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          Manage preferences, baseline behavior, and disclosure settings with privacy-respecting defaults.
        </Text>
      </Card>

      <Card>
        <View style={styles.row}>
          <View style={styles.copy}>
            <Text style={[styles.label, { color: theme.colors.text }]}>Demo mode</Text>
            <Text style={[styles.body, { color: theme.colors.textMuted }]}>
              Use seeded sessions and local result rendering for development and stakeholder demos.
            </Text>
          </View>
          <Switch value={demoMode} onValueChange={setDemoMode} />
        </View>
      </Card>

      <Card>
        <Text style={[styles.label, { color: theme.colors.text }]}>Product boundary</Text>
        <Text style={[styles.body, { color: theme.colors.textMuted }]}>
          This system estimates attention-related readiness indicators from short cognitive tasks. It does not determine legal driving fitness, diagnose medical conditions, or replace professional assessment.
        </Text>
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: 16, alignItems: "center" },
  copy: { flex: 1, gap: 8 },
  title: { fontSize: 28, lineHeight: 34, fontWeight: "700" },
  label: { fontSize: 16, fontWeight: "700" },
  body: { fontSize: 16, lineHeight: 24 },
});
