import { useState } from 'react';
import {
  View,
  Pressable,
  Modal,
  Alert,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

import { useAuth } from '../../context/AuthContext';
import {
  useActivities,
  useProfile,
} from '../../hooks/useFitTrack';
import {
  aktiviteSil,
  aktiviteGuncelle,
} from '../../services/firestoreService';
import { COLORS, FONTS } from '../../constants/theme';
import {
  sureFormatla,
  sayiFormatla,
  hizHesapla,
  kaloriHesapla,
  toplamHesapla,
} from '../../utils/calculations';
import {
  Sayfa,
  Baslik,
  Yazi,
  Alan,
  Kart,
  Buton,
  Yukleniyor,
} from '../../components/UI';
import RotaHaritasi from '../../components/RotaHaritasi';

const FILTERS = ['Tümü', 'Yürüyüş', 'Koşu', 'Bisiklet'];
const TYPES = ['Yürüyüş', 'Koşu', 'Bisiklet'];

const TYPE_ICONS = {
  'Yürüyüş': 'walk-outline',
  'Koşu': 'fitness-outline',
  'Bisiklet': 'bicycle-outline',
};

export default function Gecmis() {
  const router = useRouter();
  const { user } = useAuth();
  const { data: activities, loading, error } = useActivities();
  const { data: profile } = useProfile();

  const [filter, setFilter] = useState('Tümü');
  const [expandedRouteId, setExpandedRouteId] = useState(null);

  // Düzenleme modalı durumları
  const [editing, setEditing] = useState(null);
  const [editType, setEditType] = useState('Yürüyüş');
  const [editSteps, setEditSteps] = useState('');
  const [editDistance, setEditDistance] = useState('');
  const [editMinutes, setEditMinutes] = useState('');
  const [saving, setSaving] = useState(false);

  if (loading) {
    return <Yukleniyor />;
  }

  const filtered = filter === 'Tümü'
    ? activities
    : activities.filter(item => item.type === filter);

  const summary = toplamHesapla(filtered);

  function openEdit(item) {
    setEditing(item);
    setEditType(item.type || 'Yürüyüş');
    setEditSteps(String(item.steps || 0));
    setEditDistance(String(item.distance || 0));
    setEditMinutes(String(Math.max(1, Math.round((item.duration || 0) / 60))));
  }

  async function saveEdit() {
    if (!user?.uid || !editing) return;

    const mins = parseFloat((editMinutes || '').replace(',', '.'));
    if (Number.isNaN(mins) || mins <= 0) {
      Alert.alert('Geçersiz süre', 'Lütfen geçerli bir dakika değeri giriniz.');
      return;
    }

    const duration = Math.round(mins * 60);
    const steps = editType === 'Bisiklet'
      ? 0
      : Math.max(0, parseInt(editSteps || '0', 10) || 0);
    const parsedDist = parseFloat((editDistance || '').replace(',', '.'));
    const distance = !Number.isNaN(parsedDist) && parsedDist >= 0 ? parsedDist : 0;

    setSaving(true);
    try {
      await aktiviteGuncelle(user.uid, editing.id, {
        type: editType,
        steps,
        duration,
        distance: Number(distance.toFixed(2)),
        calories: kaloriHesapla(editType, duration, profile?.weight),
        speed: Number(hizHesapla(distance, duration).toFixed(2)),
      });
      setEditing(null);
    } catch {
      Alert.alert('Hata', 'Aktivite güncellenemedi.');
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(item) {
    Alert.alert(
      'Aktiviteyi Sil',
      `${item.date} tarihli ${item.type} kaydını silmek istediğinize emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            if (!user?.uid) return;
            try {
              await aktiviteSil(user.uid, item.id);
            } catch {
              Alert.alert('Hata', 'Aktivite silinemedi.');
            }
          },
        },
      ]
    );
  }

  return (
    <Sayfa>
      <View style={styles.topRow}>
        <Baslik>Aktivite Geçmişi</Baslik>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/istatistik')}
          style={styles.statsBtn}
        >
          <Ionicons name="bar-chart-outline" size={18} color={COLORS.secondary} />
          <Yazi bold style={{ color: COLORS.secondary, fontSize: 13 }}>
            İstatistik
          </Yazi>
        </Pressable>
      </View>

      {error ? (
        <Kart style={{ backgroundColor: COLORS.rose }}>
          <Yazi bold style={{ color: COLORS.danger }}>
            Veriler yüklenemedi: {error}
          </Yazi>
        </Kart>
      ) : null}

      <View style={styles.filterRow}>
        {FILTERS.map(item => {
          const active = filter === item;
          return (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setFilter(item)}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Yazi
                bold
                style={{
                  color: active ? COLORS.white : COLORS.text,
                  fontSize: 13,
                }}
              >
                {item}
              </Yazi>
            </Pressable>
          );
        })}
      </View>

      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <Yazi bold style={{ color: COLORS.primary }}>
          Seçili Filtre Özeti ({filtered.length} kayıt)
        </Yazi>
        <Yazi style={{ fontSize: 14 }}>
          {sayiFormatla(summary.steps)} adım • {summary.distance.toFixed(2)} km • {sureFormatla(summary.duration)} • {sayiFormatla(summary.calories)} kcal
        </Yazi>
      </Kart>

      {filtered.length === 0 ? (
        <Kart>
          <Yazi style={{ color: COLORS.muted, textAlign: 'center' }}>
            Bu filtreye uygun aktivite kaydı bulunamadı.
          </Yazi>
        </Kart>
      ) : (
        filtered.map(item => {
          const showMap = expandedRouteId === item.id;
          const hasRoute = Array.isArray(item.route) && item.route.length > 0;

          return (
            <Kart key={item.id}>
              <View style={styles.cardHeader}>
                <View style={styles.typeLabel}>
                  <Ionicons
                    name={TYPE_ICONS[item.type] || 'pulse-outline'}
                    size={20}
                    color={COLORS.secondary}
                  />
                  <Yazi bold style={{ fontSize: 17, color: COLORS.primary }}>
                    {item.type}
                  </Yazi>
                </View>
                <Yazi style={{ color: COLORS.muted, fontSize: 13 }}>
                  {item.date}
                </Yazi>
              </View>

              <View style={styles.metricsGrid}>
                <Yazi style={styles.metricItem}>
                  Adım: <Yazi bold>{item.type === 'Bisiklet' ? '—' : sayiFormatla(item.steps || 0)}</Yazi>
                </Yazi>
                <Yazi style={styles.metricItem}>
                  Mesafe: <Yazi bold>{(item.distance || 0).toFixed(2)} km</Yazi>
                </Yazi>
                <Yazi style={styles.metricItem}>
                  Süre: <Yazi bold>{sureFormatla(item.duration || 0)}</Yazi>
                </Yazi>
                <Yazi style={styles.metricItem}>
                  Hız: <Yazi bold>{(item.speed || 0).toFixed(1)} km/s</Yazi>
                </Yazi>
                <Yazi style={styles.metricItem}>
                  Kalori: <Yazi bold>{item.calories || 0} kcal</Yazi>
                </Yazi>
              </View>

              {hasRoute && (
                <Buton
                  baslik={showMap ? 'Rotayı Gizle' : 'GPS Rotasını Göster'}
                  renk={COLORS.blue}
                  metinRengi={COLORS.secondary}
                  onPress={() => setExpandedRouteId(showMap ? null : item.id)}
                />
              )}

              {hasRoute && showMap && (
                <RotaHaritasi route={item.route} />
              )}

              <View style={styles.actionRow}>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Düzenle"
                    renk={COLORS.lavender}
                    metinRengi={COLORS.text}
                    onPress={() => openEdit(item)}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Buton
                    baslik="Sil"
                    renk={COLORS.rose}
                    metinRengi={COLORS.danger}
                    onPress={() => confirmDelete(item)}
                  />
                </View>
              </View>
            </Kart>
          );
        })
      )}

      <Modal
        visible={Boolean(editing)}
        transparent
        animationType="slide"
        onRequestClose={() => setEditing(null)}
      >
        <View style={styles.modalOverlay}>
          <Kart style={styles.modalCard}>
            <Yazi bold style={{ fontSize: 18, color: COLORS.primary }}>
              Aktiviteyi Düzenle
            </Yazi>

            <View style={styles.filterRow}>
              {TYPES.map(t => {
                const active = editType === t;
                return (
                  <Pressable
                    key={t}
                    accessibilityRole="button"
                    onPress={() => setEditType(t)}
                    style={[styles.filterChip, active && styles.filterChipActive]}
                  >
                    <Yazi
                      bold
                      style={{ color: active ? COLORS.white : COLORS.text, fontSize: 13 }}
                    >
                      {t}
                    </Yazi>
                  </Pressable>
                );
              })}
            </View>

            <Alan
              etiket="Süre (dakika)"
              value={editMinutes}
              onChangeText={setEditMinutes}
              keyboardType="numeric"
            />

            {editType !== 'Bisiklet' && (
              <Alan
                etiket="Adım Sayısı"
                value={editSteps}
                onChangeText={setEditSteps}
                keyboardType="numeric"
              />
            )}

            <Alan
              etiket="Mesafe (km)"
              value={editDistance}
              onChangeText={setEditDistance}
              keyboardType="decimal-pad"
            />

            <View style={styles.actionRow}>
              <View style={{ flex: 1 }}>
                <Buton
                  baslik="Vazgeç"
                  renk={COLORS.lavender}
                  metinRengi={COLORS.text}
                  disabled={saving}
                  onPress={() => setEditing(null)}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Buton
                  baslik={saving ? 'Kaydediliyor...' : 'Güncelle'}
                  renk={COLORS.secondary}
                  disabled={saving}
                  onPress={saveEdit}
                />
              </View>
            </View>
          </Kart>
        </View>
      </Modal>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.blue,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    minHeight: 44,
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    minHeight: 42,
    borderRadius: 999,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  typeLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricItem: {
    width: '47%',
    fontSize: 14,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(41, 45, 61, 0.45)',
    justifyContent: 'center',
    padding: 18,
  },
  modalCard: {
    padding: 20,
    gap: 12,
  },
});
