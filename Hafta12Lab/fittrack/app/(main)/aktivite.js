import { useState } from 'react';
import { View, Pressable, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { useAuth } from '../../context/AuthContext';
import {
  useActivities,
  useProfile,
  useBadges,
} from '../../hooks/useFitTrack';
import { useWorkout } from '../../hooks/useWorkout';
import {
  aktiviteEkle,
  rozetKaydet,
} from '../../services/firestoreService';
import { anlikBildirim } from '../../services/notificationService';
import { kazanilabilirRozetler } from '../../constants/badges';
import { COLORS, FONTS } from '../../constants/theme';
import {
  yerelTarih,
  sureFormatla,
  sayiFormatla,
  adimMesafesi,
  hizHesapla,
  kaloriHesapla,
} from '../../utils/calculations';
import {
  Sayfa,
  Baslik,
  Yazi,
  Alan,
  Kart,
  Buton,
} from '../../components/UI';
import RotaHaritasi from '../../components/RotaHaritasi';

const ACTIVITY_TYPES = [
  { key: 'Yürüyüş', icon: 'walk-outline' },
  { key: 'Koşu', icon: 'fitness-outline' },
  { key: 'Bisiklet', icon: 'bicycle-outline' },
];

export default function Aktivite() {
  const { user } = useAuth();
  const { data: activities } = useActivities();
  const { data: profile } = useProfile();
  const { data: earnedBadges } = useBadges();

  const workout = useWorkout();

  const [type, setType] = useState('Yürüyüş');
  const [saving, setSaving] = useState(false);

  // Tamamlandı ekranında veya manuel girişte kullanılacak alanlar
  const [manualSteps, setManualSteps] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [manualMinutes, setManualMinutes] = useState('');
  const [manualDate, setManualDate] = useState(yerelTarih());

  const lockedType = workout.status === 'running' || workout.status === 'paused';

  async function triggerHaptic(kind = 'light') {
    try {
      if (kind === 'success') {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      }
    } catch {
      // Haptics desteklenmeyen cihazlarda sessizce devam et
    }
  }

  function handleStart() {
    triggerHaptic();
    workout.start(type);
  }

  function handlePause() {
    triggerHaptic();
    workout.pause();
  }

  function handleFinish() {
    triggerHaptic();
    setManualSteps(workout.steps > 0 ? String(workout.steps) : '');
    setManualDistance(workout.distance > 0 ? workout.distance.toFixed(2) : '');
    workout.finish();
  }

  function handleReset() {
    setManualSteps('');
    setManualDistance('');
    setManualMinutes('');
    setManualDate(yerelTarih());
    workout.reset();
  }

  function handleManualMode() {
    setManualSteps('');
    setManualDistance('');
    setManualMinutes('30');
    setManualDate(yerelTarih());
    workout.manual();
  }

  async function checkGoalAndBadges(savedActivity) {
    const uid = user?.uid;
    if (!uid) return;

    const goal = savedActivity.goalAtSave || 8000;
    const prevTodaySteps = activities
      .filter(a => a.date === savedActivity.date)
      .reduce((sum, a) => sum + (a.steps || 0), 0);

    if (
      savedActivity.date === yerelTarih() &&
      prevTodaySteps < goal &&
      prevTodaySteps + (savedActivity.steps || 0) >= goal
    ) {
      await anlikBildirim(
        'Hedef tamamlandı!',
        'Günlük adım hedefine ulaştın.'
      );
    }

    const updatedList = [...activities, { ...savedActivity, id: 'new' }];
    const eligible = kazanilabilirRozetler(updatedList);
    const earnedIds = new Set(earnedBadges.map(b => b.id));

    for (const badge of eligible) {
      if (!earnedIds.has(badge.id)) {
        const created = await rozetKaydet(uid, badge);
        if (created) {
          await anlikBildirim(
            'Yeni bir rozet kazandın!',
            `${badge.name} rozeti başarılarına eklendi.`
          );
        }
      }
    }
  }

  async function saveFinishedWorkout() {
    if (!user?.uid) return;

    const parsedSteps = type === 'Bisiklet'
      ? 0
      : Math.max(0, parseInt(manualSteps || String(workout.steps || 0), 10) || 0);

    const parsedDistanceInput = parseFloat((manualDistance || '').replace(',', '.'));
    let finalDistance = workout.distance;
    let distanceSource = workout.hasGPS ? 'gps' : 'manual';

    if (!Number.isNaN(parsedDistanceInput) && parsedDistanceInput >= 0 && manualDistance.trim() !== '') {
      finalDistance = parsedDistanceInput;
      if (!workout.hasGPS) {
        distanceSource = 'manual';
      }
    } else if (finalDistance <= 0 && parsedSteps > 0) {
      finalDistance = adimMesafesi(parsedSteps);
      distanceSource = 'steps';
    }

    const duration = Math.max(1, workout.seconds);
    const stepSource = workout.hasStepSensor && String(workout.steps) === String(parsedSteps)
      ? 'sensor'
      : 'manual';

    const payload = {
      type,
      steps: parsedSteps,
      stepSource,
      duration,
      distance: Number(finalDistance.toFixed(2)),
      distanceSource,
      calories: kaloriHesapla(type, duration, profile?.weight),
      speed: Number(hizHesapla(finalDistance, duration).toFixed(2)),
      date: workout.date || yerelTarih(),
      goalAtSave: profile?.dailyGoal || 8000,
      route: workout.route,
    };

    setSaving(true);
    try {
      await aktiviteEkle(user.uid, payload);
      await checkGoalAndBadges(payload);
      await triggerHaptic('success');
      handleReset();
      Alert.alert('Kaydedildi', 'Aktiviteniz buluta başarıyla kaydedildi.');
    } catch (error) {
      Alert.alert('Hata', 'Aktivite kaydedilemedi. Bağlantınızı kontrol ediniz.');
    } finally {
      setSaving(false);
    }
  }

  async function saveManualWorkout() {
    if (!user?.uid) return;

    const mins = parseFloat((manualMinutes || '').replace(',', '.'));
    if (Number.isNaN(mins) || mins <= 0) {
      Alert.alert('Geçersiz süre', 'Lütfen 0’dan büyük bir süre (dakika) giriniz.');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(manualDate.trim())) {
      Alert.alert('Geçersiz tarih', 'Tarih formatı YYYY-AA-GG olmalıdır.');
      return;
    }

    const duration = Math.round(mins * 60);
    const parsedSteps = type === 'Bisiklet'
      ? 0
      : Math.max(0, parseInt(manualSteps || '0', 10) || 0);

    const parsedDistance = parseFloat((manualDistance || '').replace(',', '.'));
    let finalDistance = !Number.isNaN(parsedDistance) && parsedDistance >= 0 ? parsedDistance : 0;
    let distanceSource = 'manual';

    if (finalDistance <= 0 && parsedSteps > 0) {
      finalDistance = adimMesafesi(parsedSteps);
      distanceSource = 'steps';
    }

    const payload = {
      type,
      steps: parsedSteps,
      stepSource: 'manual',
      duration,
      distance: Number(finalDistance.toFixed(2)),
      distanceSource,
      calories: kaloriHesapla(type, duration, profile?.weight),
      speed: Number(hizHesapla(finalDistance, duration).toFixed(2)),
      date: manualDate.trim(),
      goalAtSave: profile?.dailyGoal || 8000,
      route: [],
    };

    setSaving(true);
    try {
      await aktiviteEkle(user.uid, payload);
      await checkGoalAndBadges(payload);
      await triggerHaptic('success');
      handleReset();
      Alert.alert('Kaydedildi', 'Manuel aktivite kaydınız eklendi.');
    } catch (error) {
      Alert.alert('Hata', 'Aktivite kaydedilemedi. Bağlantınızı kontrol ediniz.');
    } finally {
      setSaving(false);
    }
  }

  const liveSpeed = hizHesapla(workout.distance, workout.seconds);
  const liveCalories = kaloriHesapla(type, workout.seconds, profile?.weight);

  return (
    <Sayfa>
      <Baslik>Aktivite Takibi</Baslik>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Aktivite Türü</Yazi>
        <View style={styles.typeRow}>
          {ACTIVITY_TYPES.map(item => {
            const active = type === item.key;
            return (
              <Pressable
                key={item.key}
                accessibilityRole="button"
                accessibilityState={{ selected: active, disabled: lockedType }}
                disabled={lockedType}
                onPress={() => setType(item.key)}
                style={[
                  styles.typeBtn,
                  active && styles.typeBtnActive,
                  lockedType && !active && { opacity: 0.45 },
                ]}
              >
                <Ionicons
                  name={item.icon}
                  size={22}
                  color={active ? COLORS.white : COLORS.primary}
                />
                <Yazi
                  bold
                  style={{
                    color: active ? COLORS.white : COLORS.text,
                    fontSize: 13,
                  }}
                >
                  {item.key}
                </Yazi>
              </Pressable>
            );
          })}
        </View>
      </Kart>

      {workout.status === 'manual' ? (
        <Kart>
          <Yazi bold style={styles.sectionTitle}>Manuel Aktivite Girişi</Yazi>
          <Alan
            etiket="Süre (dakika)"
            value={manualMinutes}
            onChangeText={setManualMinutes}
            keyboardType="numeric"
            placeholder="Örn: 30"
          />
          {type !== 'Bisiklet' && (
            <Alan
              etiket="Adım Sayısı"
              value={manualSteps}
              onChangeText={setManualSteps}
              keyboardType="numeric"
              placeholder="Örn: 4000"
            />
          )}
          <Alan
            etiket="Mesafe (km - boş bırakılırsa adımdan hesaplanır)"
            value={manualDistance}
            onChangeText={setManualDistance}
            keyboardType="decimal-pad"
            placeholder="Örn: 2.8"
          />
          <Alan
            etiket="Tarih (YYYY-AA-GG)"
            value={manualDate}
            onChangeText={setManualDate}
            placeholder="2026-12-13"
          />
          <Buton
            baslik={saving ? 'Kaydediliyor...' : 'Aktiviteyi Kaydet'}
            onPress={saveManualWorkout}
            disabled={saving}
            renk={COLORS.success}
          />
          <Buton
            baslik="Canlı Takibe Dön"
            onPress={handleReset}
            disabled={saving}
            renk={COLORS.lavender}
            metinRengi={COLORS.text}
          />
        </Kart>
      ) : (
        <>
          <Kart style={{ alignItems: 'center', backgroundColor: COLORS.lavender }}>
            <Yazi bold style={{ color: COLORS.primary }}>
              {workout.status === 'ready' && 'Hazır'}
              {workout.status === 'running' && 'Aktivite Sürüyor'}
              {workout.status === 'paused' && 'Duraklatıldı'}
              {workout.status === 'finished' && 'Tamamlandı'}
            </Yazi>
            <Yazi bold style={styles.timer}>
              {sureFormatla(workout.seconds)}
            </Yazi>

            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Yazi style={styles.statLabel}>Mesafe</Yazi>
                <Yazi bold style={styles.statVal}>{workout.distance.toFixed(2)} km</Yazi>
              </View>
              <View style={styles.statBox}>
                <Yazi style={styles.statLabel}>Adım</Yazi>
                <Yazi bold style={styles.statVal}>
                  {type === 'Bisiklet' ? '—' : sayiFormatla(workout.steps)}
                </Yazi>
              </View>
              <View style={styles.statBox}>
                <Yazi style={styles.statLabel}>Hız</Yazi>
                <Yazi bold style={styles.statVal}>{liveSpeed.toFixed(1)} km/s</Yazi>
              </View>
              <View style={styles.statBox}>
                <Yazi style={styles.statLabel}>Kalori</Yazi>
                <Yazi bold style={styles.statVal}>{liveCalories} kcal</Yazi>
              </View>
            </View>

            <View style={styles.chipRow}>
              <View style={[styles.chip, { backgroundColor: workout.gpsReady ? '#E6F4ED' : COLORS.surface }]}>
                <Ionicons
                  name="location-outline"
                  size={15}
                  color={workout.gpsReady ? COLORS.success : COLORS.muted}
                />
                <Yazi style={{ fontSize: 12, color: workout.gpsReady ? COLORS.success : COLORS.muted }}>
                  GPS: {workout.gpsReady ? 'Aktif' : 'Beklemede'}
                </Yazi>
              </View>
              {type !== 'Bisiklet' && (
                <View style={[styles.chip, { backgroundColor: workout.stepSensor ? '#E6F4ED' : COLORS.surface }]}>
                  <Ionicons
                    name="footsteps-outline"
                    size={15}
                    color={workout.stepSensor ? COLORS.success : COLORS.muted}
                  />
                  <Yazi style={{ fontSize: 12, color: workout.stepSensor ? COLORS.success : COLORS.muted }}>
                    Adım Sayar: {workout.stepSensor ? 'Aktif' : 'Manuel destekli'}
                  </Yazi>
                </View>
              )}
            </View>
          </Kart>

          {workout.status === 'ready' && (
            <Kart>
              <Buton
                baslik={workout.starting ? 'Başlatılıyor...' : 'Başlat'}
                onPress={handleStart}
                disabled={workout.starting}
                renk={COLORS.secondary}
              />
              <Buton
                baslik="Manuel Aktivite Ekle"
                onPress={handleManualMode}
                disabled={workout.starting}
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
              />
            </Kart>
          )}

          {workout.status === 'running' && (
            <Kart>
              <View style={styles.controlRow}>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Duraklat"
                    onPress={handlePause}
                    renk={COLORS.primary}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Bitir"
                    onPress={handleFinish}
                    renk={COLORS.accent}
                  />
                </View>
              </View>
            </Kart>
          )}

          {workout.status === 'paused' && (
            <Kart>
              <Buton
                baslik={workout.starting ? 'Devam Ediliyor...' : 'Devam Et'}
                onPress={handleStart}
                disabled={workout.starting}
                renk={COLORS.secondary}
              />
              <View style={styles.controlRow}>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Bitir"
                    onPress={handleFinish}
                    renk={COLORS.accent}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Sıfırla"
                    onPress={handleReset}
                    renk={COLORS.lavender}
                    metinRengi={COLORS.text}
                  />
                </View>
              </View>
            </Kart>
          )}

          {workout.status === 'finished' && (
            <Kart>
              <Yazi bold style={styles.sectionTitle}>Aktiviteyi Tamamla ve Kaydet</Yazi>
              {type !== 'Bisiklet' && (
                <Alan
                  etiket="Adım Sayısı (sensör okuyamadıysa manuel girebilirsiniz)"
                  value={manualSteps}
                  onChangeText={setManualSteps}
                  keyboardType="numeric"
                  placeholder={String(workout.steps || 0)}
                />
              )}
              <Alan
                etiket="Mesafe (km)"
                value={manualDistance}
                onChangeText={setManualDistance}
                keyboardType="decimal-pad"
                placeholder={workout.distance.toFixed(2)}
              />
              <Buton
                baslik={saving ? 'Kaydediliyor...' : 'Buluta Kaydet'}
                onPress={saveFinishedWorkout}
                disabled={saving}
                renk={COLORS.success}
              />
              <Buton
                baslik="Kaydetmeden Sıfırla"
                onPress={handleReset}
                disabled={saving}
                renk={COLORS.lavender}
                metinRengi={COLORS.text}
              />
            </Kart>
          )}

          <RotaHaritasi route={workout.route} />
        </>
      )}
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primary,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  typeBtn: {
    flex: 1,
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  typeBtnActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  timer: {
    fontFamily: FONTS.bold,
    fontSize: 42,
    color: COLORS.text,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    gap: 8,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 10,
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },
  statVal: {
    fontSize: 16,
    color: COLORS.text,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    justifyContent: 'center',
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
