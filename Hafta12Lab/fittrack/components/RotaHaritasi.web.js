import { Linking, Pressable, StyleSheet } from 'react-native';

import { Kart, Yazi } from './UI';
import { COLORS } from '../constants/theme';

// react-native-maps web'de çalışmadığı için tarayıcı sürümünde
// harita yerine rota özeti ve Google Haritalar bağlantısı gösterilir.
// (Metro, web için bu .web.js dosyasını otomatik seçer.)
export default function RotaHaritasi({ route = [] }) {
  if (!route.length) {
    return (
      <Kart style={{ backgroundColor: COLORS.blue }}>
        <Yazi bold>GPS rotası</Yazi>
        <Yazi>Henüz geçerli konum verisi alınmadı.</Yazi>
      </Kart>
    );
  }

  const ilk = route[0];
  const son = route[route.length - 1];

  const url =
    route.length > 1
      ? 'https://www.google.com/maps/dir/?api=1' +
        `&origin=${ilk.latitude},${ilk.longitude}` +
        `&destination=${son.latitude},${son.longitude}` +
        '&travelmode=walking'
      : 'https://www.google.com/maps/search/?api=1' +
        `&query=${ilk.latitude},${ilk.longitude}`;

  return (
    <Kart style={{ backgroundColor: COLORS.blue }}>
      <Yazi bold>GPS rotası</Yazi>
      <Yazi>
        Harita yalnızca mobil uygulamada görüntülenir.
        Rotada {route.length} konum noktası var.
      </Yazi>
      <Yazi>
        Başlangıç: {ilk.latitude.toFixed(5)}, {ilk.longitude.toFixed(5)}
      </Yazi>

      <Pressable
        style={styles.buton}
        onPress={() => Linking.openURL(url)}
      >
        <Yazi bold style={styles.butonYazi}>
          Google Haritalar'da aç
        </Yazi>
      </Pressable>
    </Kart>
  );
}

const styles = StyleSheet.create({
  buton: {
    marginTop: 8,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: COLORS.secondary,
  },
  butonYazi: {
    color: '#FFFFFF',
  },
});
