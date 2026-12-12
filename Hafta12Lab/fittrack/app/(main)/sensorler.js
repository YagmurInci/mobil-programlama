import { useState, useEffect, useRef } from 'react';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  Pedometer,
  Accelerometer,
  Gyroscope,
} from 'expo-sensors';

import { COLORS, FONTS } from '../../constants/theme';
import { sayiFormatla } from '../../utils/calculations';
import {
  Sayfa,
  Baslik,
  Yazi,
  Kart,
  Buton,
} from '../../components/UI';

export default function Sensorler() {
  const [active, setActive] = useState(false);

  const [pedometerAvailable, setPedometerAvailable] = useState(null);
  const [accelAvailable, setAccelAvailable] = useState(null);
  const [gyroAvailable, setGyroAvailable] = useState(null);

  const [steps, setSteps] = useState(0);
  const [accel, setAccel] = useState({ x: 0, y: 0, z: 0 });
  const [gyro, setGyro] = useState({ x: 0, y: 0, z: 0 });

  const subsRef = useRef([]);

  useEffect(() => {
    let mounted = true;

    async function checkAvailability() {
      try {
        const [p, a, g] = await Promise.all([
          Pedometer.isAvailableAsync(),
          Accelerometer.isAvailableAsync(),
          Gyroscope.isAvailableAsync(),
        ]);
        if (mounted) {
          setPedometerAvailable(p);
          setAccelAvailable(a);
          setGyroAvailable(g);
        }
      } catch {
        // Sensör kontrol hatası olursa varsayılan durumu koru
      }
    }

    checkAvailability();
    return () => {
      mounted = false;
      stopSensors();
    };
  }, []);

  function stopSensors() {
    subsRef.current.forEach(sub => sub?.remove?.());
    subsRef.current = [];
    setActive(false);
  }

  async function startSensors() {
    stopSensors();

    const newSubs = [];

    try {
      const pAvail = await Pedometer.isAvailableAsync();
      setPedometerAvailable(pAvail);
      if (pAvail) {
        const perm = await Pedometer.requestPermissionsAsync();
        if (perm.granted) {
          const pSub = Pedometer.watchStepCount(res => {
            setSteps(res.steps || 0);
          });
          newSubs.push(pSub);
        }
      }
    } catch {
      setPedometerAvailable(false);
    }

    try {
      const aAvail = await Accelerometer.isAvailableAsync();
      setAccelAvailable(aAvail);
      if (aAvail) {
        Accelerometer.setUpdateInterval(250);
        const aSub = Accelerometer.addListener(data => {
          setAccel(data);
        });
        newSubs.push(aSub);
      }
    } catch {
      setAccelAvailable(false);
    }

    try {
      const gAvail = await Gyroscope.isAvailableAsync();
      setGyroAvailable(gAvail);
      if (gAvail) {
        Gyroscope.setUpdateInterval(250);
        const gSub = Gyroscope.addListener(data => {
          setGyro(data);
        });
        newSubs.push(gSub);
      }
    } catch {
      setGyroAvailable(false);
    }

    subsRef.current = newSubs;
    setActive(true);
  }

  const magnitude = Math.sqrt(
    accel.x * accel.x + accel.y * accel.y + accel.z * accel.z
  );

  function statusText(flag) {
    if (flag === null) return 'Kontrol ediliyor...';
    return flag ? 'Destekleniyor' : 'Kullanılamıyor';
  }

  return (
    <Sayfa>
      <Baslik>Canlı Sensörler</Baslik>

      <Kart>
        <Yazi style={{ color: COLORS.muted, fontSize: 14 }}>
          Cihazınızın adım sayar, ivmeölçer ve jiroskop sensörlerinden gelen canlı verileri buradan izleyebilirsiniz.
        </Yazi>
        <Buton
          baslik={active ? 'Sensörleri Durdur' : 'Sensörleri Başlat'}
          renk={active ? COLORS.accent : COLORS.secondary}
          onPress={active ? stopSensors : startSensors}
        />
      </Kart>

      <Kart style={{ backgroundColor: COLORS.blue }}>
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Ionicons name="footsteps-outline" size={22} color={COLORS.secondary} />
            <Yazi bold style={styles.cardTitle}>Adım Sayar (Pedometer)</Yazi>
          </View>
          <Yazi bold style={{ fontSize: 12, color: COLORS.primary }}>
            {statusText(pedometerAvailable)}
          </Yazi>
        </View>
        <Yazi bold style={styles.bigValue}>{sayiFormatla(steps)} adım</Yazi>
        <Yazi style={{ fontSize: 13, color: COLORS.muted }}>
          Not: Android Expo Go üzerinde sistem adım sayarı kısıtlı olabilir. Aktivite ekranında manuel adım girişi her zaman kullanılabilir.
        </Yazi>
      </Kart>

      <Kart style={{ backgroundColor: COLORS.lavender }}>
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Ionicons name="speedometer-outline" size={22} color={COLORS.primary} />
            <Yazi bold style={styles.cardTitle}>İvmeölçer (Accelerometer)</Yazi>
          </View>
          <Yazi bold style={{ fontSize: 12, color: COLORS.primary }}>
            {statusText(accelAvailable)}
          </Yazi>
        </View>
        <View style={styles.axisRow}>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>X ekseni</Yazi>
            <Yazi bold>{accel.x.toFixed(3)} g</Yazi>
          </View>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>Y ekseni</Yazi>
            <Yazi bold>{accel.y.toFixed(3)} g</Yazi>
          </View>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>Z ekseni</Yazi>
            <Yazi bold>{accel.z.toFixed(3)} g</Yazi>
          </View>
        </View>
        <Yazi style={{ fontSize: 14 }}>
          Bileşke büyüklük: <Yazi bold>{magnitude.toFixed(3)} g</Yazi>
        </Yazi>
      </Kart>

      <Kart style={{ backgroundColor: COLORS.rose }}>
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Ionicons name="compass-outline" size={22} color={COLORS.accent} />
            <Yazi bold style={styles.cardTitle}>Jiroskop (Gyroscope)</Yazi>
          </View>
          <Yazi bold style={{ fontSize: 12, color: COLORS.accent }}>
            {statusText(gyroAvailable)}
          </Yazi>
        </View>
        <View style={styles.axisRow}>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>X (rad/s)</Yazi>
            <Yazi bold>{gyro.x.toFixed(3)}</Yazi>
          </View>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>Y (rad/s)</Yazi>
            <Yazi bold>{gyro.y.toFixed(3)}</Yazi>
          </View>
          <View style={styles.axisBox}>
            <Yazi style={styles.axisLabel}>Z (rad/s)</Yazi>
            <Yazi bold>{gyro.z.toFixed(3)}</Yazi>
          </View>
        </View>
      </Kart>
    </Sayfa>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: 16,
    color: COLORS.text,
  },
  bigValue: {
    fontFamily: FONTS.bold,
    fontSize: 28,
    color: COLORS.text,
  },
  axisRow: {
    flexDirection: 'row',
    gap: 8,
  },
  axisBox: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 10,
    alignItems: 'center',
  },
  axisLabel: {
    fontSize: 12,
    color: COLORS.muted,
  },
});
