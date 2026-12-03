import { useState, useEffect } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';

import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import MapView, { Marker } from 'react-native-maps';

import Buton from '../../components/Buton';

import {
  bildirimGetir,
  bildirimSil,
} from '../../utils/storage';
import { Renkler } from '../../constants/Renkler';

export default function BildirimDetay() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const [bildirim, setBildirim] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);

  useEffect(() => {
    let aktif = true;

    async function veriGetir() {
      try {
        const sonuc = await bildirimGetir(id);

        if (aktif) setBildirim(sonuc);

      } catch {
        if (aktif) Alert.alert('Bildirim okunamadı.');

      } finally {
        if (aktif) setYukleniyor(false);
      }
    }

    veriGetir();

    return () => {
      aktif = false;
    };
  }, [id]);

  // Harici harita uygulamasını aç

  async function haritadaAc() {
    const { latitude, longitude } = bildirim.konum;

    const url =
      'https://www.google.com/maps/search/?api=1' +
      `&query=${latitude},${longitude}`;

    try {
      await Linking.openURL(url);

    } catch {
      Alert.alert('Hata', 'Harita açılamadı.');
    }
  }

  // Silme işlemi

  function sil() {
    Alert.alert(
      'Bildirimi Sil',
      'Bu bildirimi silmek istediğinize emin misiniz?',
      [
        {
          text: 'Vazgeç',
          style: 'cancel',
        },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: async () => {
            try {
              await bildirimSil(id);
              router.back();

            } catch {
              Alert.alert(
                'Hata',
                'Bildirim silinemedi.'
              );
            }
          },
        },
      ]
    );
  }

  if (yukleniyor) {
    return (
      <View style={styles.orta}>
        <ActivityIndicator
          size="large"
          color={Renkler.mavi}
        />
      </View>
    );
  }

  if (!bildirim) {
    return (
      <View style={styles.orta}>
        <Text>Bildirim bulunamadı.</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Image
        source={{ uri: bildirim.fotograf }}
        style={styles.fotograf}
      />

      <View style={styles.kart}>

        <Text style={styles.baslik}>
          {bildirim.baslik}
        </Text>

        <Text style={styles.kategori}>
          {bildirim.kategori}
        </Text>

        <Text style={styles.aciklama}>
          {bildirim.aciklama}
        </Text>

        <Text>
          Tarih: {new Date(bildirim.tarih)
            .toLocaleString('tr-TR')}
        </Text>

        <Text style={styles.durum}>
          Durum: {bildirim.durum}
        </Text>

      </View>

      <View style={styles.kart}>

        <Text style={styles.altBaslik}>
          📍 Konum bilgisi
        </Text>

        <Text>
          {bildirim.adres || 'Adres bulunamadı.'}
        </Text>

        <Text>
          Enlem: {bildirim.konum.latitude.toFixed(6)}
        </Text>

        <Text>
          Boylam: {bildirim.konum.longitude.toFixed(6)}
        </Text>

      </View>

      <MapView
        style={styles.harita}
        initialRegion={{
          latitude: bildirim.konum.latitude,
          longitude: bildirim.konum.longitude,
          latitudeDelta: 0.005,
          longitudeDelta: 0.005,
        }}
      >

        <Marker
          coordinate={bildirim.konum}
          title={bildirim.baslik}
          description={bildirim.kategori}
        />

      </MapView>

      <Buton
        baslik="Haritada Aç"
        onPress={haritadaAc}
      />

      <Buton
        baslik="Bildirimi Sil"
        renk={Renkler.hata}
        onPress={sil}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 16,
    gap: 12,
    paddingBottom: 40,
  },
  orta: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  fotograf: {
    width: '100%',
    height: 230,
    borderRadius: 12,
  },
  kart: {
    backgroundColor: Renkler.kart,
    borderRadius: 12,
    padding: 16,
    gap: 10,
  },
  baslik: {
    fontSize: 25,
    fontWeight: 'bold',
    color: Renkler.bordo,
  },
  altBaslik: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Renkler.bordo,
  },
  kategori: {
    color: Renkler.mavi,
    fontWeight: 'bold',
  },
  aciklama: {
    fontSize: 16,
    lineHeight: 24,
  },
  durum: {
    color: Renkler.uyari,
    fontWeight: 'bold',
  },
  harita: {
    width: '100%',
    height: 230,
    borderRadius: 12,
  },
});
