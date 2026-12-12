import { useState, useEffect } from 'react';
import { View, Switch, Pressable, Alert, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { signOut, updateProfile } from 'firebase/auth';

import { auth } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';
import { useProfile } from '../../hooks/useFitTrack';
import { profilKaydet } from '../../services/firestoreService';
import {
  hatirlaticiAyarla,
  hatirlaticiIptal,
  testBildirimi,
  suHatirlaticiAyarla,
  suHatirlaticiIptal,
  suTestBildirimi,
} from '../../services/notificationService';
import { vkiHesapla } from '../../utils/calculations';
import { COLORS, FONTS } from '../../constants/theme';
import {
  Sayfa,
  Baslik,
  Yazi,
  Alan,
  Kart,
  Buton,
  Yukleniyor,
} from '../../components/UI';

export default function Profil() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: profile, loading } = useProfile();

  const [name, setName] = useState('');
  const [dailyGoal, setDailyGoal] = useState('8000');
  const [heightCm, setHeightCm] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderHour, setReminderHour] = useState('18');
  const [reminderMinute, setReminderMinute] = useState('0');
  const [waterReminderEnabled, setWaterReminderEnabled] = useState(false);
  const [waterIntervalHours, setWaterIntervalHours] = useState(2);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setName(profile?.name || user?.displayName || '');
    setDailyGoal(String(profile?.dailyGoal || 8000));
    setHeightCm(profile?.height ? String(profile.height) : '');
    setWeightKg(profile?.weight ? String(profile.weight) : '');
    setReminderEnabled(Boolean(profile?.reminderEnabled));
    setReminderHour(String(profile?.reminderHour ?? 18));
    setReminderMinute(String(profile?.reminderMinute ?? 0));
    setWaterReminderEnabled(Boolean(profile?.waterReminderEnabled));
    setWaterIntervalHours(profile?.waterIntervalHours || 2);
  }, [profile, user]);

  if (loading) {
    return <Yukleniyor />;
  }

  const bmi = vkiHesapla(
    weightKg.replace(',', '.'),
    heightCm.replace(',', '.')
  );

  async function saveProfileAndNotifications() {
    if (!user?.uid) return;

    const cleanName = name.trim();
    if (!cleanName) {
      Alert.alert('Geçersiz ad', 'Lütfen adınızı giriniz.');
      return;
    }

    const parsedGoal = parseInt(dailyGoal, 10);
    if (Number.isNaN(parsedGoal) || parsedGoal < 500) {
      Alert.alert('Geçersiz hedef', 'Günlük adım hedefi en az 500 olmalıdır.');
      return;
    }

    const parsedHeight = heightCm.trim()
      ? parseFloat(heightCm.replace(',', '.'))
      : null;
    if (parsedHeight !== null && (Number.isNaN(parsedHeight) || parsedHeight < 50 || parsedHeight > 260)) {
      Alert.alert('Geçersiz boy', 'Boy değeri 50–260 cm aralığında olmalıdır.');
      return;
    }

    const parsedWeight = weightKg.trim()
      ? parseFloat(weightKg.replace(',', '.'))
      : null;
    if (parsedWeight !== null && (Number.isNaN(parsedWeight) || parsedWeight < 20 || parsedWeight > 350)) {
      Alert.alert('Geçersiz kilo', 'Kilo değeri 20–350 kg aralığında olmalıdır.');
      return;
    }

    const hour = parseInt(reminderHour, 10);
    const minute = parseInt(reminderMinute, 10);
    if (
      Number.isNaN(hour) || hour < 0 || hour > 23 ||
      Number.isNaN(minute) || minute < 0 || minute > 59
    ) {
      Alert.alert('Geçersiz saat', 'Saat 0–23, dakika 0–59 aralığında olmalıdır.');
      return;
    }

    setSaving(true);
    try {
      let finalReminder = reminderEnabled;
      if (reminderEnabled) {
        const ok = await hatirlaticiAyarla(user.uid, hour, minute);
        if (!ok) {
          finalReminder = false;
          setReminderEnabled(false);
          Alert.alert('İzin gerekli', 'Bildirim izni verilmediği için hatırlatıcı açılamadı.');
        }
      } else {
        await hatirlaticiIptal(user.uid);
      }

      let finalWaterReminder = waterReminderEnabled;
      if (waterReminderEnabled) {
        const okWater = await suHatirlaticiAyarla(user.uid, waterIntervalHours);
        if (!okWater) {
          finalWaterReminder = false;
          setWaterReminderEnabled(false);
          Alert.alert('İzin gerekli', 'Bildirim izni verilmediği için su hatırlatıcısı açılamadı.');
        }
      } else {
        await suHatirlaticiIptal(user.uid);
      }

      if (user.displayName !== cleanName) {
        await updateProfile(user, { displayName: cleanName });
      }

      await profilKaydet(user.uid, {
        name: cleanName,
        email: user.email,
        dailyGoal: parsedGoal,
        height: parsedHeight,
        weight: parsedWeight,
        reminderEnabled: finalReminder,
        reminderHour: hour,
        reminderMinute: minute,
        waterReminderEnabled: finalWaterReminder,
        waterIntervalHours,
      });

      Alert.alert('Kaydedildi', 'Profil ve bildirim ayarlarınız güncellendi.');
    } catch {
      Alert.alert('Hata', 'Ayarlar kaydedilemedi. Bağlantınızı kontrol ediniz.');
    } finally {
      setSaving(false);
    }
  }

  async function sendTestNotification() {
    try {
      const ok = await testBildirimi();
      if (ok) {
        Alert.alert('Planlandı', 'Test bildirimi 5 saniye içinde gönderilecektir.');
      } else {
        Alert.alert('İzin gerekli', 'Test bildirimi için bildirim izni gereklidir.');
      }
    } catch {
      Alert.alert('Hata', 'Test bildirimi planlanamadı.');
    }
  }

  async function sendWaterTestNotification() {
    try {
      const ok = await suTestBildirimi();
      if (ok) {
        Alert.alert('Planlandı', 'Su içme test bildirimi 5 saniye içinde gönderilecektir.');
      } else {
        Alert.alert('İzin gerekli', 'Test bildirimi için bildirim izni gereklidir.');
      }
    } catch {
      Alert.alert('Hata', 'Su test bildirimi planlanamadı.');
    }
  }

  function handleSignOut() {
    Alert.alert(
      'Çıkış Yap',
      'Hesabınızdan çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
            } catch {
              Alert.alert('Hata', 'Çıkış işlemi tamamlanamadı.');
            }
          },
        },
      ]
    );
  }

  return (
    <Sayfa>
      <Baslik>Profil ve Ayarlar</Baslik>

      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <Yazi bold style={{ fontSize: 18, color: COLORS.primary }}>
          {profile?.name || user?.displayName || 'FitTrack Kullanıcısı'}
        </Yazi>
        <Yazi style={{ color: COLORS.muted }}>
          {user?.email}
        </Yazi>
      </Kart>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Kişisel Bilgiler ve Hedef</Yazi>
        <Alan
          etiket="Adınız"
          value={name}
          onChangeText={setName}
        />
        <Alan
          etiket="Günlük Adım Hedefi"
          value={dailyGoal}
          onChangeText={setDailyGoal}
          keyboardType="numeric"
        />

        <View style={styles.timeRow}>
          <View style={{ flex: 1 }}>
            <Alan
              etiket="Boy (cm)"
              value={heightCm}
              onChangeText={setHeightCm}
              keyboardType="numeric"
              placeholder="Örn: 175"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Alan
              etiket="Kilo (kg)"
              value={weightKg}
              onChangeText={setWeightKg}
              keyboardType="decimal-pad"
              placeholder="Örn: 70"
            />
          </View>
        </View>

        {bmi ? (
          <View style={styles.bmiBox}>
            <View style={styles.switchRow}>
              <Yazi bold style={{ color: COLORS.primary }}>
                Vücut Kitle İndeksi (VKİ)
              </Yazi>
              <Yazi bold style={{ color: COLORS.secondary, fontSize: 16 }}>
                {bmi.value} ({bmi.category})
              </Yazi>
            </View>
            <Yazi style={{ color: COLORS.muted, fontSize: 12 }}>
              Kilo bilginiz, aktivitelerdeki tahmini kalori hesabını kişiselleştirmek için kullanılır.
            </Yazi>
          </View>
        ) : (
          <Yazi style={{ color: COLORS.muted, fontSize: 12 }}>
            Boy ve kilo girdiğinizde VKİ hesaplanır ve kalori hesabı kilonuza göre uyarlanır.
          </Yazi>
        )}
      </Kart>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Günlük Aktivite Hatırlatıcısı</Yazi>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Yazi bold>Hatırlatıcı Bildirimi</Yazi>
            <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>
              Belirlediğiniz saatte günlük hareket hatırlatması gönderir.
            </Yazi>
          </View>
          <Switch
            accessibilityLabel="Günlük aktivite hatırlatıcısı"
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{ false: COLORS.border, true: COLORS.mediumBlue }}
            thumbColor={reminderEnabled ? COLORS.secondary : COLORS.surface}
          />
        </View>

        <View style={styles.timeRow}>
          <View style={{ flex: 1 }}>
            <Alan
              etiket="Saat (0-23)"
              value={reminderHour}
              onChangeText={setReminderHour}
              keyboardType="numeric"
            />
          </View>
          <View style={{ flex: 1 }}>
            <Alan
              etiket="Dakika (0-59)"
              value={reminderMinute}
              onChangeText={setReminderMinute}
              keyboardType="numeric"
            />
          </View>
        </View>

        <Buton
          baslik={saving ? 'Kaydediliyor...' : 'Ayarları Kaydet'}
          onPress={saveProfileAndNotifications}
          disabled={saving}
          renk={COLORS.secondary}
        />

        <Buton
          baslik="Test Bildirimi Gönder (5 sn)"
          onPress={sendTestNotification}
          disabled={saving}
          renk={COLORS.blue}
          metinRengi={COLORS.secondary}
        />
      </Kart>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Su İçme Hatırlatıcısı</Yazi>
        <View style={styles.switchRow}>
          <View style={{ flex: 1 }}>
            <Yazi bold>Periyodik Su Hatırlatıcısı</Yazi>
            <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>
              Seçtiğiniz saat aralığında düzenli olarak su içmenizi hatırlatır.
            </Yazi>
          </View>
          <Switch
            accessibilityLabel="Su içme hatırlatıcısı"
            value={waterReminderEnabled}
            onValueChange={setWaterReminderEnabled}
            trackColor={{ false: COLORS.border, true: COLORS.mediumBlue }}
            thumbColor={waterReminderEnabled ? COLORS.secondary : COLORS.surface}
          />
        </View>

        <Yazi bold style={{ fontSize: 13, color: COLORS.muted }}>
          Hatırlatma Sıklığı
        </Yazi>
        <View style={styles.timeRow}>
          {[1, 2, 3].map(hours => {
            const active = waterIntervalHours === hours;
            return (
              <Pressable
                key={hours}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                onPress={() => setWaterIntervalHours(hours)}
                style={[styles.intervalChip, active && styles.intervalChipActive]}
              >
                <Yazi
                  bold
                  style={{
                    color: active ? COLORS.white : COLORS.text,
                    fontSize: 13,
                  }}
                >
                  Her {hours} saat
                </Yazi>
              </Pressable>
            );
          })}
        </View>

        <Buton
          baslik={saving ? 'Kaydediliyor...' : 'Tüm Ayarları Kaydet'}
          onPress={saveProfileAndNotifications}
          disabled={saving}
          renk={COLORS.secondary}
        />

        <Buton
          baslik="Su Hatırlatıcısı Test Et (5 sn)"
          onPress={sendWaterTestNotification}
          disabled={saving}
          renk={COLORS.blue}
          metinRengi={COLORS.secondary}
        />
      </Kart>

      <Kart>
        <Yazi bold style={styles.sectionTitle}>Araçlar</Yazi>
        <View style={styles.timeRow}>
          <View style={{ flex: 1 }}>
            <Buton
              baslik="İstatistikler"
              onPress={() => router.push('/istatistik')}
              renk={COLORS.lavender}
              metinRengi={COLORS.text}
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

      <Buton
        baslik="Çıkış Yap"
        onPress={handleSignOut}
        renk={COLORS.rose}
        metinRengi={COLORS.danger}
      />
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.primary,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  timeRow: {
    flexDirection: 'row',
    gap: 10,
  },
  bmiBox: {
    backgroundColor: COLORS.blue,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  intervalChip: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  intervalChipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
});
