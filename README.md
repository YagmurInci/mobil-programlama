# 📱 Mobil Programlama Dersi Laboratuvar Projeleri

Bu depo, **Mobil Programlama** dersi kapsamında geliştirilen haftalık laboratuvar çalışmalarını, React Native bileşen pratiklerini ve Expo tabanlı mobil uygulamaları içermektedir.

Geliştirici: **[Yağmur İnci](https://github.com/YagmurInci)**

---

## 📑 İçindekiler ve Proje Dizini

| Hafta / Proje | Başlık | Açıklama | Teknoloji & Kütüphaneler | Durum |
| :--- | :--- | :--- | :--- | :---: |
| **[Hafta 3 Lab](./Hafta3Lab/)** | Kişisel Profil Kartı | Uzak resim, unvan, konum ve etkileşimli buton içeren profil kartı tasarımı. | React Native, Expo, Ionicons | ✅ Tamamlandı |
| **[Hafta 3 (2) Lab](./Hafta3_2Lab/)** | Gelişmiş Profil & Menü Kartı | Yerel varlıklar, çoklu aksiyon butonları ve alt navigasyon çubuğu. | React Native, Local Assets, Ionicons | ✅ Tamamlandı |
| **[Hafta 4 Lab](./Hafta4Lab/)** | Teknik Destek Paneli | FlatList, duruma göre filtreleme, responsive KPI özet kartları ve canlı durum döngüsü. | FlatList, useWindowDimensions, useState | ✅ Tamamlandı |
| **[Hafta 4 (2) Lab](./Hafta4_2Lab/)** | Arıza Bildirim Formu | Giriş alanları, çok satırlı metin, switch anahtarı, doğrulama ve dinamik sonuç kartı. | TextInput, Switch, ScrollView, Alert | ✅ Tamamlandı |
| **[Hafta 5 Lab](./Hafta5Lab/)** | Arıza Yönetim & Canlı İstatistik | Canlı talep istatistiği, modal ile detay inceleme & durum değiştirme, uzun basma ile silme. | Modal, onLongPress, Realtime Stats | ✅ Tamamlandı |
| **[Hafta 6 Lab](./Hafta6Lab/)** | Çok Sayfalı Expo Router Uygulaması | Dosya tabanlı Stack navigasyon ile Arıza Takip, Ürün Kataloğu ve Ders Programı modülleri. | Expo Router, Stack, [id] Rotaları | ✅ Tamamlandı |
| **[Hafta 7 Lab](./Hafta7Lab/)** | Tema Uyumlu Günlük Plan Ekranı | Açık/koyu temaya göre kendiliğinden değişen özel bileşenlerle hazırlanmış günlük plan ekranı. | useColorScheme, Themed Bileşenler, Özel Hook | ✅ Tamamlandı |
| **[Hafta 7 (2) Lab](./Hafta7_2Lab/)** | Kampüs Market Uygulaması | Ürün listesi, arama, ürün detayı ve ortak sepetten oluşan çok ekranlı alışveriş uygulaması. | Expo Router, Context API, FlatList, SafeAreaView | ✅ Tamamlandı |
| **[Hafta 10 Lab](./Hafta10Lab/)** | API Tabanlı E-Ticaret Uygulaması | DummyJSON API'den ürün listeleme ve arama, dinamik ürün detayı, indirimli fiyat ve Context ile ortak sepet. | fetch, async/await, useEffect, Expo Router, Context API | ✅ Tamamlandı |
| **[Hafta 11 Lab](./Hafta11Lab/)** | Akıllı Kampüs Sorun Bildirim | Kamera / galeriden fotoğraf, konum ve adres alma, kalıcı kayıt, arama / filtre ve haritalı detay ekranı. | expo-image-picker, expo-location, react-native-maps, AsyncStorage | ✅ Tamamlandı |
| **[Hafta 12 Lab](./Hafta12Lab/)** | FitTrack – Fiziksel Aktivite Takibi | Firebase Auth & Cloud Firestore, GPS rota haritası, sensörler, rozetler, istatistikler, su takibi ve hatırlatıcılar. [🌐 Web sürümü](https://yagmurinci.github.io/mobil-programlama/) | Firebase, expo-location, expo-sensors, expo-notifications, react-native-maps, react-native-svg | ✅ Tamamlandı |
| **[Hafta 13 Lab](./Hafta13Lab/)** | Finora – Kişisel Finans Uygulaması | Cüzdanlar, gelir / gider / transfer, aylık özet, planlar, CSV paylaşımı, SQLite yerel veri ve Supabase (RLS) bulut eşitlemesi. | expo-sqlite, Supabase, expo-secure-store, expo-notifications, Expo SDK 55 | ✅ Tamamlandı |
| **[my-app](./my-app/)** | Expo Router & TypeScript Şablonu | TypeScript destekli, çift sekmeli, açık/koyu tema uyumlu başlangıç şablonu. | TypeScript, Expo Tabs, Themes | ✅ Tamamlandı |

---

## 🖼️ Proje Vitrini ve Ekran Görüntüleri

> 💡 **Görselleri Ekleme Rehberi:** Sayfa ekran görüntülerinizi her bir projenin içerisindeki `screenshots/` klasörüne ekleyebilirsiniz. Aşağıdaki tablolarda görseller için hazır alanlar oluşturulmuştur.

### 📌 1. Hafta 3: Profil Kartı Uygulamaları
| Hafta 3 Temel Profil | Hafta 3 Gelişmiş Profil & Menü |
| :---: | :---: |
| <img src="./Hafta3Lab/screenshots/profil-karti.jpeg" width="280" alt="Hafta 3 Profil Kartı" /><br><sub><b>Hafta 3 Lab: Kişisel Profil Kartı</b></sub> | <img src="./Hafta3_2Lab/screenshots/gelismis-profil.jpeg" width="280" alt="Hafta 3_2 Gelişmiş Profil" /><br><sub><b>Hafta 3 (2) Lab: Buton Grubu & Alt Menü</b></sub> |

---

### 📌 2. Hafta 4: Destek Paneli ve Form Yönetimi
| Hafta 4 Teknik Destek Paneli | Hafta 4 (2) Arıza Bildirim Formu |
| :---: | :---: |
| <img src="./Hafta4Lab/screenshots/teknik-destek-paneli.jpeg" width="280" alt="Hafta 4 Destek Paneli" /><br><sub><b>Hafta 4 Lab: FlatList & KPI Kartları</b></sub> | <img src="./Hafta4_2Lab/screenshots/ariza-bildirim-formu.jpeg" width="280" alt="Hafta 4_2 Arıza Formu" /><br><sub><b>Hafta 4 (2) Lab: Form Alanları & Switch</b></sub> |

---

### 📌 3. Hafta 5: Canlı İstatistik ve Modal Yönetimi
| Hafta 5 Liste & Canlı İstatistik | Hafta 5 Detay Modalı | Hafta 5 Uzun Basma ile Silme |
| :---: | :---: | :---: |
| <img src="./Hafta5Lab/screenshots/form-ve-liste.jpeg" width="240" alt="Hafta 5 Liste" /><br><sub><b>Form & Canlı Sayaç</b></sub> | <img src="./Hafta5Lab/screenshots/talep-detay-modal.jpeg" width="240" alt="Hafta 5 Detay Modalı" /><br><sub><b>Detay & Durum Değiştirme</b></sub> | <img src="./Hafta5Lab/screenshots/kayit-silme-onayi.jpeg" width="240" alt="Hafta 5 Silme Onayı" /><br><sub><b>Uzun Basma Silme Uyarısı</b></sub> |

---

### 📌 4. Hafta 6: Expo Router Çok Sayfalı Modüller
| 1. Ana Menü | 2. Arıza Takip Sistemi | 3. Mini Ürün Kataloğu | 4. Öğrenci Ders Programı |
| :---: | :---: | :---: | :---: |
| <img src="./Hafta6Lab/screenshots/ana-menu.jpeg" width="200" alt="Ana Menü" /><br><sub><b>Hafta 6 Ana Menü</b></sub> | <img src="./Hafta6Lab/screenshots/ariza-listesi.jpeg" width="200" alt="Arıza Takip" /><br><sub><b>Arıza Listesi & Detay</b></sub> | <img src="./Hafta6Lab/screenshots/urun-katalogu.jpeg" width="200" alt="Ürün Kataloğu" /><br><sub><b>Ürün Kataloğu & Detay</b></sub> | <img src="./Hafta6Lab/screenshots/ders-programi.jpeg" width="200" alt="Ders Programı" /><br><sub><b>Ders Programı & Detay</b></sub> |

---

### 📌 5. Hafta 7: Tema Uyumlu Günlük Plan Ekranı
| Koyu Tema (Dark Mode) | Açık Tema (Light Mode) |
| :---: | :---: |
| <img src="./Hafta7Lab/screenshots/gunluk-plan-koyu-tema.jpeg" width="280" alt="Hafta 7 Koyu Tema" /><br><sub><b>Hafta 7 Lab: Koyu Temada Günlük Plan</b></sub> | <img src="./Hafta7Lab/screenshots/gunluk-plan-acik-tema.jpeg" width="280" alt="Hafta 7 Açık Tema" /><br><sub><b>Hafta 7 Lab: Açık Temada Günlük Plan</b></sub> |

---

### 📌 6. Hafta 7 (2): Kampüs Market Uygulaması
| Ürün Listesi & Arama | P101 Ürün Detayı | Ortak Sepet |
| :---: | :---: | :---: |
| <img src="./Hafta7_2Lab/screenshots/kampus-market-urun-listesi.jpeg" width="240" alt="Kampüs Market Ürün Listesi" /><br><sub><b>Ürün Listesi & Arama Kutusu</b></sub> | <img src="./Hafta7_2Lab/screenshots/kampus-market-urun-detay.jpeg" width="240" alt="Kampüs Market Ürün Detayı" /><br><sub><b>Detay & Adet Seçimi</b></sub> | <img src="./Hafta7_2Lab/screenshots/kampus-market-sepet.jpeg" width="240" alt="Kampüs Market Sepet" /><br><sub><b>Sepet & Toplam 3.200 TL</b></sub> |

### 📌 7. Hafta 10: API Tabanlı E-Ticaret Uygulaması
| Ürün Listesi | Ürün Detayı | Sepet |
| :---: | :---: | :---: |
| <img src="./Hafta10Lab/screenshots/urun-listesi.jpeg" width="240" alt="Hafta 10 Ürün Listesi" /><br><sub><b>API'den Ürünler & Arama</b></sub> | <img src="./Hafta10Lab/screenshots/urun-detay.jpeg" width="240" alt="Hafta 10 Ürün Detayı" /><br><sub><b>Dinamik Detay & İndirimli Fiyat</b></sub> | <img src="./Hafta10Lab/screenshots/sepet.jpeg" width="240" alt="Hafta 10 Sepet" /><br><sub><b>Sepet & Toplam Tutar</b></sub> |

### 📌 8. Hafta 11: Akıllı Kampüs Sorun Bildirim Uygulaması
| Ana Sayfa | Yeni Bildirim | Bildirimlerim | Bildirim Detayı |
| :---: | :---: | :---: | :---: |
| <img src="./Hafta11Lab/screenshots/ana-sayfa.jpeg" width="200" alt="Hafta 11 Ana Sayfa" /><br><sub><b>Sayaçlar & Menü</b></sub> | <img src="./Hafta11Lab/screenshots/konum-alindi.jpeg" width="200" alt="Hafta 11 Yeni Bildirim" /><br><sub><b>Fotoğraf & Konum</b></sub> | <img src="./Hafta11Lab/screenshots/bildirimler.jpeg" width="200" alt="Hafta 11 Bildirimlerim" /><br><sub><b>Arama & Filtre</b></sub> | <img src="./Hafta11Lab/screenshots/bildirim-harita.jpeg" width="200" alt="Hafta 11 Bildirim Detayı" /><br><sub><b>Detay & Harita</b></sub> |

### 📌 9. Hafta 12: FitTrack – Fiziksel Aktivite Takip Uygulaması
| Ana Sayfa & Su Takibi | Canlı Aktivite & Rota | İstatistikler | Profil & VKİ |
| :---: | :---: | :---: | :---: |
| <img src="./Hafta12Lab/screenshots/ana-sayfa.jpeg" width="200" alt="Hafta 12 Ana Sayfa" /><br><sub><b>Hedef Halkası & Su Takibi</b></sub> | <img src="./Hafta12Lab/screenshots/aktivite-rota.jpeg" width="200" alt="Hafta 12 Rota Haritası" /><br><sub><b>GPS Rota & Sensörler</b></sub> | <img src="./Hafta12Lab/screenshots/istatistikler.jpeg" width="200" alt="Hafta 12 İstatistikler" /><br><sub><b>Günlük/Haftalık/Aylık Grafik</b></sub> | <img src="./Hafta12Lab/screenshots/profil.jpeg" width="200" alt="Hafta 12 Profil" /><br><sub><b>Hedef, VKİ & Hatırlatıcılar</b></sub> |

### 📌 10. Hafta 13: Finora – Kişisel Finans Uygulaması
| Cüzdan Bakiyeleri | Aylık Özet & Bütçe | İşlem Geçmişi | Planlar |
| :---: | :---: | :---: | :---: |
| <img src="./Hafta13Lab/screenshots/cuzdan.png" width="200" alt="Hafta 13 Cüzdan" /><br><sub><b>Nakit & Banka</b></sub> | <img src="./Hafta13Lab/screenshots/ozet.png" width="200" alt="Hafta 13 Özet" /><br><sub><b>Toplam, Bütçe & Dağılım</b></sub> | <img src="./Hafta13Lab/screenshots/gecmis.png" width="200" alt="Hafta 13 Geçmiş" /><br><sub><b>Gelir, Gider & Transfer</b></sub> | <img src="./Hafta13Lab/screenshots/plan.png" width="200" alt="Hafta 13 Plan" /><br><sub><b>Bütçe, Hedef & Abonelik</b></sub> |

---

## 🔍 Projelerin Detaylı İncelemesi

### 🔹 [Hafta 3 Lab: Kişisel Profil Kartı](./Hafta3Lab/)
- **Özet:** React Native'in `View`, `Text`, `Image`, `Pressable` bileşenleri kullanılarak oluşturulmuş kart tasarımı.
- **Teknik Detaylar:** `StyleSheet.create` ile özel flex düzeni, dairesel profil çerçevesi ve Ionicons ikon entegrasyonu.

### 🔹 [Hafta 3 (2) Lab: Gelişmiş Profil & Menü](./Hafta3_2Lab/)
- **Özet:** Yerel resim varlığı (`require('./assets/caticon2.png')`), çoklu aksiyon butonları (Profil Görüntüle ve İletişim) ve alt araç çubuğu (Ana Sayfa, Favoriler, Ayarlar).
- **Teknik Detaylar:** `elevation: 5`, esnek buton ızgarası (`flexDirection: 'row'`, `gap: 10`).

### 🔹 [Hafta 4 Lab: Bilgi İşlem Teknik Destek Paneli](./Hafta4Lab/)
- **Özet:** 8 farklı mock talep içeren yönetim paneli. Ekran boyutuna duyarlı (responsive) 4 KPI özet kartı (Toplam, Açık, İşlemde, Tamamlanan).
- **Teknik Detaylar:** `useWindowDimensions` kancası ile ekran genişliği bazlı kart boyutlandırma, `FlatList` ile performanslı listeleme, anlık filtreleme butonları ve talep durumunu adım adım ilerleten aksiyon butonları.

### 🔹 [Hafta 4 (2) Lab: Teknik Destek Talep Formu](./Hafta4_2Lab/)
- **Özet:** Kullanıcıların Ad Soyad, Birim, Arıza Başlığı ve Arıza Açıklaması girdiği kapsamlı arıza bildirim formu.
- **Teknik Detaylar:** Kategori seçici butonları, öncelik seçimi, `Switch` ile acil müdahale opsiyonu, form temizleme ve başarılı gönderim sonrasında dinamik Son Talep Kartı gösterimi.

### 🔹 [Hafta 5 Lab: Arıza Yönetim & Canlı İstatistik](./Hafta5Lab/)
- **Özet:** Form ile girilen yeni talepleri listenin başına ekleyen, canlı olarak toplam ve tamamlanan talepleri sayan sistem.
- **Teknik Detaylar:** 
  - Dokunma (`onPress`) ile açılan tam detay `Modal` penceresi.
  - Modal içerisinden talebin durumunu ("Bekliyor", "İşlemde", "Tamamlandı") anında güncelleyebilme.
  - Kart üzerine uzun basma (`onLongPress`) ile silme onay uyarısı (`Alert.alert`).

### 🔹 [Hafta 6 Lab: Expo Router Çok Sayfalı Gezinme](./Hafta6Lab/)
- **Özet:** Dosya tabanlı (file-based) modern Expo Router Stack navigasyonu. Tek proje altında 3 farklı bağımsız uygulama:
  1. **Arıza Takip Sistemi (`/ariza`):** Arıza listesi ve dinamik `[id].jsx` detay sayfası.
  2. **Mini Ürün Kataloğu (`/urun`):** Teknoloji ürünleri ve detay sayfası.
  3. **Öğrenci Ders Programı (`/ders`):** Haftalık ders takvimi ve detay sayfası.
- **Teknik Detaylar:** `router.push()`, `router.back()`, `useLocalSearchParams()`, `app/_layout.jsx` üzerinde özel bordo başlık stili (`#480507`).

### 🔹 [Hafta 7 Lab: Tema Uyumlu Günlük Plan Ekranı](./Hafta7Lab/)
- **Özet:** Derste yazılan `ThemedView`, `ThemedText`, `ThemedCard`, `ThemedLogo` ve `Spacer` bileşenleriyle hazırlanmış, logo, başlık, "Bugünün Önceliği" kartı ve günlük görev kartlarından oluşan plan ekranı.
- **Teknik Detaylar:** `constants/Colors.js` içinde açık/koyu renk paleti, `useColorScheme()` tabanlı özel `useTheme` hook'u, görevlerin diziden `map()` ile karta dönüştürülmesi ve `app.json` üzerindeki `userInterfaceStyle` ayarı ile dark mode testi.

### 🔹 [Hafta 7 (2) Lab: Kampüs Market Uygulaması](./Hafta7_2Lab/)
- **Özet:** Boş (blank) Expo şablonundan başlanıp Expo Router elle kurularak hazırlanmış alışveriş uygulaması. Üç ekran: ada göre aramalı **Ürünler** (`/`), kimliğe göre **Ürün detayı** (`/urun/[id]`) ve **Sepetim** (`/sepet`).
- **Teknik Detaylar:** `createContext` + `useSepet` hook'u ile bütün ekranların paylaştığı ortak sepet (`sepeteEkle`, `adetArtir`, `adetAzalt`, `urunKaldir`, `sepetiBosalt`), stok sınırı kontrolü, `reduce` ile toplam adet / tutar hesabı, `FlatList` + `TextInput` araması ve `SafeAreaView` ile güvenli alan.

### 🔹 [Hafta 10 Lab: API Tabanlı E-Ticaret Uygulaması](./Hafta10Lab/)
- **Özet:** Blank Expo şablonu + elle kurulan Expo Router ile hazırlanmış, ürünleri **DummyJSON** REST API'sinden çeken üç ekranlı uygulama: **Ürünler** (`/`), **Ürün detayı** (`/urun/[id]`) ve **Sepetim** (`/sepet`).
- **Teknik Detaylar:** `fetch` + `async/await` + `try/catch/finally` ile yükleme / hata / veri durumları, `useEffect` ile veri çekme ve temizleme fonksiyonu, `useLocalSearchParams` ile dinamik ID, Fragment kullanımı, `useSepet` custom hook'u ile ortak sepet; öğrenci görevleri olarak kartta puan, `Sepetim (n)` sayacı, indirimli fiyat hesabı ve API üzerinden ürün arama.

### 🔹 [Hafta 11 Lab: Akıllı Kampüs Sorun Bildirim Uygulaması](./Hafta11Lab/)
- **Özet:** Kampüsteki sorunları fotoğraf, açıklama, kategori ve konumla bildiren dört ekranlı uygulama: **Ana sayfa** (`/`), **Yeni bildirim** (`/yeni-bildirim`), **Bildirimlerim** (`/bildirimler`) ve **Bildirim detayı** (`/bildirim/[id]`).
- **Teknik Detaylar:** `expo-image-picker` ile kamera / galeri, `expo-location` ile izin, konum ve adres çözümleme (zaman sınırlı, takılmayan konum akışı), ortak izin fonksiyonu (reddedilince pencereyi yeniden açma, gerekirse ayarlara yönlendirme), `AsyncStorage` + `expo-file-system` ile kalıcı kayıt, `react-native-maps` ile harita ve `expo-haptics` ile titreşim.

### 🔹 [Hafta 12 Lab: FitTrack – Fiziksel Aktivite Takip Uygulaması](./Hafta12Lab/)
- **Özet:** Firebase Authentication ve Cloud Firestore altyapısıyla kullanıcı hesaplarını yöneten, yürüyüş / koşu / bisiklet aktivitelerini GPS, kronometre ve hareket sensörleriyle takip eden kapsamlı fitness uygulaması. Ekstra özellik olarak günlük su tüketimi takibi, periyodik su içme hatırlatıcısı, boy/kilo üzerinden VKİ (BMI) hesabı ve kiloya duyarlı kalori hesabı eklenmiştir.
- **Teknik Detaylar:** Expo Router `(auth)` ve `(main)` gruplu navigasyon (5 ana sekme + gizli `istatistik` ve `sensorler` ekranları), Haversine formülü ve segmentli `react-native-maps` rota çizimi, `expo-sensors` (`Pedometer`, `Accelerometer`, `Gyroscope`), `expo-notifications` ile günlük aktivite / su / hedef / rozet bildirimleri, `react-native-svg` ile hedef halkası ve grafikler, Firestore `runTransaction` tabanlı rozet kazanma ve kullanıcı izolasyonlu güvenlik kuralları. Önceki projelerle uyumlu **bordo–mavi (`#480507` / `#1E40AF`)** renk paleti ve `.env` tabanlı Firebase yapılandırması kullanılmıştır.
- **Web Sürümü:** `react-native-web` ile tarayıcıya uyarlanıp GitHub Pages'te yayınlandı → **[yagmurinci.github.io/mobil-programlama](https://yagmurinci.github.io/mobil-programlama/)** (GPS, sensörler ve bildirimler yalnızca mobilde çalışır).

### 🔹 [Hafta 13 Lab: Finora – Kişisel Finans Uygulaması](./Hafta13Lab/)
- **Özet:** Cüzdanlar, gelir / gider / transfer kayıtları, aylık özet ve bütçe, işlem geçmişi, planlar (bütçe, hedef, abonelik) ve CSV paylaşımı sunan kişisel finans uygulaması.
- **Teknik Detaylar:** Expo SDK 55, `expo-sqlite` ile ilişkisel yerel veri (tutarlar tam sayı kuruş, tek satırlı transfer, `balances` görünümü), Supabase Auth ve Row Level Security korumalı sürümlü JSONB bulut eşitlemesi, `expo-secure-store` ile oturum saklama, 9 otomatik test. Expo Go uyumluluğu için `expo-notifications` tembel yüklenir.

### 🔹 [my-app: Expo Router & TypeScript Şablonu](./my-app/)
- **Özet:** Modern sekmeli (Tabs) yönlendirme yapısı, açık/koyu tema kontrolü ve TypeScript tip güvenliği.

---

## 🛠️ Genel Gereksinimler ve Kurulum

Projelerin tamamı **Node.js** ve **Expo** ortamında çalışacak şekilde hazırlanmıştır.

### 1. Depoyu Klonlayın
```bash
git clone https://github.com/YagmurInci/mobil-programlama.git
cd mobil-programlama
```

### 2. İlgili Projeyi Çalıştırma
Çalıştırmak istediğiniz projenin klasörüne girip bağımlılıkları yükleyin ve Expo'yu başlatın:

```bash
# Örnek olarak Hafta 6 projesini çalıştırmak için:
cd Hafta6Lab
npm install
npx expo start
```

### 3. Cihazda Önizleme
- **Fiziksel Cihaz:** Terminalde çıkan QR kodu telefonunuzdaki **Expo Go** uygulaması ile okutun.
- **Android Emülatör:** Terminal açıkken `a` tuşuna basın.
- **Web Tarayıcı:** Terminal açıkken `w` tuşuna basın.

---

## 👤 İletişim & Katkı

- **GitHub:** [@YagmurInci](https://github.com/YagmurInci)
- **Proje Bağlantısı:** [https://github.com/YagmurInci/mobil-programlama](https://github.com/YagmurInci/mobil-programlama)
