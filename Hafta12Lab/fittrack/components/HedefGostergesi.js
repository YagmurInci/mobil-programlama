import { View, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS, FONTS } from '../constants/theme';
import { sayiFormatla } from '../utils/calculations';
import { Yazi } from './UI';

export default function HedefGostergesi({
  steps = 0,
  goal = 8000,
  size = 176,
}) {
  const safeGoal = Math.max(1, Number(goal) || 8000);
  const safeSteps = Math.max(0, Number(steps) || 0);
  const ratio = Math.min(1, safeSteps / safeGoal);
  const percent = Math.round((safeSteps / safeGoal) * 100);
  const completed = safeSteps >= safeGoal;

  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - ratio);
  const remaining = Math.max(0, safeGoal - safeSteps);

  return (
    <View
      style={styles.container}
      accessible
      accessibilityLabel={`Günlük adım hedefi: ${safeGoal} adımdan ${safeSteps} adım tamamlandı, yüzde ${percent}`}
    >
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={COLORS.lavender}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={completed ? COLORS.success : COLORS.secondary}
            strokeWidth={strokeWidth}
            fill="none"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>

        <View style={styles.center}>
          <Yazi bold style={[styles.percent, completed && { color: COLORS.success }]}>
            %{percent}
          </Yazi>
          <Yazi bold style={styles.steps}>
            {sayiFormatla(safeSteps)}
          </Yazi>
          <Yazi style={styles.goal}>
            / {sayiFormatla(safeGoal)} adım
          </Yazi>
        </View>
      </View>

      <View
        style={[
          styles.badge,
          { backgroundColor: completed ? '#E6F4ED' : COLORS.blue },
        ]}
      >
        <Yazi
          bold
          style={{
            color: completed ? COLORS.success : COLORS.secondary,
            fontSize: 13,
          }}
        >
          {completed
            ? 'Günlük hedef tamamlandı!'
            : `Hedefe ${sayiFormatla(remaining)} adım kaldı`}
        </Yazi>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 12,
  },
  center: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  percent: {
    fontSize: 14,
    color: COLORS.secondary,
  },
  steps: {
    fontFamily: FONTS.bold,
    fontSize: 26,
    color: COLORS.text,
    lineHeight: 32,
  },
  goal: {
    fontSize: 13,
    color: COLORS.muted,
  },
  badge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
  },
});
