import { useState, useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Svg, { G, Rect, Line, Text as SvgText } from 'react-native-svg';

import { useActivities } from '../../hooks/useFitTrack';
import { COLORS, FONTS } from '../../constants/theme';
import {
  yerelTarih,
  sureFormatla,
  sayiFormatla,
  toplamHesapla,
} from '../../utils/calculations';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Yukleniyor,
} from '../../components/UI';

const PERIODS = [
  { key: 'daily', label: 'Günlük' },
  { key: 'weekly', label: 'Haftalık' },
  { key: 'monthly', label: 'Aylık' },
];

const METRICS = [
  { key: 'steps', label: 'Adım', color: COLORS.secondary },
  { key: 'distance', label: 'Mesafe (km)', color: COLORS.accent },
  { key: 'calories', label: 'Kalori', color: COLORS.primary },
];

function getRecentDays(count = 7) {
  const days = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = yerelTarih(d);
    days.push({
      key,
      label: `${key.slice(8, 10)}.${key.slice(5, 7)}`,
    });
  }
  return days;
}

function getRecentWeeks(count = 4) {
  const weeks = [];
  for (let w = count - 1; w >= 0; w--) {
    const end = new Date();
    end.setDate(end.getDate() - w * 7);
    const start = new Date(end);
    start.setDate(start.getDate() - 6);
    weeks.push({
      start: yerelTarih(start),
      end: yerelTarih(end),
      label: w === 0 ? 'Bu Hf' : `${w}H Önce`,
    });
  }
  return weeks;
}

function getRecentMonths(count = 6) {
  const months = [];
  const names = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const now = new Date();
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    months.push({
      ym,
      label: names[d.getMonth()],
    });
  }
  return months;
}

export default function Istatistik() {
  const { data: activities, loading } = useActivities();
  const [period, setPeriod] = useState('daily');
  const [metric, setMetric] = useState('steps');

  const chartData = useMemo(() => {
    if (period === 'daily') {
      return getRecentDays(7).map(day => {
        const items = activities.filter(a => a.date === day.key);
        const totals = toplamHesapla(items);
        return { label: day.label, ...totals };
      });
    }

    if (period === 'weekly') {
      return getRecentWeeks(4).map(week => {
        const items = activities.filter(
          a => a.date && a.date >= week.start && a.date <= week.end
        );
        const totals = toplamHesapla(items);
        return { label: week.label, ...totals };
      });
    }

    return getRecentMonths(6).map(month => {
      const items = activities.filter(a => a.date && a.date.startsWith(month.ym));
      const totals = toplamHesapla(items);
      return { label: month.label, ...totals };
    });
  }, [activities, period]);

  if (loading) {
    return <Yukleniyor />;
  }

  const allTotals = toplamHesapla(activities);
  const activeMetric = METRICS.find(m => m.key === metric) || METRICS[0];
  const values = chartData.map(d => Number(d[metric] || 0));
  const maxVal = Math.max(1, ...values);

  const svgWidth = 320;
  const svgHeight = 190;
  const chartBottom = 152;
  const chartTop = 26;
  const usableHeight = chartBottom - chartTop;
  const barStep = svgWidth / Math.max(1, chartData.length);
  const barWidth = Math.min(34, barStep * 0.56);

  const typeCounts = ['Yürüyüş', 'Koşu', 'Bisiklet'].map(t => {
    const list = activities.filter(a => a.type === t);
    const tot = toplamHesapla(list);
    return {
      type: t,
      count: list.length,
      distance: tot.distance,
    };
  });

  return (
    <Sayfa>
      <Baslik>İstatistikler</Baslik>

      <View style={styles.chipRow}>
        {PERIODS.map(p => {
          const active = period === p.key;
          return (
            <Pressable
              key={p.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setPeriod(p.key)}
              style={[styles.chip, active && styles.chipActive]}
            >
              <Yazi bold style={{ color: active ? COLORS.white : COLORS.text, fontSize: 13 }}>
                {p.label}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.chipRow}>
        {METRICS.map(m => {
          const active = metric === m.key;
          return (
            <Pressable
              key={m.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setMetric(m.key)}
              style={[
                styles.chip,
                active && { backgroundColor: m.color, borderColor: m.color },
              ]}
            >
              <Yazi bold style={{ color: active ? COLORS.white : COLORS.text, fontSize: 13 }}>
                {m.label}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>
          {PERIODS.find(p => p.key === period)?.label} {activeMetric.label} Grafiği
        </Yazi>

        <View style={{ alignItems: 'center' }}>
          <Svg width="100%" height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
            <Line
              x1="8"
              y1={chartBottom}
              x2={svgWidth - 8}
              y2={chartBottom}
              stroke={COLORS.border}
              strokeWidth="1.5"
            />
            {chartData.map((item, index) => {
              const val = Number(item[metric] || 0);
              const barH = val > 0 ? Math.max(6, (val / maxVal) * usableHeight) : 2;
              const x = index * barStep + (barStep - barWidth) / 2;
              const y = chartBottom - barH;
              const valueLabel = metric === 'distance'
                ? val.toFixed(1)
                : String(Math.round(val));

              return (
                <G key={item.label}>
                  <SvgText
                    x={x + barWidth / 2}
                    y={y - 6}
                    fontSize="10"
                    fill={COLORS.text}
                    textAnchor="middle"
                  >
                    {valueLabel}
                  </SvgText>
                  <Rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx={6}
                    fill={val > 0 ? activeMetric.color : COLORS.lavender}
                  />
                  <SvgText
                    x={x + barWidth / 2}
                    y={chartBottom + 18}
                    fontSize="11"
                    fill={COLORS.muted}
                    textAnchor="middle"
                  >
                    {item.label}
                  </SvgText>
                </G>
              );
            })}
          </Svg>
        </View>
      </Kart>

      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <Yazi bold style={styles.sectionTitle}>
          Genel Toplam ({activities.length} aktivite)
        </Yazi>
        <View style={styles.totalGrid}>
          <View style={styles.totalItem}>
            <Yazi style={styles.totalLabel}>Toplam Adım</Yazi>
            <Yazi bold style={styles.totalVal}>{sayiFormatla(allTotals.steps)}</Yazi>
          </View>
          <View style={styles.totalItem}>
            <Yazi style={styles.totalLabel}>Toplam Mesafe</Yazi>
            <Yazi bold style={styles.totalVal}>{allTotals.distance.toFixed(2)} km</Yazi>
          </View>
          <View style={styles.totalItem}>
            <Yazi style={styles.totalLabel}>Toplam Süre</Yazi>
            <Yazi bold style={styles.totalVal}>{sureFormatla(allTotals.duration)}</Yazi>
          </View>
          <View style={styles.totalItem}>
            <Yazi style={styles.totalLabel}>Toplam Kalori</Yazi>
            <Yazi bold style={styles.totalVal}>{sayiFormatla(allTotals.calories)} kcal</Yazi>
          </View>
        </View>
      </Kart>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Aktivite Türü Dağılımı</Yazi>
        {typeCounts.map(tc => {
          const pct = activities.length > 0
            ? Math.round((tc.count / activities.length) * 100)
            : 0;
          return (
            <View key={tc.type} style={{ gap: 4 }}>
              <View style={styles.rowBetween}>
                <Yazi bold>{tc.type}</Yazi>
                <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>
                  {tc.count} kayıt (%{pct}) • {tc.distance.toFixed(2)} km
                </Yazi>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
              </View>
            </View>
          );
        })}
      </Kart>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    minHeight: 42,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primary,
  },
  totalGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  totalItem: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 12,
  },
  totalLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },
  totalVal: {
    fontSize: 17,
    color: COLORS.text,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.lavender,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 999,
  },
});
