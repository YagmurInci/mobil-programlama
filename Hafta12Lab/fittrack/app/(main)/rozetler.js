import { useState } from 'react';
import { View, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import {
  useBadges,
  useActivities,
} from '../../hooks/useFitTrack';
import { rozetKaydet } from '../../services/firestoreService';
import { anlikBildirim } from '../../services/notificationService';
import { BADGES, kazanilabilirRozetler } from '../../constants/badges';
import { COLORS, FONTS } from '../../constants/theme';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
  Yukleniyor,
} from '../../components/UI';

function formatEarnedDate(earnedAt) {
  if (!earnedAt) return '';
  if (typeof earnedAt.toDate === 'function') {
    return earnedAt.toDate().toLocaleDateString('tr-TR');
  }
  return '';
}

export default function Rozetler() {
  const { user } = useAuth();
  const { data: earnedBadges, loading } = useBadges();
  const { data: activities } = useActivities();
  const [checking, setChecking] = useState(false);

  if (loading) {
    return <Yukleniyor />;
  }

  const earnedMap = new Map(earnedBadges.map(b => [b.id, b]));
  const earnedCount = BADGES.filter(b => earnedMap.has(b.id)).length;
  const pct = Math.round((earnedCount / BADGES.length) * 100);

  async function syncBadges() {
    if (!user?.uid) return;
    setChecking(true);
    try {
      const eligible = kazanilabilirRozetler(activities);
      let newlyEarned = 0;

      for (const badge of eligible) {
        if (!earnedMap.has(badge.id)) {
          const created = await rozetKaydet(user.uid, badge);
          if (created) {
            newlyEarned += 1;
            await anlikBildirim(
              'Yeni bir rozet kazandın!',
              `${badge.name} rozeti başarılarına eklendi.`
            );
          }
        }
      }

      Alert.alert(
        'Rozet Kontrolü',
        newlyEarned > 0
          ? `${newlyEarned} yeni rozet başarılarına eklendi!`
          : 'Tüm hak edilen rozetleriniz zaten güncel.'
      );
    } catch {
      Alert.alert('Hata', 'Rozetler kontrol edilemedi.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <Sayfa>
      <Baslik>Başarı Rozetleri</Baslik>

      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <View style={styles.rowBetween}>
          <Yazi bold style={{ fontSize: 17, color: COLORS.primary }}>
            Kazanılan Rozetler
          </Yazi>
          <Yazi bold style={{ fontSize: 17, color: COLORS.secondary }}>
            {earnedCount} / {BADGES.length} (%{pct})
          </Yazi>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${pct}%` }]} />
        </View>
        <Buton
          baslik={checking ? 'Kontrol Ediliyor...' : 'Rozetleri Kontrol Et'}
          onPress={syncBadges}
          disabled={checking}
          renk={COLORS.secondary}
        />
      </Kart>

      {BADGES.map(badge => {
        const earned = earnedMap.get(badge.id);
        const isEarned = Boolean(earned);
        const dateStr = formatEarnedDate(earned?.earnedAt);

        return (
          <Kart
            key={badge.id}
            style={{
              backgroundColor: isEarned ? COLORS.surface : COLORS.background,
              borderWidth: 1,
              borderColor: isEarned ? COLORS.secondary : COLORS.border,
            }}
          >
            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.iconCircle,
                  { backgroundColor: isEarned ? COLORS.blue : COLORS.lavender },
                ]}
              >
                <Ionicons
                  name={badge.icon}
                  size={28}
                  color={isEarned ? COLORS.secondary : COLORS.muted}
                />
              </View>

              <View style={{ flex: 1, gap: 3 }}>
                <View style={styles.rowBetween}>
                  <Yazi bold style={{ fontSize: 17, color: COLORS.text }}>
                    {badge.name}
                  </Yazi>
                  <View
                    style={[
                      styles.statusPill,
                      { backgroundColor: isEarned ? '#E6F4ED' : COLORS.lavender },
                    ]}
                  >
                    <Yazi
                      bold
                      style={{
                        fontSize: 12,
                        color: isEarned ? COLORS.success : COLORS.muted,
                      }}
                    >
                      {isEarned ? 'Kazanıldı' : 'Kilitli'}
                    </Yazi>
                  </View>
                </View>

                <Yazi style={{ color: COLORS.muted, fontSize: 14 }}>
                  {badge.description}
                </Yazi>

                {isEarned && dateStr ? (
                  <Yazi style={{ color: COLORS.success, fontSize: 12 }}>
                    Kazanılma tarihi: {dateStr}
                  </Yazi>
                ) : null}
              </View>
            </View>
          </Kart>
        );
      })}
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  progressTrack: {
    height: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 999,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.secondary,
    borderRadius: 999,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
});
