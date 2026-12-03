# 🎓 Hafta 11 Lab: Akıllı Kampüs Sorun Bildirim Uygulaması

Bu proje, **Mobil Programlama** dersi **"React Native ile Cihaz Özellikleri: Kamera, Galeri ve Konum"** laboratuvar föyü kapsamında geliştirilmiştir. Kullanıcı kampüste gördüğü bir sorunu (kırık kaldırım, yanmayan lamba, internet arızası vb.) **fotoğraflar**, açıklamasını yazar, cihazın **konumunu** ekler ve bildirimi telefona **kalıcı olarak kaydeder**. Kayıtlı bildirimler listelenir, aranır, kategoriye göre filtrelenir ve detay ekranında **harita** üzerinde gösterilir.

Proje **TypeScript kullanılmadan**, yalnızca `.js` dosyalarıyla ve **Expo Router** ile hazırlanmıştır.

Geliştirici: **[Yağmur İnci](https://github.com/YagmurInci)**

---

## 📸 Ekran Görüntüleri

### 🏠 Ana Sayfa ve Yeni Bildirim Formu
| Ana Sayfa | Yeni Bildirim Formu | Konum Alındı | Kayıt Başarılı |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/ana-sayfa.jpeg" width="200" alt="Ana Sayfa" /><br><sub><b>Şekil 1: Toplam ve bekleyen bildirim sayaçları</b></sub> | <img src="./screenshots/yeni-bildirim-formu.jpeg" width="200" alt="Yeni Bildirim Formu" /><br><sub><b>Şekil 2: Fotoğraf, başlık, kategori ve açıklama alanları</b></sub> | <img src="./screenshots/konum-alindi.jpeg" width="200" alt="Konum Alındı" /><br><sub><b>Şekil 3: Koordinatlar ve adres</b></sub> | <img src="./screenshots/kayit-basarili.jpeg" width="200" alt="Kayıt Başarılı" /><br><sub><b>Şekil 4: Bildirim kaydedildi mesajı</b></sub> |

### 🔐 İzinler ve Fotoğraf Seçimi
| Kamera İzni | Konum İzni | Galeri Seçici |
| :---: | :---: | :---: |
| <img src="./screenshots/kamera-izni.jpeg" width="240" alt="Kamera İzni" /><br><sub><b>Şekil 5: Sistem kamera izin penceresi</b></sub> | <img src="./screenshots/konum-izni.jpeg" width="240" alt="Konum İzni" /><br><sub><b>Şekil 6: Tam / yaklaşık konum izni</b></sub> | <img src="./screenshots/galeri-secici.jpeg" width="240" alt="Galeri Seçici" /><br><sub><b>Şekil 7: İzin gerektirmeyen sistem fotoğraf seçicisi</b></sub> |

### 📋 Bildirim Listesi ve Detay
| Bildirimlerim | Bildirim Detayı | Konum ve Harita |
| :---: | :---: | :---: |
| <img src="./screenshots/bildirimler.jpeg" width="240" alt="Bildirimlerim" /><br><sub><b>Şekil 8: Arama, kategori filtresi ve kartlar</b></sub> | <img src="./screenshots/bildirim-detay.jpeg" width="240" alt="Bildirim Detayı" /><br><sub><b>Şekil 9: Fotoğraf, kategori, tarih ve durum</b></sub> | <img src="./screenshots/bildirim-harita.jpeg" width="240" alt="Konum ve Harita" /><br><sub><b>Şekil 10: Adres, harita ve işlem düğmeleri</b></sub> |

---

## 🔄 Uygulamanın Çalışma Akışı

```
Ana Sayfa (/)  ──Yeni Bildirim──▶  Yeni Bildirim (/yeni-bildirim)  ──Kaydet──▶  Bildirimlerim (/bildirimler)
     │                                                                                │
     └────────────── Bildirimlerim ──────────────────────────────────▶  karta dokun ──┘
                                                                                      ▼
                                                     Bildirim Detayı (/bildirim/1733...)  ──Sil──▶ geri

        AsyncStorage (utils/storage.js) → bütün ekranların okuduğu kalıcı bildirim listesi
```

1. Ana sayfa her açıldığında (`useFocusEffect`) kayıtlı bildirimleri okur; toplam ve **Beklemede** olan bildirim sayısını gösterir.
2. **Yeni Bildirim** ekranında kameradan fotoğraf çekilir ya da galeriden seçilir, başlık / kategori / açıklama girilir ve **Mevcut Konumumu Al** ile konum alınır.
3. **Bildirimi Kaydet** ile fotoğraf, uygulamanın kalıcı klasörüne kopyalanır ve bildirim `AsyncStorage`'a yazılır; başarı titreşimi verilir.
4. **Bildirimlerim** ekranı bildirimleri listeler; başlık / açıklamaya göre arama ve kategori filtresi uygulanır.
5. Bir karta dokununca `/bildirim/[id]` açılır; fotoğraf, bilgiler, adres ve haritadaki işaretçi gösterilir. Buradan Google Haritalar açılabilir ya da bildirim silinebilir.

> Bildirimler telefonda saklanır; uygulama kapatılıp açıldığında kaybolmaz. Sunucuya gönderim bu labın kapsamında değildir.

---

## 🚀 Ekranlar

### 🏠 Ana Sayfa (`app/index.js`)
- Bordo üst bant, **Toplam Bildirim** ve **Bekleyen** sayaç kartları.
- `useFocusEffect` sayesinde başka bir ekrandan geri dönüldüğünde sayılar kendiliğinden güncellenir.
- "Nasıl kullanılır?" kartında dört adımlık kullanım rehberi bulunur.

### 📷 Yeni Bildirim (`app/yeni-bildirim.js`)
- **Kamera:** `ImagePicker.launchCameraAsync` ile fotoğraf çekilir (kırpma açık, kalite `0.6`).
- **Galeri:** `ImagePicker.launchImageLibraryAsync` ile fotoğraf seçilir. Sistem seçicisi kullanıldığı için ayrıca izin gerekmez.
- **Kategori:** Altyapı, Elektrik, İnternet, Temizlik, Donanım, Diğer.
- **Konum:** izin ve konum servisi kontrol edilir, konum alınır, ardından `reverseGeocodeAsync` ile koordinatlar adrese çevrilir.
- **Doğrulama:** başlık, açıklama, fotoğraf ve konum yoksa uyarı verilir.
- **Kaydet:** fotoğraf kalıcı klasöre kopyalanır, bildirim `durum: 'Beklemede'` ile kaydedilir, `expo-haptics` ile başarı titreşimi verilir.

### 📋 Bildirimlerim (`app/bildirimler.js`)
- `FlatList` ile fotoğraflı kartlar: başlık, kategori, açıklama (2 satır), tarih ve durum.
- **Arama:** başlık ve açıklamada Türkçe harf duyarlı (`toLocaleLowerCase('tr-TR')`) arama.
- **Filtre:** yatay kaydırılabilir kategori düğmeleri (`Tümü` dahil).
- Sonuç yoksa *"Gösterilecek bildirim bulunamadı."* mesajı çıkar.

### 📍 Bildirim Detayı (`app/bildirim/[id].js`)
- `useLocalSearchParams()` ile `id` okunur ve bildirim depodan getirilir.
- Fotoğraf, başlık, kategori, açıklama, tarih, durum, adres ve koordinatlar gösterilir.
- `react-native-maps` ile **harita** ve bildirimin konumunda **işaretçi (Marker)**.
- **Haritada Aç:** `Linking.openURL` ile Google Haritalar'da konum açılır.
- **Bildirimi Sil:** onay penceresinden sonra kayıt ve fotoğraf dosyası silinir.

---

## 🔐 İzin Yönetimi (`utils/izinler.js`)

Kamera ve konum için ortak bir `izinAl(izinDurumu, izinIste)` fonksiyonu kullanılır:

| Durum | Uygulamanın Davranışı |
| :--- | :--- |
| İzin zaten verilmiş | Hiçbir şey sorulmaz, işlem hemen başlar. |
| İzin yok | Telefonun kendi izin penceresi açılır. |
| Pencerede reddedildi | Uyarı gösterilmez; butona tekrar basınca pencere yeniden açılır. |
| Telefon pencereyi artık göstermiyor | Uygulamanın **ayarlar sayfası** açılır; izin verilip geri dönülünce işlem kendiliğinden devam eder. |

> Android bir izin iki kez, iOS ise bir kez reddedildikten sonra izin penceresini bir daha göstermez; bu işletim sisteminin kuralıdır. Bu durumda izin yalnızca ayarlardan verilebilir.
>
> `get...PermissionsAsync`'in verdiği `canAskAgain` değeri tek başına güvenilir değildir (Expo bu bilgiyi son isteğin sonucundan saklar ve eskimiş olabilir). Bu yüzden izin yoksa her zaman önce sistem penceresi istenir.

---

## 🛰️ Konumun Güvenilir Alınması

Konum alma işlemi hiçbir adımda takılı kalmayacak şekilde yazılmıştır:

- **Canlı konum:** `getCurrentPositionAsync` yerine `watchPositionAsync` ile ilk gelen konum alınır ve izleme hemen kapatılır. Böylece 15 saniyelik süre dolduğunda istek gerçekten iptal edilir; Android'de arka planda asılı kalıp sonraki denemeleri kilitlemez.
- **Yedek:** canlı konum gelmezse en fazla 10 dakikalık son bilinen konum (`getLastKnownPositionAsync`) kullanılır.
- **Konum servisi kapalıysa:** Android'de "Konumu aç" penceresi gösterilir; reddedilirse **Ayarları Aç** seçenekli uyarı çıkar.
- **Adres:** `reverseGeocodeAsync` internete bağlıdır; butonu bekletmeden arka planda en fazla 8 saniye aranır. Bulunamazsa koordinatlar yine kaydedilir.
- Her adımın bir zaman sınırı vardır (`zamanAsimiyla` yardımcı fonksiyonu); ekran kapatılırsa konum izlemesi de durdurulur.
- Android'de kamera açıkken sistem uygulamayı bellekten atarsa, ekran yeniden açıldığında `ImagePicker.getPendingResultAsync()` ile çekilen fotoğraf kurtarılır.

---

## 🧩 Hangi Dosya Ne Yapar?

| Dosya | Görevi |
| :--- | :--- |
| **`app/_layout.js`** | `Stack` navigasyonu, bordo başlık çubuğu ve ekran başlıkları. |
| **`app/index.js`** | Ana sayfa, sayaçlar ve yönlendirme düğmeleri. |
| **`app/yeni-bildirim.js`** | Kamera, galeri, konum, adres ve bildirim kaydetme. |
| **`app/bildirimler.js`** | Bildirim listesi, arama ve kategori filtresi. |
| **`app/bildirim/[id].js`** | Dinamik detay ekranı, harita, Google Haritalar ve silme. |
| **`components/Buton.js`** | Tekrar kullanılabilir buton (`baslik`, `onPress`, `renk`, `disabled` props). |
| **`utils/storage.js`** | `AsyncStorage` ile kayıt / okuma / silme ve fotoğrafı kalıcı klasöre kopyalama. |
| **`utils/izinler.js`** | Kamera ve konum için ortak izin akışı. |
| **`constants/Renkler.js`** | Bordo–mavi renk paleti; bütün ekranlar renkleri buradan okur. |

### 💾 Depolama Fonksiyonları (`utils/storage.js`)

| Fonksiyon | Yaptığı İş |
| :--- | :--- |
| `bildirimleriGetir()` | `kampus_bildirimleri` anahtarındaki listeyi okur; yoksa `[]` döner. |
| `bildirimKaydet(bildirim)` | Yeni bildirimi listenin **başına** ekler. |
| `bildirimGetir(id)` | ID'ye göre tek bildirimi bulur. |
| `bildirimSil(id)` | Bildirimi listeden çıkarır ve fotoğraf dosyasını siler. |
| `fotografKaydet(uri, id)` | Geçici fotoğrafı `documentDirectory/bildirimler/` klasörüne kopyalar. |

> Kamera / galeriden gelen fotoğraf geçici önbellekte durur ve sistem tarafından silinebilir. Bu yüzden kaydetmeden önce uygulamanın kalıcı klasörüne kopyalanır.

---

## 🧠 Kullanılan Kavramlar

| Kavram | Projedeki Yeri |
| :--- | :--- |
| **useState** | Form alanları, fotoğraf, konum, adres, yükleme durumları, arama / filtre |
| **useRef** | Aynı anda iki işlemin başlamasını engelleyen kilit, konum aboneliği |
| **useEffect** | Detay verisini çekme, bekleyen kamera sonucunu kurtarma, temizleme |
| **useFocusEffect** | Ekrana her dönüldüğünde listeyi yeniden okuma |
| **async/await + try/catch/finally** | İzin, kamera, konum ve depolama işlemleri |
| **Promise.race** | İşlemlere zaman sınırı koymak |
| **Dinamik rota** | `app/bildirim/[id].js` + `useLocalSearchParams()` |
| **AsyncStorage** | Bildirimlerin kalıcı saklanması (JSON) |
| **FlatList** | Bildirim listesi |
| **Alert / Linking / AppState** | Onay pencereleri, ayarlar / harita açma, ayarlardan dönüşü yakalama |

---

## 🧪 Test Senaryoları

| Deneme | Beklenen Sonuç |
| :--- | :--- |
| Uygulamayı ilk kez aç | Sayaçlar `0`, "Nasıl kullanılır?" kartı görünür |
| **Kamera**'ya bas (ilk kez) | Sistem kamera izin penceresi açılır |
| İzni reddet, tekrar **Kamera**'ya bas | Uyarı çıkmaz; izin penceresi yeniden açılır |
| Pencere artık gösterilmiyorken bas | Uygulama ayarları açılır; izin verip dönünce kamera açılır |
| **Galeri**'ye bas | İzin sorulmadan fotoğraf seçici açılır |
| **Mevcut Konumumu Al** | Koordinatlar gelir, buton serbest kalır, adres ardından yazılır |
| İnternet kapalıyken konum al | Koordinatlar gelir; en fazla 8 sn sonra *"Adres bilgisi alınamadı."* |
| Konum servisi kapalıyken konum al | Android'de "Konumu aç" penceresi; reddedilirse **Ayarları Aç** uyarısı |
| Eksik alanla **Kaydet** | *"Eksik bilgi"* uyarısı |
| Eksiksiz **Kaydet** | Titreşim, *"Başarılı"* mesajı, Bildirimlerim ekranı |
| Uygulamayı kapatıp aç | Bildirimler duruyor |
| Arama / kategori filtresi | Liste anında süzülür |
| Detayda **Haritada Aç** | Google Haritalar'da konum açılır |
| Detayda **Bildirimi Sil** | Onaydan sonra kayıt ve fotoğraf silinir, geri dönülür |

---

## 🎨 Renk Paleti

Renkler `constants/Renkler.js` dosyasında tek yerde tutulur. Bordo, önceki projelerimdeki (Hafta 7-2, Hafta 10) başlık rengiyle aynıdır.

| Renk | Kod | Kullanıldığı Yer |
| :--- | :--- | :--- |
| Bordo | `#480507` | Başlık çubuğu, ana sayfa bandı, sayaçlar, etiketler |
| Mavi | `#1E40AF` | Butonlar, seçili kategori, yükleme göstergesi |
| Açık mavi zemin | `#EEF2F9` | Sayfa arka planı |
| Yeşil | `#047857` | "Konum alındı" kartı |
| Turuncu | `#B45309` | Bildirim durumu |
| Kırmızı | `#B3261E` | Silme butonu |

---

## 🛠️ Kullanılan Teknolojiler

- **Expo SDK 58** ve **Expo Go**
- **Expo Router** — dosya tabanlı `Stack` navigasyon, `[id]` dinamik rota
- **expo-image-picker** — kamera ve galeri
- **expo-location** — izin, konum servisi, canlı / son bilinen konum, adres çözümleme
- **react-native-maps** — harita ve işaretçi
- **@react-native-async-storage/async-storage** — kalıcı kayıt
- **expo-file-system** (`legacy` API) — fotoğrafı kalıcı klasöre kopyalama / silme
- **expo-haptics** — başarı titreşimi
- Diğer: `expo-linking`, `expo-constants`, `expo-status-bar`, `react-native-screens`, `react-native-safe-area-context`

İzin metinleri `app.json` içinde `expo-image-picker` ve `expo-location` eklentileriyle tanımlanmıştır.

---

## 📂 Dosya Yapısı

```
Hafta11Lab/
├── app/
│   ├── _layout.js          # Stack navigasyonu ve başlık stili
│   ├── index.js            # Ana sayfa ve sayaçlar
│   ├── yeni-bildirim.js    # Kamera, galeri, konum ve kaydetme
│   ├── bildirimler.js      # Liste, arama, filtre
│   └── bildirim/
│       └── [id].js         # Dinamik detay ekranı + harita
├── components/
│   └── Buton.js            # Ortak buton bileşeni
├── utils/
│   ├── storage.js          # AsyncStorage + dosya işlemleri
│   └── izinler.js          # Ortak izin akışı
├── constants/
│   └── Renkler.js          # Bordo–mavi renk paleti
├── assets/                 # Uygulama ikonları
├── screenshots/            # Ekran görüntüleri
├── app.json                # Expo ayarları, izin metinleri
├── package.json            # Bağımlılıklar ("main": "expo-router/entry")
└── README.md
```

---

## 💻 Kurulum ve Çalıştırma

1. **Dizine geçin:**
   ```bash
   cd Hafta11Lab
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Uygulamayı başlatın:**
   ```bash
   npx expo start --go --clear
   ```

4. Terminaldeki QR kodu telefondaki **Expo Go** ile okutun. Bilgisayar ve telefon aynı ağda olmalıdır; bağlanamazsanız `npx expo start --go --tunnel` deneyebilirsiniz.

> Kamera ve konum gerçek cihazda test edilmelidir. Emülatörde kamera sanal görüntü verir, konum ise emülatör ayarlarından elle girilmelidir.

### Sık Karşılaşılan Hatalar
| Hata | Çözüm |
| :--- | :--- |
| İzin penceresi açılmıyor | İzin daha önce kalıcı reddedilmiştir; butona basınca açılan ayarlar sayfasından izni verin. |
| *"Konum alınamadı"* | Konum servisinin açık olduğundan emin olun; kapalı alandaysanız pencereye yaklaşın ya da açık alanda deneyin. |
| *"Adres bilgisi alınamadı."* | İnternet bağlantısını kontrol edin; koordinatlar yine de kaydedilir. |
| Harita boş / gri | İnternet bağlantısını kontrol edin. |
| `Unable to resolve module` | `npm install` çalıştırın ve import yollarını kontrol edin. |
