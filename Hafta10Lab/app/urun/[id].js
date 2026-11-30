import React, { useEffect, useState } from 'react';

import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';

import { Renkler } from '../../constants/Renkler';

import { SafeAreaView } from 'react-native-safe-area-context';

import {
  Stack,
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import { useSepet } from '../../context/SepetContext';

export default function UrunDetay() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { sepeteEkle } = useSepet();

  const [urun, setUrun] = useState(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState('');

  useEffect(() => {
    let aktif = true;

    async function urunGetir() {
      try {
        setYukleniyor(true);
        setHata('');
        setUrun(null);

        const cevap = await fetch(
          `https://dummyjson.com/products/${id}`
        );

        if (!cevap.ok) {
          throw new Error('Ürün bulunamadı.');
        }

        const veri = await cevap.json();

        if (aktif) {
          setUrun(veri);
        }
      } catch (error) {
        if (aktif) {
          setHata(error.message);
        }
      } finally {
        if (aktif) {
          setYukleniyor(false);
        }
      }
    }

    if (id) {
      urunGetir();
    }

    return () => {
      aktif = false;
    };
  }, [id]);

  // Görev 3: İndirimli fiyat = Fiyat × (1 − İndirimOranı / 100)
  // Yalnızca görüntüleme amaçlıdır; sepet toplamı normal fiyatı kullanır.
  const indirimOrani = urun?.discountPercentage ?? 0;
  const indirimliFiyat = urun
    ? urun.price * (1 - indirimOrani / 100)
    : 0;

  return (
    <>
      <Stack.Screen
        options={{
          title: urun ? urun.title : 'Ürün Detayı',
        }}
      />

      <SafeAreaView
        style={styles.container}
        edges={['bottom', 'left', 'right']}
      >
        {yukleniyor ? (
          <ActivityIndicator
            size="large"
            color={Renkler.mavi}
            style={styles.yukleme}
          />
        ) : hata ? (
          <View style={styles.mesajAlani}>
            <Text style={styles.hata}>{hata}</Text>
          </View>
        ) : urun ? (
          <ScrollView contentContainerStyle={styles.icerik}>
            <Image
              source={{ uri: urun.thumbnail }}
              style={styles.resim}
              resizeMode="contain"
            />

            <Text style={styles.baslik}>
              {urun.title}
            </Text>

            <Text style={styles.fiyat}>
              ${urun.price.toFixed(2)}
            </Text>

            {indirimOrani > 0 && (
              <View style={styles.indirimKutusu}>
                <Text style={styles.indirimOrani}>
                  İndirim oranı: %{indirimOrani.toFixed(2)}
                </Text>
                <Text style={styles.indirimliFiyat}>
                  İndirimli fiyat: ${indirimliFiyat.toFixed(2)}
                </Text>
              </View>
            )}

            <Text style={styles.kategori}>
              Kategori: {urun.category}
            </Text>

            <Text style={styles.puan}>
              Puan: {urun.rating}
            </Text>

            <Text style={styles.aciklamaBaslik}>
              Ürün Açıklaması
            </Text>

            <Text style={styles.aciklama}>
              {urun.description}
            </Text>

            <Pressable
              style={styles.buton}
              onPress={() => {
                sepeteEkle(urun);
                router.push('/sepet');
              }}
            >
              <Text style={styles.butonYazi}>
                Sepete Ekle
              </Text>
            </Pressable>
          </ScrollView>
        ) : (
          <Text style={styles.hata}>
            Ürün bilgisi bulunamadı.
          </Text>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Renkler.kart,
  },

  yukleme: {
    flex: 1,
    justifyContent: 'center',
  },

  mesajAlani: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  icerik: {
    padding: 20,
    paddingBottom: 35,
  },

  resim: {
    width: '100%',
    height: 240,
    marginBottom: 20,
  },

  baslik: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Renkler.baslik,
    marginBottom: 12,
  },

  fiyat: {
    fontSize: 23,
    fontWeight: 'bold',
    color: Renkler.mavi,
    marginBottom: 12,
  },

  indirimKutusu: {
    backgroundColor: Renkler.basariZemin,
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },

  indirimOrani: {
    fontSize: 15,
    color: Renkler.basari,
    marginBottom: 4,
  },

  indirimliFiyat: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Renkler.basari,
  },

  kategori: {
    fontSize: 15,
    color: Renkler.metin,
    marginBottom: 8,
  },

  puan: {
    fontSize: 15,
    color: Renkler.metin,
    marginBottom: 20,
  },

  aciklamaBaslik: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Renkler.bordo,
    marginBottom: 8,
  },

  aciklama: {
    fontSize: 15,
    lineHeight: 24,
    color: Renkler.aciklama,
    marginBottom: 25,
  },

  buton: {
    backgroundColor: Renkler.mavi,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },

  butonYazi: {
    color: Renkler.beyaz,
    fontSize: 16,
    fontWeight: 'bold',
  },

  hata: {
    fontSize: 16,
    color: Renkler.hata,
    textAlign: 'center',
  },
});
