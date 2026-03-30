import { View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";

interface SparklineChartProps {
  data: number[];
  color: string;
  width?: number;
  height?: number;
  showDots?: boolean;
}

export function SparklineChart({
  data,
  color,
  width = 280,
  height = 96,
  showDots = true,
}: SparklineChartProps) {
  if (data.length === 0) {
    return <View style={{ height, width }} />;
  }
  const gradientId = `sparkFill-${color.replace(/[^a-zA-Z0-9]/g, "")}-${width}-${height}-${data.length}`;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const spread = max - min || 1;

  const coordinates = data.map((value, index) => {
    const x = (index / Math.max(data.length - 1, 1)) * width;
    const y = height - ((value - min) / spread) * height;
    return { x, y };
  });
  const linePath = coordinates.map(({ x, y }, index) => `${index === 0 ? "M" : "L"} ${x} ${y}`).join(" ");
  const areaPath = `${linePath} L ${width} ${height} L 0 ${height} Z`;
  const finalPoint = coordinates[coordinates.length - 1];

  return (
    <Svg width={width} height={height + 8}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={color} stopOpacity="0.24" />
          <Stop offset="1" stopColor={color} stopOpacity="0.02" />
        </LinearGradient>
      </Defs>
      <Path d={areaPath} fill={`url(#${gradientId})`} />
      <Path d={linePath} stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {showDots
        ? coordinates.map((point, index) => (
            <Circle key={`${point.x}-${point.y}-${index}`} cx={point.x} cy={point.y} r={2.5} fill={color} opacity={0.45} />
          ))
        : null}
      <Circle cx={finalPoint.x} cy={finalPoint.y} r={4.5} fill={color} />
    </Svg>
  );
}
