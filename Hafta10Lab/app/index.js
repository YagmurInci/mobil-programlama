import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Renkler } from '../constants/Renkler';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import UrunKarti from '../components/UrunKarti';
import { useSepet } from '../context/SepetContext';

export default function AnaSayfa() {
  const router = useRouter();

  // Görev 2: Sepetteki toplam ürün adedi Context'ten okunur
  const { toplamAdet } = useSepet();

  const [urunler, setUrunler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');

  // Görev 4: Arama kutusuna yazılan ifade
  const [arama, setArama] = useState('');

  async function urunleriGetir(aramaIfadesi = '') {
    try {
      setYukleniyor(true);
      setHata('');

      const ifade = aramaIfadesi.trim();

      // Arama ifadesi varsa search uç noktası, yoksa normal liste
      const adres = ifade
        ? `https://dummyjson.com/products/search?q=${encodeURIComponent(ifade)}`
        : 'https://dummyjson.com/products?limit=20';

      const cevap = await fetch(adres);

      if (!cevap.ok) {
        throw new Error('Ürünler alınamadı.');
      }

      const veri = await cevap.json();

      setUrunler(veri.products);
    } catch (error) {
      setHata(error.message);
    } finally {
      setYukleniyor(false);
    }
  }

  // Arama değiştikçe kısa bir beklemeden sonra API'ye istek atılır.
  // Kullanıcı yazmaya devam ederse önceki zamanlayıcı iptal edilir.
  useEffect(() => {
    const zamanlayici = setTimeout(() => {
      urunleriGetir(arama);
    }, 400);

    return () => clearTimeout(zamanlayici);
  }, [arama]);

  return (
    <SafeAreaView
      style={styles.container}
      edges={['bottom', 'left', 'right']}
    >
      <View style={styles.ustAlan}>
        <Text style={styles.baslik}>
          E-Ticaret Mağazam
        </Text>

        <Pressable
          style={styles.sepetButon}
          onPress={() => router.push('/sepet')}
        >
          <Text style={styles.sepetButonYazi}>
            Sepetim ({toplamAdet})
          </Text>
        </Pressable>
      </View>

      <TextInput
        style={styles.aramaKutusu}
        placeholder="Ürün ara (ör. phone)"
        placeholderTextColor={Renkler.soluk}
        value={arama}
        onChangeText={setArama}
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      {yukleniyor ? (
        <ActivityIndicator
          size="large"
          color={Renkler.mavi}
          style={styles.yukleme}
        />
      ) : hata ? (
        <View style={styles.mesajAlani}>
          <Text style={styles.hata}>{hata}</Text>

          <Pressable
            style={styles.tekrarButon}
            onPress={() => urunleriGetir(arama)}
          >
            <Text style={styles.butonYazi}>
              Tekrar Dene
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={urunler}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.liste}
          keyboardShouldPersistTaps="handled"
          ListEmptyComponent={
            <Text style={styles.bosYazi}>
              Gösterilecek ürün bulunamadı.
            </Text>
          }
          renderItem={({ item }) => (
            <UrunKarti
              urun={item}
              onPress={() =>
                router.push(`/urun/${item.id}`)
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Renkler.zemin,
  },

  ustAlan: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    backgroundColor: Renkler.bordo,
  },

  baslik: {
    fontSize: 19,
    fontWeight: 'bold',
    color: Renkler.beyaz,
    flex: 1,
  },

  sepetButon: {
    backgroundColor: Renkler.beyaz,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },

  sepetButonYazi: {
    color: Renkler.bordo,
    fontWeight: 'bold',
  },

  butonYazi: {
    color: Renkler.beyaz,
    fontWeight: 'bold',
  },

  aramaKutusu: {
    backgroundColor: Renkler.kart,
    marginHorizontal: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Renkler.cizgi,
    fontSize: 15,
    color: Renkler.baslik,
  },

  liste: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },

  yukleme: {
    flex: 1,
    justifyContent: 'center',
  },

  mesajAlani: {
    alignItems: 'center',
    marginTop: 40,
    padding: 16,
  },

  hata: {
    color: Renkler.hata,
    marginBottom: 16,
    textAlign: 'center',
  },

  bosYazi: {
    textAlign: 'center',
    color: Renkler.metin,
    marginTop: 20,
  },

  tekrarButon: {
    backgroundColor: Renkler.mavi,
    padding: 12,
    borderRadius: 8,
  },
});
