import { useState } from 'react';
import { View, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useAuth } from '../../context/AuthContext';
import {
  useActivities,
  useProfile,
  useBadges,
} from '../../hooks/useFitTrack';
import { profilKaydet } from '../../services/firestoreService';
import { COLORS, FONTS } from '../../constants/theme';
import { BADGES } from '../../constants/badges';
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
  Buton,
  Yukleniyor,
} from '../../components/UI';
import HedefGostergesi from '../../components/HedefGostergesi';

const WATER_STEP_ML = 250;
const WATER_GOAL_ML = 2000;

function OzetKutu({ icon, label, value, bg, color }) {
  return (
    <View style={[styles.ozetKutu, { backgroundColor: bg }]}>
      <View style={styles.ozetBaslik}>
        <Ionicons name={icon} size={20} color={color} />
        <Yazi bold style={[styles.ozetEtiket, { color }]}>
          {label}
        </Yazi>
      </View>
      <Yazi bold style={styles.ozetDeger}>
        {value}
      </Yazi>
    </View>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: activities, loading, error } = useActivities();
  const { data: profile } = useProfile();
  const { data: earnedBadges } = useBadges();
  const [waterBusy, setWaterBusy] = useState(false);

  if (loading) {
    return <Yukleniyor />;
  }

  const today = yerelTarih();
  const todayActivities = activities.filter(item => item.date === today);
  const todayTotals = toplamHesapla(todayActivities);
  const dailyGoal = profile?.dailyGoal || 8000;
  const userName = profile?.name || user?.displayName || 'Sporcu';
  const latest = activities[0];

  const todayWaterMl = profile?.waterDate === today ? (profile?.waterMl || 0) : 0;
  const waterGlasses = Math.round(todayWaterMl / WATER_STEP_ML);
  const waterGoalGlasses = Math.round(WATER_GOAL_ML / WATER_STEP_ML);
  const waterPct = Math.min(100, Math.round((todayWaterMl / WATER_GOAL_ML) * 100));
  const waterDone = todayWaterMl >= WATER_GOAL_ML;

  async function updateWater(delta) {
    if (!user?.uid || waterBusy) return;
    const nextMl = Math.max(0, todayWaterMl + delta);
    if (nextMl === todayWaterMl) return;

    setWaterBusy(true);
    try {
      await profilKaydet(user.uid, {
        waterDate: today,
        waterMl: nextMl,
      });
      try {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {
        // Haptics desteklenmeyen cihazlarda sessizce devam et
      }
    } catch {
      Alert.alert('Hata', 'Su tüketimi kaydedilemedi.');
    } finally {
      setWaterBusy(false);
    }
  }

  return (
    <Sayfa>
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Baslik style={{ fontSize: 34 }}>Merhaba, {userName}</Baslik>
          <Yazi style={{ color: COLORS.muted }}>
            Bugünkü tarih: {today}
          </Yazi>
        </View>
        <View style={styles.rozetHap}>
          <Ionicons name="trophy-outline" size={18} color={COLORS.primary} />
          <Yazi bold style={{ color: COLORS.primary, fontSize: 13 }}>
            {earnedBadges.length}/{BADGES.length}
          </Yazi>
        </View>
      </View>

      {error ? (
        <Kart style={{ backgroundColor: COLORS.rose }}>
          <Yazi bold style={{ color: COLORS.danger }}>
            Veri bağlantısı uyarısı
          </Yazi>
          <Yazi style={{ color: COLORS.text, fontSize: 14 }}>
            Firestore verileri alınamadı. Firebase ayarlarınızı kontrol ediniz ({error}).
          </Yazi>
        </Kart>
      ) : null}

      <Kart style={{ alignItems: 'center' }}>
        <Yazi bold style={styles.kartBaslik}>
          Günlük Adım Hedefi
        </Yazi>
        <HedefGostergesi
          steps={todayTotals.steps}
          goal={dailyGoal}
        />
      </Kart>

      <View style={styles.grid}>
        <OzetKutu
          icon="navigate-outline"
          label="Mesafe"
          value={`${todayTotals.distance.toFixed(2)} km`}
          bg={COLORS.blue}
          color={COLORS.secondary}
        />
        <OzetKutu
          icon="time-outline"
          label="Süre"
          value={sureFormatla(todayTotals.duration)}
          bg={COLORS.lavender}
          color={COLORS.primary}
        />
        <OzetKutu
          icon="flame-outline"
          label="Kalori"
          value={`${sayiFormatla(todayTotals.calories)} kcal`}
          bg={COLORS.peach}
          color={COLORS.accent}
        />
        <OzetKutu
          icon="pulse-outline"
          label="Aktivite"
          value={`${todayActivities.length} kayıt`}
          bg={COLORS.rose}
          color={COLORS.accent}
        />
      </View>

      <Kart style={{ backgroundColor: COLORS.blue }}>
        <View style={styles.rowBetween}>
          <View style={styles.ozetBaslik}>
            <Ionicons name="water-outline" size={20} color={COLORS.secondary} />
            <Yazi bold style={styles.kartBaslik}>
              Günlük Su Takibi
            </Yazi>
          </View>
          <Yazi bold style={{ color: waterDone ? COLORS.success : COLORS.secondary, fontSize: 14 }}>
            %{waterPct}
          </Yazi>
        </View>

        <Yazi style={{ fontSize: 14 }}>
          <Yazi bold>{sayiFormatla(todayWaterMl)} / {sayiFormatla(WATER_GOAL_ML)} ml</Yazi> ({waterGlasses} / {waterGoalGlasses} bardak)
        </Yazi>

        <View style={styles.waterTrack}>
          <View
            style={[
              styles.waterFill,
              {
                width: `${waterPct}%`,
                backgroundColor: waterDone ? COLORS.success : COLORS.secondary,
              },
            ]}
          />
        </View>

        {waterDone && (
          <Yazi bold style={{ color: COLORS.success, fontSize: 13 }}>
            Günlük su hedefine ulaşıldı!
          </Yazi>
        )}

        <View style={styles.rowBetween}>
          <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
            Su hatırlatıcısı:{' '}
            <Yazi bold style={{ fontSize: 13, color: profile?.waterReminderEnabled ? COLORS.secondary : COLORS.muted }}>
              {profile?.waterReminderEnabled
                ? `Her ${profile?.waterIntervalHours || 2} saatte bir`
                : 'Kapalı'}
            </Yazi>
          </Yazi>
          <Yazi
            bold
            style={{ fontSize: 13, color: COLORS.secondary }}
            onPress={() => router.push('/profil')}
          >
            Ayarla
          </Yazi>
        </View>

        <View style={styles.buttonRow}>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="-1 Bardak"
              renk={COLORS.surface}
              metinRengi={COLORS.text}
              disabled={waterBusy || todayWaterMl <= 0}
              onPress={() => updateWater(-WATER_STEP_ML)}
            />
          </View>
          <View style={{ flex: 2 }}>
            <Buton
              baslik="+1 Bardak (250 ml)"
              renk={COLORS.secondary}
              disabled={waterBusy}
              onPress={() => updateWater(WATER_STEP_ML)}
            />
          </View>
        </View>
      </Kart>

      <Kart>
        <Yazi bold style={styles.kartBaslik}>
          Hızlı İşlemler
        </Yazi>
        <Buton
          baslik="Yeni Aktivite Başlat"
          onPress={() => router.push('/aktivite')}
          renk={COLORS.accent}
        />
        <View style={styles.buttonRow}>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="İstatistikler"
              onPress={() => router.push('/istatistik')}
              renk={COLORS.secondary}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="Sensörler"
              onPress={() => router.push('/sensorler')}
              renk={COLORS.lavender}
              metinRengi={COLORS.text}
            />
          </View>
        </View>
      </Kart>

      <Kart>
        <View style={styles.rowBetween}>
          <Yazi bold style={styles.kartBaslik}>
            Son Aktivite
          </Yazi>
          <Yazi
            bold
            style={{ color: COLORS.secondary, fontSize: 13 }}
            onPress={() => router.push('/gecmis')}
          >
            Tümünü Gör
          </Yazi>
        </View>

        {latest ? (
          <View style={styles.sonAktivite}>
            <View style={styles.rowBetween}>
              <Yazi bold style={{ color: COLORS.primary, fontSize: 16 }}>
                {latest.type}
              </Yazi>
              <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>
                {latest.date}
              </Yazi>
            </View>
            <Yazi style={{ fontSize: 14 }}>
              {sayiFormatla(latest.steps || 0)} adım • {(latest.distance || 0).toFixed(2)} km • {sureFormatla(latest.duration || 0)} • {latest.calories || 0} kcal
            </Yazi>
          </View>
        ) : (
          <Yazi style={{ color: COLORS.muted }}>
            Henüz kayıtlı aktiviteniz bulunmuyor. İlk aktivitenizi başlatarak İlk Adım rozetini kazanabilirsiniz!
          </Yazi>
        )}
      </Kart>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  rozetHap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.lavender,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  kartBaslik: {
    fontFamily: FONTS.bold,
    fontSize: 17,
    color: COLORS.primary,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  ozetKutu: {
    width: '48%',
    flexGrow: 1,
    borderRadius: 18,
    padding: 14,
    gap: 6,
  },
  ozetBaslik: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ozetEtiket: {
    fontSize: 13,
  },
  ozetDeger: {
    fontSize: 20,
    color: COLORS.text,
  },
  waterTrack: {
    height: 10,
    backgroundColor: COLORS.surface,
    borderRadius: 999,
    overflow: 'hidden',
  },
  waterFill: {
    height: '100%',
    borderRadius: 999,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sonAktivite: {
    backgroundColor: COLORS.background,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
});
