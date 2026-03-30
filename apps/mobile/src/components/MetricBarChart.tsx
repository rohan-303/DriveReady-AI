import { StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@/theme/ThemeProvider";

interface MetricBarItem {
  label: string;
  value: number;
  tone?: "accent" | "success" | "warning" | "risk";
}

interface MetricBarChartProps {
  items: MetricBarItem[];
}

export function MetricBarChart({ items }: MetricBarChartProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      {items.map((item) => {
        const color =
          item.tone === "success"
            ? theme.colors.success
            : item.tone === "warning"
              ? theme.colors.warning
              : item.tone === "risk"
                ? theme.colors.risk
                : theme.colors.accent;

        return (
          <View key={item.label} style={styles.row}>
            <View style={styles.header}>
              <Text style={[styles.label, { color: theme.colors.text }]}>{item.label}</Text>
              <Text style={[styles.value, { color: theme.colors.textMuted }]}>{Math.round(item.value)}</Text>
            </View>
            <View style={[styles.track, { backgroundColor: theme.colors.elevated }]}>
              <View
                style={[
                  styles.fill,
                  {
                    backgroundColor: color,
                    width: `${Math.max(6, Math.min(item.value, 100))}%`,
                  },
                ]}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 14 },
  row: { gap: 8 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  label: { fontSize: 14, lineHeight: 20, fontWeight: "600" },
  value: { fontSize: 14, lineHeight: 20, fontWeight: "700" },
  track: { height: 10, borderRadius: 999, overflow: "hidden" },
  fill: { height: "100%", borderRadius: 999 },
});
