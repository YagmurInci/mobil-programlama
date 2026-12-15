# 🎓 Hafta 12 Lab: FitTrack – Fiziksel Aktivite Takip Uygulaması

Bu proje, **Mobil Programlama** dersi **Hafta 12** laboratuvar çalışması kapsamında geliştirilen kapsamlı bir **Fiziksel Aktivite ve Sağlıklı Yaşam Takip** uygulamasıdır. Kullanıcılar **Firebase Authentication** ile kendi hesaplarını oluşturabilir, yürüyüş / koşu / bisiklet aktivitelerini **GPS**, **kronometre** ve **hareket sensörleri** ile canlı takip edebilir, katettikleri rotayı **harita** üzerinde görebilir ve tüm verilerini **Cloud Firestore** üzerinde güvenle saklayabilir.

Bunlara ek olarak uygulamada **günlük su tüketimi (hidrasyon) takibi**, **periyodik su içme hatırlatıcısı**, **boy/kilo üzerinden VKİ (BMI) hesaplayıcı** ve **kiloya duyarlı kalori hesabı** özellikleri de yer almaktadır.

Proje **TypeScript kullanılmadan**, yalnızca `.js` dosyalarıyla ve **Expo Router** ile hazırlanmıştır.

Geliştirici: **[Yağmur İnci](https://github.com/YagmurInci)**

🌐 **Canlı web sürümü:** **[yagmurinci.github.io/mobil-programlama](https://yagmurinci.github.io/mobil-programlama/)** — tarayıcıdan hesap açıp uygulamayı deneyebilirsiniz (ayrıntılar: [Web Sürümü](#-web-sürümü-github-pages)).

---

## 📸 Ekran Görüntüleri

### 🔐 Giriş, Kayıt ve Ana Sayfa
| Giriş Ekranı | Kayıt Ekranı | Ana Sayfa (Dashboard) | Su Takibi Kartı |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/giris.jpeg" width="200" alt="FitTrack Giriş Ekranı" /><br><sub><b>Şekil 1: Giriş ve hatalı şifre uyarısı</b></sub> | <img src="./screenshots/kayit.jpeg" width="200" alt="FitTrack Kayıt Ekranı" /><br><sub><b>Şekil 2: Yeni hesap oluşturma</b></sub> | <img src="./screenshots/ana-sayfa.jpeg" width="200" alt="FitTrack Ana Sayfa" /><br><sub><b>Şekil 3: Günlük adım halkası ve özet</b></sub> | <img src="./screenshots/su-takibi.jpeg" width="200" alt="Günlük Su Takibi" /><br><sub><b>Şekil 4: Hidrasyon takibi ve hatırlatıcı durumu</b></sub> |

### 🏃 Canlı Aktivite, GPS Haritası ve Sensörler
| Aktivite Başlatma | Canlı Takip ve Sayaçlar | GPS Rota Haritası | Canlı Sensörler |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/aktivite-hazir.jpeg" width="200" alt="Aktivite Seçimi" /><br><sub><b>Şekil 5: Tür seçimi ve manuel giriş</b></sub> | <img src="./screenshots/aktivite-canli.jpeg" width="200" alt="Canlı Aktivite" /><br><sub><b>Şekil 6: Süre, mesafe, hız ve kalori</b></sub> | <img src="./screenshots/aktivite-rota.jpeg" width="200" alt="GPS Rota Haritası" /><br><sub><b>Şekil 7: Segmentli canlı rota çizimi</b></sub> | <img src="./screenshots/sensorler.jpeg" width="200" alt="Canlı Sensörler" /><br><sub><b>Şekil 8: Pedometer, ivmeölçer ve jiroskop</b></sub> |

### 📋 Geçmiş, İstatistikler, Rozetler ve Profil
| Aktivite Geçmişi | İstatistik Grafikleri | Başarı Rozetleri | Profil ve Hatırlatıcılar |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/gecmis.jpeg" width="200" alt="Aktivite Geçmişi" /><br><sub><b>Şekil 9: Filtreleme, düzenleme ve silme</b></sub> | <img src="./screenshots/istatistikler.jpeg" width="200" alt="İstatistik Grafikleri" /><br><sub><b>Şekil 10: Günlük / haftalık / aylık grafik</b></sub> | <img src="./screenshots/rozetler.jpeg" width="200" alt="Başarı Rozetleri" /><br><sub><b>Şekil 11: Kazanılan ve kilitli rozetler</b></sub> | <img src="./screenshots/profil.jpeg" width="200" alt="Profil ve Ayarlar" /><br><sub><b>Şekil 12: Hedef, VKİ ve bildirim ayarları</b></sub> |

### ➕ Kayıt, Özet ve Hatırlatıcılar
| Buluta Kaydetme | Genel Toplam ve Tür Dağılımı | Günlük Aktivite Hatırlatıcısı | Su İçme Hatırlatıcısı |
| :---: | :---: | :---: | :---: |
| <img src="./screenshots/aktivite-kaydedildi.jpeg" width="200" alt="Aktivite Kaydedildi" /><br><sub><b>Şekil 13: Aktivitenin Firestore kaydı</b></sub> | <img src="./screenshots/istatistik-ozet.jpeg" width="200" alt="Genel Toplam" /><br><sub><b>Şekil 14: Toplamlar ve aktivite türü dağılımı</b></sub> | <img src="./screenshots/profil-hatirlatici.jpeg" width="200" alt="Aktivite Hatırlatıcısı" /><br><sub><b>Şekil 15: Saatli günlük bildirim</b></sub> | <img src="./screenshots/profil-su-hatirlatici.jpeg" width="200" alt="Su Hatırlatıcısı" /><br><sub><b>Şekil 16: Periyodik su hatırlatıcısı ve çıkış</b></sub> |

---

## 🔄 Uygulamanın Çalışma Akışı

```
Giriş (/giris) ◀──▶ Kayıt (/kayit)
      │
      ▼ (Firebase Auth oturumu aktif)
Ana Sekmeler ((main)/_layout.js)
  ├── Ana Sayfa (/dashboard) ──▶ Günlük adım hedefi, özet kartları, su takibi
  │     ├──▶ İstatistikler (/istatistik) [gizli sekme]
  │     └──▶ Sensörler (/sensorler)      [gizli sekme]
  ├── Aktivite (/aktivite)   ──▶ Canlı GPS / Pedometer veya Manuel Giriş ──▶ Firestore Kayıt + Rozet/Hedef Bildirimi
  ├── Geçmiş (/gecmis)       ──▶ Filtre, harita önizleme, modal düzenleme, silme
  ├── Rozetler (/rozetler)   ──▶ 6 başarı rozeti ve senkronizasyon kontrolü
  └── Profil (/profil)       ──▶ Hedef, boy/kilo (VKİ), aktivite & su hatırlatıcısı, çıkış
```

1. Uygulama açıldığında `AuthContext` (`onAuthStateChanged`) kullanıcının oturum durumunu dinler; oturum yoksa `/giris`, varsa `/dashboard` açılır.
2. **Ana Sayfa** bugünün aktivitelerini Firestore'dan canlı (`onSnapshot`) okur, `HedefGostergesi` üzerinde günlük adım hedefini ve **Günlük Su Takibi** ilerlemesini gösterir.
3. **Aktivite** ekranında kullanıcı yürüyüş, koşu veya bisiklet seçerek canlı GPS/sensör takibini başlatabilir ya da manuel aktivite girebilir. Kayıt tamamlandığında veriler Firestore'a yazılır, günlük hedef tamamlandıysa ve yeni rozet kazanıldıysa yerel bildirim tetiklenir.
4. **Geçmiş** ekranında kayıtlar türe göre filtrelenir, rota haritası açılıp kapatılabilir, modal ile düzenlenebilir veya onay alınarak silinebilir.
5. **Profil** ekranından ad, günlük adım hedefi, boy/kilo (`VKİ` hesabı), günlük aktivite hatırlatma saati ve periyodik su içme hatırlatıcısı yönetilir.

---

## 🚀 Ekranlar ve Özellikler

### 🔐 Kimlik Doğrulama (`app/(auth)/giris.js`, `app/(auth)/kayit.js`)
- **Kayıt:** Ad, e-posta ve şifre (en az 6 karakter) doğrulanır; `createUserWithEmailAndPassword` sonrası `updateProfile` ve Firestore `users/{uid}` dokümanı oluşturulur.
- **Giriş & Şifre Sıfırlama:** `signInWithEmailAndPassword` ve `sendPasswordResetEmail` ile güvenli oturum ve şifre sıfırlama desteği.
- **Anlaşılır Hata Mesajları:** `utils/firebaseHata.js` Firebase hata kodlarını Türkçeye çevirir. Hatalı girişte formun içinde *"E-posta adresi veya şifre hatalı."* uyarısı görünür; çok fazla deneme, bağlantı hatası ve kayıtlı e-posta gibi durumlar için de ayrı mesajlar vardır.
- **Oturum Kalıcılığı:** `config/firebase.js` içinde `AsyncStorage` tabanlı `getReactNativePersistence` kullanılır.

### 🏠 Ana Sayfa (`app/(main)/dashboard.js`)
- **Günlük Adım Halkası:** `components/HedefGostergesi.js` (`react-native-svg`) ile tamamlanma yüzdesi, atılan adım ve hedefe kalan adım sayısı.
- **Günlük Özet Kartları:** Bugünkü mesafe (`km`), toplam süre (`SS:DD:SN`), tahmini kalori (`kcal`) ve aktivite sayısı.
- **Günlük Su Takibi (Ekstra Özellik):** `2000 ml` (`8 bardak`) günlük hedefe göre `+1 Bardak (250 ml)` / `-1 Bardak` kontrolleri, ilerleme çubuğu, dokunsal geri bildirim (`expo-haptics`) ve profildeki su hatırlatıcısının aktif/kapalı durumu. Her yeni günde otomatik sıfırlanır.

### 🏃 Aktivite Takibi (`app/(main)/aktivite.js`)
- **Üç Aktivite Türü:** `Yürüyüş`, `Koşu`, `Bisiklet`.
- **Durum Yönetimi (`hooks/useWorkout.js`):** `ready`, `running`, `paused`, `finished`, `manual` durumları. Uygulama arka plana geçince takip otomatik duraklatılır ve devam edildiğinde yeni rota segmenti açılır.
- **Manuel Giriş Desteği:** Android Expo Go üzerinde sistem adım sayarının kısıtlı olabileceği durumlar için bitişte veya doğrudan manuel adım/süre/mesafe girişi desteklenir.
- **Oyunlaştırma ve Bildirimler:** Aktivite kaydedildiğinde günlük hedef kontrol edilir ve `kazanilabilirRozetler` ile kazanılan yeni rozetler Firestore `runTransaction` ile tekil olarak kaydedilip yerel bildirim gönderilir.

### 📋 Aktivite Geçmişi (`app/(main)/gecmis.js`)
- **Filtreleme:** `Tümü`, `Yürüyüş`, `Koşu`, `Bisiklet` filtreleri ve seçili filtrenin toplam özeti.
- **Harita Önizleme:** GPS rotası içeren kayıtlarda satır içi `RotaHaritasi` aç/kapa düğmesi.
- **Düzenleme ve Silme:** Modal üzerinden tür, süre, adım ve mesafe güncelleme (`aktiviteGuncelle`); onaylı silme (`aktiviteSil`).

### 📊 İstatistikler (`app/(main)/istatistik.js`)
- **Dönem ve Metrik Seçimi:** Günlük (son 7 gün), Haftalık (son 4 hafta) ve Aylık (son 6 ay) dönemlerde **Adım**, **Mesafe (km)** ve **Kalori** için etiketli `react-native-svg` çubuk grafikleri.
- **Tür Dağılımı:** Yürüyüş, Koşu ve Bisiklet aktivitelerinin adet, yüzde ve mesafe dağılımı.

### 📡 Canlı Sensörler (`app/(main)/sensorler.js`)
- `expo-sensors` üzerinden **Pedometer** (adım sayar), **Accelerometer** (X/Y/Z ve bileşke ivme) ve **Gyroscope** (X/Y/Z açısal hız) destek durumları ve canlı veri akışı.

### 🏆 Başarı Rozetleri (`app/(main)/rozetler.js`)
- `constants/badges.js` içinde tanımlı 6 rozet: **İlk Adım**, **Hedef Avcısı**, **Kaşif (5 km)**, **İstikrar (3 gün seri)**, **Aktif Hafta (7 gün seri)**, **Maraton Yolcusu (42,195 km)**.
- Kazanılan rozetler tarihleriyle listelenir ve *Rozetleri Kontrol Et* butonuyla mevcut geçmişe göre eşitlenebilir.

### ⚙️ Profil ve Hatırlatıcılar (`app/(main)/profil.js`)
- **Kişisel Hedef & VKİ (Ekstra Özellik):** Ad, günlük adım hedefi, **Boy (cm)** ve **Kilo (kg)** bilgileri. Girilen boy/kilo ile anlık **VKİ (BMI)** hesaplanır (`Zayıf`, `Normal`, `Fazla Kilolu`, `Obez`) ve aktivitelerdeki kalori hesabı kiloya göre (`MET` katsayılarıyla) uyarlanır.
- **Günlük Aktivite Hatırlatıcısı:** Kullanıcının belirlediği saat ve dakikada günlük bildirim planlama + 5 saniyelik test bildirimi.
- **Su İçme Hatırlatıcısı (Ekstra Özellik):** `Her 1 saat`, `Her 2 saat` veya `Her 3 saat` aralığında tekrarlayan yerel su içme hatırlatıcısı ve 5 saniyelik test bildirimi.

---

## 🌐 Web Sürümü (GitHub Pages)

Uygulamanın tarayıcıda çalışan sürümü GitHub Pages üzerinde yayınlanmıştır:

**🔗 https://yagmurinci.github.io/mobil-programlama/**

| Özellik | Web'de |
| :--- | :---: |
| Giriş, kayıt, şifre sıfırlama (Firebase Auth) | ✅ |
| Ana sayfa, su takibi, geçmiş, istatistikler, rozetler, profil (Firestore) | ✅ |
| Manuel aktivite girişi | ✅ |
| Rota haritası | ⚠️ Harita yerine rota özeti ve *Google Haritalar'da aç* düğmesi |
| Canlı GPS takibi, adım sayar, ivmeölçer, jiroskop | ❌ Yalnızca mobil uygulamada |
| Yerel bildirimler ve hatırlatıcılar | ❌ Yalnızca mobil uygulamada |

**Web için yapılan uyarlamalar:**
- **`config/firebase.js`:** `getReactNativePersistence` web'de bulunmadığı için tarayıcıda `getAuth` kullanılır; oturum tarayıcının kendi depolamasında (IndexedDB) saklanır.
- **`components/RotaHaritasi.web.js`:** `react-native-maps` web'i desteklemez. Metro, web derlemesinde `.web.js` uzantılı bu dosyayı otomatik seçer; mobilde asıl harita bileşeni kullanılmaya devam eder.
- **`utils/webAlert.js`:** `react-native-web`'de `Alert.alert` hiçbir şey göstermez. Web'de uyarılar tarayıcının `alert` / `confirm` pencereleriyle gösterilir (ör. silme ve çıkış onayı).
- **`services/notificationService.js`:** Planlanmış yerel bildirimler tarayıcıda desteklenmediği için web'de fonksiyonlar `false` döner.
- **`app.json`:** Site bir alt adreste (`/mobil-programlama`) yayınlandığı için `experiments.baseUrl` ayarı ve tek sayfalık uygulama çıktısı (`web.output: "single"`) kullanılır.

**Yayınlama / güncelleme:**
```bash
cd Hafta12Lab/fittrack
npm run deploy
```
`predeploy` adımı `expo export -p web` ile `dist` klasörünü üretir; `scripts/deploy-web.js` bu klasörü `.nojekyll` ve `404.html` (alt sayfada yenileyince uygulamanın açılması için) dosyalarıyla birlikte `gh-pages` dalına gönderir. GitHub Pages siteyi birkaç dakika içinde günceller.

> 🔐 `.env` dosyası depoya gönderilmez. Ancak `EXPO_PUBLIC_` ile başlayan Firebase web ayarları, derleme sırasında sitenin JavaScript koduna gömülür ve tarayıcıda görülebilir. Bu Firebase web uygulamalarında normaldir; verileri koruyan şey aşağıdaki **Firestore güvenlik kurallarıdır**.

---

## 🔥 Firebase Mimarisi ve Güvenlik Kuralları

Veriler Cloud Firestore altında kullanıcı bazlı izole edilir:
- `users/{uid}` → Profil, günlük adım hedefi, boy/kilo, günlük su tüketimi ve hatırlatıcı ayarları
- `users/{uid}/activities/{activityId}` → Aktivite kayıtları, mesafe/adım kaynakları ve rota koordinatları
- `users/{uid}/achievements/{badgeId}` → Kazanılan rozetler (`runTransaction` ile çift kayıt korumalı)

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isOwner(uid) {
      return request.auth != null && request.auth.uid == uid;
    }
    match /users/{uid} {
      allow read, create, update: if isOwner(uid);
      match /activities/{activityId} {
        allow read, create, update, delete: if isOwner(uid);
      }
      match /achievements/{badgeId} {
        allow read, create: if isOwner(uid);
      }
    }
  }
}
```

---

## 🛰️ GPS Filtreleme ve Haversine Mesafe Hesabı

- `utils/calculations.js` içindeki `haversine(a, b)` fonksiyonu ardışık GPS noktaları arasındaki mesafeyi metre cinsinden hesaplar.
- `hooks/useWorkout.js` içinde hatalı GPS sıçramalarını önlemek için:
  - Doğruluğu `25 m`'den kötü olan ölçümler yok sayılır.
  - `3 m`'den küçük titreşim hareketleri filtrelenir.
  - Aktivite türüne göre maksimum hız eşiği (`Yürüyüş: 5 m/s`, `Koşu: 12 m/s`, `Bisiklet: 25 m/s`) aşan sıçramalar elenir.
- Aktivite duraklatılıp devam ettirildiğinde yeni `segment` numarası atanır; duraklama sırasındaki konum değişimleri mesafeye eklenmez ve haritada ayrı çizgi (`Polyline`) olarak çizilir.

---

## 🧩 Hangi Dosya Ne Yapar?

| Dosya | Görevi |
| :--- | :--- |
| **`app/_layout.js`** | Özel fontların (`Marck Script`, `Andika`) yüklenmesi ve `AuthProvider` sarmalayıcısı |
| **`app/index.js`** | Oturum durumuna göre `/dashboard` veya `/giris` yönlendirmesi |
| **`app/(auth)/giris.js` & `kayit.js`** | Giriş, şifre sıfırlama ve yeni kullanıcı kaydı |
| **`app/(main)/_layout.js`** | 5 ana sekmeli alt menü + gizli `sensorler` ve `istatistik` rotaları |
| **`app/(main)/dashboard.js`** | Günlük hedef halkası, bugünkü özet ve günlük su takibi |
| **`app/(main)/aktivite.js`** | Canlı GPS/adım takibi, manuel giriş, kaydetme ve rozet/hedef bildirimi |
| **`app/(main)/gecmis.js`** | Aktivite listesi, filtreleme, rota haritası, düzenleme ve silme |
| **`app/(main)/istatistik.js`** | Günlük, haftalık ve aylık SVG grafikleri ve dağılım analizi |
| **`app/(main)/sensorler.js`** | Pedometer, Accelerometer ve Gyroscope canlı sensör izleme |
| **`app/(main)/rozetler.js`** | Başarı rozetleri vitrini ve senkronizasyon kontrolü |
| **`app/(main)/profil.js`** | Profil, adım hedefi, boy/kilo (VKİ), aktivite ve su hatırlatıcı ayarları |
| **`components/UI.js`** | Ortak `Sayfa`, `Baslik`, `Yazi`, `Alan`, `Kart`, `Buton`, `Yukleniyor` bileşenleri |
| **`components/HedefGostergesi.js`** | `react-native-svg` tabanlı dairesel adım hedefi göstergesi |
| **`components/RotaHaritasi.js`** | `react-native-maps` ile segmentli rota ve başlangıç/son konum işaretçileri |
| **`components/RotaHaritasi.web.js`** | Web sürümünde harita yerine rota özeti ve Google Haritalar bağlantısı |
| **`config/firebase.js`** | Firebase App, Auth (mobilde AsyncStorage, web'de tarayıcı kalıcılığı) ve Firestore bağlantısı |
| **`constants/theme.js` & `badges.js`** | Pastel renk paleti, font sabitleri ve rozet kazanım kuralları |
| **`context/AuthContext.js`** | Uygulama geneli kullanıcı oturum durumu (`useAuth`) |
| **`hooks/useFitTrack.js` & `useWorkout.js`** | Canlı Firestore dinleyicileri ve GPS/Pedometer/kronometre yönetimi |
| **`services/firestoreService.js`** | Firestore CRUD ve transaction ile rozet kaydetme işlemleri |
| **`services/notificationService.js`** | Günlük aktivite, periyodik su hatırlatıcısı, anlık hedef/rozet ve test bildirimleri |
| **`utils/calculations.js`** | Tarih, süre, Haversine mesafe, hız, MET tabanlı kalori ve VKİ hesaplamaları |
| **`utils/firebaseHata.js`** | Firebase Auth hata kodlarını Türkçe kullanıcı mesajlarına çevirir |
| **`utils/webAlert.js`** | Web'de `Alert.alert` çağrılarını tarayıcı `alert` / `confirm` pencerelerine yönlendirir |
| **`scripts/deploy-web.js`** | `dist` klasörünü GitHub Pages için `gh-pages` dalına gönderir |

---

## 🎨 Renk Paleti ve Tipografi

Renkler `constants/theme.js` dosyasında tek yerde tutulur. Bordo (`#480507`) ve mavi (`#1E40AF`) tonları önceki projelerimdeki (Hafta 7-2, Hafta 10, Hafta 11) renk paletiyle aynıdır; yazı tipleri ise `@expo-google-fonts/marck-script` (başlıklar) ve `@expo-google-fonts/andika` (genel metinler) paketleriyle yönetilir.

| Renk | Kod | Kullanıldığı Yer |
| :--- | :--- | :--- |
| Bordo | `#480507` | Üst başlık çubuğu, ana başlıklar, kart başlıkları |
| Mavi | `#1E40AF` | Birincil butonlar, aktif sekme, su/adım ilerleme çubuğu |
| Koyu Bordo Vurgu | `#7A161A` | Öne çıkan aksiyon butonları ve mesafe grafiği |
| Açık Bordo / Açık Mavi | `#FBE9EA` / `#DCE6FA` | Özet kartları, ikincil butonlar, rozet ve su kartları |
| Açık Mavi Zemin & Kart | `#EEF2F9` / `#FFFFFF` | Sayfa arka planı ve kart yüzeyi |
| Metin / Kenarlık | `#1F1A1A` / `#DCE3EF` | Ana metinler, alt başlıklar (`#4B5563`) ve kenarlıklar |
| Başarı / Hata | `#047857` / `#B3261E` | Hedef tamamlama, kazanılan rozet ve silme/çıkış butonları |

---

## 🧪 Test Senaryoları

| Deneme | Beklenen Sonuç |
| :--- | :--- |
| Yeni hesap oluştur | Firebase Auth ve Firestore `users/{uid}` dokümanı oluşur, Ana Sayfa açılır |
| Uygulamayı kapatıp aç | `AsyncStorage` kalıcılığı sayesinde oturum açık kalır |
| Canlı aktivite başlat / duraklat / devam et | Kronometre ve GPS segmentleri ayrı ayrı kaydedilir, duraklamadaki hareket mesafeye eklenmez |
| Manuel aktivite veya bitişte adım gir | Adım sayardan bağımsız olarak kayıt Firestore'a eklenir |
| Günlük adım hedefini tamamla | Ana sayfadaki halka `%100` olur, *Hedef tamamlandı!* bildirimi ve *Hedef Avcısı* rozeti kazanılır |
| Geçmişte aktivite düzenle / sil | Liste ve istatistik grafikleri anında (`onSnapshot`) güncellenir |
| Profilde boy ve kilo gir | VKİ değeri ve kategorisi hesaplanır; sonraki aktivitelerde kalori hesabı kiloya göre yapılır |
| Ana sayfada `+1 Bardak` butonuna bas | Su miktarı `+250 ml` artar, ilerleme çubuğu güncellenir ve Firestore'a kaydedilir |
| Profilde su hatırlatıcısını aç ve test et | 5 saniye sonra *"Su içme zamanı!"* yerel bildirimi gelir |

---

## 🛠️ Kullanılan Teknolojiler

- **Expo SDK 58** ve **Expo Go**
- **Expo Router** — `(auth)` ve `(main)` gruplu dosya tabanlı `Stack` + `Tabs` navigasyonu
- **Firebase JS SDK** (`firebase/auth`, `firebase/firestore`) + `@react-native-async-storage/async-storage`
- **expo-location** & **react-native-maps** — ön plan GPS takibi, Haversine mesafe ve segmentli rota çizimi
- **expo-sensors** — `Pedometer`, `Accelerometer`, `Gyroscope`
- **expo-notifications** & **expo-haptics** — günlük aktivite, periyodik su hatırlatıcısı, anlık bildirim ve dokunsal geri bildirim
- **react-native-svg** — dairesel hedef göstergesi ve istatistik çubuk grafikleri
- **expo-font** (`MarckScript_400Regular`, `Andika_400Regular`, `Andika_700Bold`) & `@expo/vector-icons`
- **react-native-web** & **GitHub Pages** — tarayıcı sürümü ve yayınlama

---

## 📂 Dosya Yapısı

```
Hafta12Lab/
├── fittrack/
│   ├── app/
│   │   ├── _layout.js
│   │   ├── index.js
│   │   ├── (auth)/
│   │   │   ├── _layout.js
│   │   │   ├── giris.js
│   │   │   └── kayit.js
│   │   └── (main)/
│   │       ├── _layout.js
│   │       ├── dashboard.js
│   │       ├── aktivite.js
│   │       ├── gecmis.js
│   │       ├── istatistik.js
│   │       ├── sensorler.js
│   │       ├── rozetler.js
│   │       └── profil.js
│   ├── components/
│   │   ├── UI.js
│   │   ├── HedefGostergesi.js
│   │   ├── RotaHaritasi.js
│   │   └── RotaHaritasi.web.js     # Web için harita yerine özet
│   ├── config/
│   │   └── firebase.js
│   ├── constants/
│   │   ├── theme.js
│   │   └── badges.js
│   ├── context/
│   │   └── AuthContext.js
│   ├── hooks/
│   │   ├── useFitTrack.js
│   │   └── useWorkout.js
│   ├── services/
│   │   ├── firestoreService.js
│   │   └── notificationService.js
│   ├── utils/
│   │   ├── calculations.js
│   │   ├── firebaseHata.js         # Türkçe giriş/kayıt hata mesajları
│   │   └── webAlert.js             # Web'de Alert desteği
│   ├── scripts/
│   │   └── deploy-web.js           # GitHub Pages yayınlama
│   ├── assets/
│   ├── .env.example
│   ├── app.json
│   └── package.json
├── screenshots/            # Ekran görüntüleri
└── README.md
```

---

## 💻 Kurulum ve Çalıştırma

1. **Firebase Yapılandırması:**
   - Firebase Console'da bir proje oluşturup Web uygulaması ekleyin.
   - `fittrack/.env.example` dosyasını `fittrack/.env` olarak kopyalayıp kendi Firebase proje bilgilerinizi girin (`.env` dosyası güvenlik gereği `.gitignore` içindedir ve depoya gönderilmez).
   - **Authentication → Email/Password** sağlayıcısını etkinleştirin.
   - **Firestore Database** oluşturup yukarıdaki güvenlik kurallarını **Rules** sekmesinden yayınlayın.

2. **Dizine geçin ve bağımlılıkları yükleyin:**
   ```bash
   cd Hafta12Lab/fittrack
   npm install
   ```

3. **Uygulamayı başlatın:**
   ```bash
   npx expo start --go --clear
   ```

4. Terminaldeki QR kodu fiziksel cihazınızdaki **Expo Go** uygulaması ile okutun.

5. **(İsteğe bağlı) Web sürümü:** Tarayıcıda denemek için `npx expo start --web`, GitHub Pages'e yayınlamak için `npm run deploy` çalıştırın.

> Not: Android Expo Go üzerinde sistem adım sayarı kısıtlı çalışabilir; aktivite ekranı manuel adım girişini de desteklemektedir. GPS takibi uygulama ön plandayken çalışır.

### Sık Karşılaşılan Hatalar
| Hata | Çözüm |
| :--- | :--- |
| Firebase bağlantı / izin hatası | `.env` dosyasındaki `EXPO_PUBLIC_FIREBASE_*` değerlerini ve Firestore Rules ayarlarını kontrol edin. |
| Adım sayar 0 gösteriyor | Android Expo Go kısıtı olabilir; aktiviteyi bitirirken veya manuel modda adım sayısını elle girin. |
| GPS rotası çizilmiyor | Konum iznini ve cihaz konum servisini açın; açık alanda birkaç metre hareket edin. |
| Bildirim görünmüyor | Cihaz bildirim izinlerini onaylayın; Profil ekranındaki test butonlarıyla doğrulayın. |
| Web sürümünde giriş hatası | Google Cloud'da API anahtarı yalnızca mobil uygulamaya kısıtlıysa `yagmurinci.github.io` adresini izinli adreslere ekleyin. |
| Web sitesi güncellenmedi | `npm run deploy` sonrası birkaç dakika bekleyip sayfayı yenileyin (Ctrl+F5). |
