import { useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';

import {
  useRouter,
  useFocusEffect,
} from 'expo-router';

import Buton from '../components/Buton';
import { bildirimleriGetir } from '../utils/storage';
import { Renkler } from '../constants/Renkler';

export default function AnaSayfa() {
  const router = useRouter();

  const [bildirimler, setBildirimler] = useState([]);

  useFocusEffect(
    useCallback(() => {
      let aktif = true;

      bildirimleriGetir()
        .then(veri => {
          if (aktif) setBildirimler(veri);
        })
        .catch(() => {
          if (aktif) Alert.alert('Kayıtlar okunamadı.');
        });

      return () => {
        aktif = false;
      };
    }, [])
  );

  const bekleyenSayisi = bildirimler.filter(
    item => item.durum === 'Beklemede'
  ).length;

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <View style={styles.banner}>
        <Text style={styles.emoji}>🎓</Text>

        <Text style={styles.baslik}>
          Akıllı Kampüs
        </Text>

        <Text style={styles.altBaslik}>
          Daha iyi bir kampüs için sorunları bildir.
        </Text>
      </View>

      <View style={styles.istatistikler}>

        <View style={styles.kart}>
          <Text style={styles.sayi}>
            {bildirimler.length}
          </Text>
          <Text style={styles.kartYazi}>Toplam Bildirim</Text>
        </View>

        <View style={styles.kart}>
          <Text style={styles.sayi}>
            {bekleyenSayisi}
          </Text>
          <Text style={styles.kartYazi}>Bekleyen</Text>
        </View>

      </View>

      <Buton
        baslik="📷 Yeni Bildirim Oluştur"
        onPress={() => router.push('/yeni-bildirim')}
      />

      <Buton
        baslik="📋 Bildirimlerim"
        renk={Renkler.bordo}
        onPress={() => router.push('/bildirimler')}
      />

      <View style={styles.bilgi}>
        <Text style={styles.bilgiBaslik}>
          Nasıl kullanılır?
        </Text>

        <Text>1. Kampüsteki sorunu fotoğrafla.</Text>
        <Text>2. Sorunun açıklamasını yaz.</Text>
        <Text>3. Cihazın konumunu al.</Text>
        <Text>4. Bildirimini kaydet.</Text>
      </View>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 15,
    paddingBottom: 40,
  },
  banner: {
    backgroundColor: Renkler.bordo,
    padding: 25,
    borderRadius: 18,
  },
  emoji: {
    fontSize: 40,
  },
  baslik: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Renkler.beyaz,
  },
  altBaslik: {
    color: Renkler.bordoAcik,
    marginTop: 10,
    fontSize: 15,
  },
  istatistikler: {
    flexDirection: 'row',
    gap: 12,
  },
  kart: {
    flex: 1,
    borderTopWidth: 4,
    borderTopColor: Renkler.mavi,
    padding: 20,
    backgroundColor: Renkler.kart,
    borderRadius: 12,
    alignItems: 'center',
  },
  sayi: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Renkler.bordo,
  },
  bilgi: {
    padding: 20,
    gap: 10,
    backgroundColor: Renkler.kart,
    borderRadius: 12,
  },
  bilgiBaslik: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Renkler.bordo,
  },
  kartYazi: {
    color: Renkler.metin,
  },
});
