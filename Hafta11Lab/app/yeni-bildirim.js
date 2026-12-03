import { useState, useRef, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Platform,
  Linking,
} from 'react-native';

import { useRouter } from 'expo-router';

import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Haptics from 'expo-haptics';

import Buton from '../components/Buton';

import {
  fotografKaydet,
  bildirimKaydet,
} from '../utils/storage';
import { izinAl } from '../utils/izinler';
import { Renkler } from '../constants/Renkler';

const KATEGORILER = [
  'Altyapı',
  'Elektrik',
  'İnternet',
  'Temizlik',
  'Donanım',
  'Diğer',
];

// Verilen işlem süresi içinde bitmezse hata verir.
function zamanAsimiyla(islem, sure) {
  let zamanlayici;

  const zamanAsimi = new Promise((_, reddet) => {
    zamanlayici = setTimeout(
      () => reddet(new Error('Zaman aşımı')),
      sure
    );
  });

  return Promise.race([islem, zamanAsimi]).finally(() =>
    clearTimeout(zamanlayici)
  );
}

export default function YeniBildirim() {
  const router = useRouter();

  const [baslik, setBaslik] = useState('');
  const [aciklama, setAciklama] = useState('');
  const [kategori, setKategori] = useState('Altyapı');
  const [fotograf, setFotograf] = useState(null);
  const [konum, setKonum] = useState(null);
  const [adres, setAdres] = useState('');
  const [konumYukleniyor, setKonumYukleniyor] =
    useState(false);

  const [kaydediliyor, setKaydediliyor] =
    useState(false);

  // Aynı işlem bitmeden butona tekrar basılırsa ikinci çağrıyı engeller.
  // (State güncellemesi gecikmeli olduğu için ref kullanılır.)
  const islemSuruyor = useRef(false);

  // Android'de kamera açıkken sistem uygulamayı bellekten atabilir.
  // Bu durumda çekilen fotoğraf kaybolmasın diye ekran açılınca
  // bekleyen sonucu kontrol ederiz.
  useEffect(() => {
    if (Platform.OS !== 'android') return;

    ImagePicker.getPendingResultAsync()
      .then(sonuc => {
        if (sonuc && !sonuc.canceled && sonuc.assets?.length > 0) {
          setFotograf(sonuc.assets[0].uri);
        }
      })
      .catch(() => {});
  }, []);

  // 1. Kamera ile fotoğraf çekme

  async function fotografCek() {
    if (islemSuruyor.current) return;
    islemSuruyor.current = true;

    try {
      const izinVar = await izinAl(
        ImagePicker.getCameraPermissionsAsync,
        ImagePicker.requestCameraPermissionsAsync
      );

      if (!izinVar) return;

      const sonuc = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        quality: 0.6,
      });

      if (!sonuc.canceled && sonuc.assets?.length > 0) {
        setFotograf(sonuc.assets[0].uri);
      }

    } catch (hata) {
      console.log('Kamera hatası:', hata);
      Alert.alert('Hata', 'Kamera açılamadı.');

    } finally {
      islemSuruyor.current = false;
    }
  }

  // 2. Galeriden fotoğraf seçme

  async function galeridenSec() {
    if (islemSuruyor.current) return;
    islemSuruyor.current = true;

    try {
      const sonuc =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.6,
        });

      if (!sonuc.canceled && sonuc.assets?.length > 0) {
        setFotograf(sonuc.assets[0].uri);
      }

    } catch (hata) {
      console.log('Galeri hatası:', hata);
      Alert.alert('Hata', 'Galeri açılamadı.');

    } finally {
      islemSuruyor.current = false;
    }
  }

  // Konum izleme aboneliği; ekran kapanırsa da durdurulur.
  const konumAboneligi = useRef(null);
  const ekranAcik = useRef(true);

  useEffect(() => {
    ekranAcik.current = true;

    return () => {
      ekranAcik.current = false;
      konumAboneligi.current?.remove();
      konumAboneligi.current = null;
    };
  }, []);

  function izlemeyiDurdur() {
    konumAboneligi.current?.remove();
    konumAboneligi.current = null;
  }

  // İlk gelen konumu alır ve izlemeyi hemen kapatır.
  // getCurrentPositionAsync yerine bu kullanılır: o fonksiyon zaman
  // aşımında iptal edilemez, Android'de arka planda çalışmaya devam eder
  // ve sonraki çağrıları da kilitleyebilir. İzleme ise remove() ile
  // gerçekten durdurulur.
  function ilkKonumuBekle(sure) {
    return new Promise((coz, reddet) => {
      let bitti = false;

      const zamanlayici = setTimeout(() => {
        if (bitti) return;
        bitti = true;
        izlemeyiDurdur();
        reddet(new Error('Konum zaman aşımı'));
      }, sure);

      Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 1000,
          distanceInterval: 0,
        },
        konumBilgisi => {
          if (bitti) return;
          bitti = true;
          clearTimeout(zamanlayici);
          izlemeyiDurdur();
          coz(konumBilgisi);
        },
        hataMesaji => {
          if (bitti) return;
          bitti = true;
          clearTimeout(zamanlayici);
          izlemeyiDurdur();
          reddet(new Error(hataMesaji));
        }
      )
        .then(abonelik => {
          // Abonelik, konum geldikten ya da süre dolduktan sonra
          // oluşmuş olabilir; o durumda hemen kapat.
          if (bitti || !ekranAcik.current) {
            abonelik.remove();
          } else {
            konumAboneligi.current = abonelik;
          }
        })
        .catch(hata => {
          if (bitti) return;
          bitti = true;
          clearTimeout(zamanlayici);
          reddet(hata);
        });
    });
  }

  // Önce canlı konumu dener; alamazsa son bilinen konuma düşer.
  async function guncelKonumuGetir() {
    try {
      return await ilkKonumuBekle(15000);

    } catch (hata) {
      console.log('Güncel konum alınamadı:', hata);

      const sonKonum = await zamanAsimiyla(
        Location.getLastKnownPositionAsync({
          maxAge: 10 * 60 * 1000,
        }),
        3000
      ).catch(() => null);

      if (sonKonum) return sonKonum;

      throw hata;
    }
  }

  // Adres çözümleme ağa bağlıdır ve bazen hiç cevap vermez.
  // Bu yüzden konum butonunu bekletmeden arka planda yapılır.
  async function adresiBul(koordinatlar) {
    setAdres('Adres aranıyor...');

    try {
      const adresler = await zamanAsimiyla(
        Location.reverseGeocodeAsync(koordinatlar),
        8000
      );

      if (!ekranAcik.current) return;

      if (adresler.length > 0) {
        const a = adresler[0];

        const adresMetni = [
          a.street,
          a.district,
          a.city || a.subregion,
          a.region,
          a.country,
        ]
          .filter(Boolean)
          .join(', ');

        setAdres(adresMetni || 'Adres bulunamadı.');
      } else {
        setAdres('Adres bulunamadı.');
      }

    } catch (hata) {
      // Adres bulunamasa da koordinatlar korunur.
      console.log('Adres alınamadı:', hata);
      if (ekranAcik.current) setAdres('Adres bilgisi alınamadı.');
    }
  }

  // 3. Mevcut konumu alma

  async function konumAl() {
    if (islemSuruyor.current) return;
    islemSuruyor.current = true;
    setKonumYukleniyor(true);

    try {
      const izinVar = await izinAl(
        Location.getForegroundPermissionsAsync,
        Location.requestForegroundPermissionsAsync
      );

      if (!izinVar) return;

      let servisAcik = await zamanAsimiyla(
        Location.hasServicesEnabledAsync(),
        5000
      ).catch(() => true);

      // Android'de konum servisi kapalıysa alttan açılan
      // "Konumu aç" penceresini göster.
      if (!servisAcik && Platform.OS === 'android') {
        try {
          await zamanAsimiyla(
            Location.enableNetworkProviderAsync(),
            30000
          );
          servisAcik = await Location.hasServicesEnabledAsync();
        } catch {
          // Kullanıcı pencerede "Hayır" dedi; aşağıda uyarı gösterilir.
          servisAcik = false;
        }
      }

      if (!servisAcik) {
        Alert.alert(
          'Konum kapalı',
          'Cihazın konum servisini açınız.',
          [
            { text: 'Vazgeç', style: 'cancel' },
            {
              text: 'Ayarları Aç',
              onPress: () => Linking.openSettings(),
            },
          ]
        );
        return;
      }

      const sonuc = await guncelKonumuGetir();

      if (!ekranAcik.current) return;

      const koordinatlar = {
        latitude: sonuc.coords.latitude,
        longitude: sonuc.coords.longitude,
      };

      setKonum(koordinatlar);

      // Beklenmez: buton hemen serbest kalır.
      adresiBul(koordinatlar);

    } catch (hata) {
      console.log('Konum hatası:', hata);
      Alert.alert(
        'Hata',
        'Konum alınamadı. Konumun açık olduğundan emin olup ' +
          'açık alanda tekrar deneyiniz.'
      );

    } finally {
      islemSuruyor.current = false;
      if (ekranAcik.current) setKonumYukleniyor(false);
    }
  }

  // 4. Bildirimi kaydetme

  async function kaydet() {
    if (kaydediliyor) return;

    if (!baslik.trim() || !aciklama.trim()) {
      Alert.alert(
        'Eksik bilgi',
        'Başlık ve açıklama giriniz.'
      );
      return;
    }

    if (!fotograf) {
      Alert.alert('Eksik bilgi', 'Fotoğraf ekleyiniz.');
      return;
    }

    if (!konum) {
      Alert.alert('Eksik bilgi', 'Konum bilgisi alınız.');
      return;
    }

    setKaydediliyor(true);

    try {
      const id = Date.now().toString();

      const kaliciFotograf =
        await fotografKaydet(fotograf, id);

      const yeniBildirim = {
        id: id,
        baslik: baslik.trim(),
        aciklama: aciklama.trim(),
        kategori: kategori,
        fotograf: kaliciFotograf,
        konum: konum,
        adres: adres === 'Adres aranıyor...' ? '' : adres,
        tarih: new Date().toISOString(),
        durum: 'Beklemede',
      };

      await bildirimKaydet(yeniBildirim);

      // Titreşim desteklenmese bile kayıt tamamlanır.
      try {
        await Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success
        );
      } catch {
        console.log('Haptics kullanılamadı.');
      }

      Alert.alert(
        'Başarılı',
        'Bildiriminiz kaydedildi.',
        [
          {
            text: 'Tamam',
            onPress: () =>
              router.replace('/bildirimler'),
          },
        ]
      );

    } catch {
      Alert.alert(
        'Hata',
        'Bildirim kaydedilemedi.'
      );

    } finally {
      setKaydediliyor(false);
    }
  }

  // 5. Sayfanın arayüzü

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled"
    >

      <Text style={styles.etiket}>
        Sorunun fotoğrafı
      </Text>

      {fotograf ? (
        <Image
          source={{ uri: fotograf }}
          style={styles.fotograf}
        />
      ) : (
        <View style={styles.fotografBos}>
          <Text style={{ fontSize: 45 }}>📷</Text>
          <Text>Henüz fotoğraf eklenmedi.</Text>
        </View>
      )}

      <View style={styles.satir}>
        <View style={{ flex: 1 }}>
          <Buton
            baslik="Kamera"
            onPress={fotografCek}
            disabled={kaydediliyor}
          />
        </View>

        <View style={{ flex: 1 }}>
          <Buton
            baslik="Galeri"
            renk={Renkler.bordo}
            onPress={galeridenSec}
            disabled={kaydediliyor}
          />
        </View>
      </View>

      <Text style={styles.etiket}>
        Sorun başlığı
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Örn: Kaldırım arızası"
        value={baslik}
        onChangeText={setBaslik}
      />

      <Text style={styles.etiket}>
        Sorun kategorisi
      </Text>

      <View style={styles.kategoriler}>

        {KATEGORILER.map(item => (
          <Pressable
            key={item}
            onPress={() => setKategori(item)}
            style={[
              styles.kategori,
              kategori === item && styles.seciliKategori,
            ]}
          >
            <Text
              style={{
                color: kategori === item
                  ? Renkler.beyaz
                  : Renkler.mavi,
              }}
            >
              {item}
            </Text>
          </Pressable>
        ))}

      </View>

      <Text style={styles.etiket}>
        Açıklama
      </Text>

      <TextInput
        style={[styles.input, styles.aciklama]}
        placeholder="Sorunu ayrıntılı olarak açıklayınız."
        value={aciklama}
        onChangeText={setAciklama}
        multiline
      />

      <Text style={styles.etiket}>
        Konum bilgisi
      </Text>

      <Buton
        baslik={
          konumYukleniyor
            ? 'Konum alınıyor...'
            : '📍 Mevcut Konumumu Al'
        }
        onPress={konumAl}
        disabled={konumYukleniyor || kaydediliyor}
      />

      {konumYukleniyor && (
        <ActivityIndicator
          size="large"
          color={Renkler.mavi}
        />
      )}

      {konum && (
        <View style={styles.konumKart}>

          <Text style={styles.konumBaslik}>
            ✓ Konum alındı
          </Text>

          <Text>
            Enlem: {konum.latitude.toFixed(6)}
          </Text>

          <Text>
            Boylam: {konum.longitude.toFixed(6)}
          </Text>

          <Text>
            Adres: {adres || 'Adres bulunamadı.'}
          </Text>

        </View>
      )}

      <Buton
        baslik={
          kaydediliyor
            ? 'Kaydediliyor...'
            : 'Bildirimi Kaydet'
        }
        onPress={kaydet}
        disabled={kaydediliyor || konumYukleniyor}
      />

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 10,
    paddingBottom: 40,
  },
  etiket: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Renkler.bordo,
    marginTop: 5,
  },
  fotograf: {
    width: '100%',
    height: 210,
    borderRadius: 12,
  },
  fotografBos: {
    height: 180,
    borderRadius: 12,
    backgroundColor: Renkler.maviAcik,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  satir: {
    flexDirection: 'row',
    gap: 10,
  },
  input: {
    backgroundColor: Renkler.kart,
    borderWidth: 1,
    borderColor: Renkler.cizgi,
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
  },
  aciklama: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  kategoriler: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kategori: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: Renkler.maviAcik,
    borderRadius: 20,
  },
  seciliKategori: {
    backgroundColor: Renkler.mavi,
  },
  konumKart: {
    padding: 15,
    backgroundColor: Renkler.basariZemin,
    borderRadius: 10,
    gap: 6,
  },
  konumBaslik: {
    fontWeight: 'bold',
    color: Renkler.basari,
  },
});
