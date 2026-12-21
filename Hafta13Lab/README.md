# 🎓 Hafta 13 Lab: Finora – Kişisel Finans Uygulaması

Bu proje, **Mobil Programlama** dersi **Hafta 13** laboratuvar çalışması kapsamında geliştirilen bir **kişisel finans takip** uygulamasıdır. Kullanıcı cüzdanlarını (nakit, banka vb.) tanımlar; **gelir**, **gider** ve cüzdanlar arası **transfer** kayıtları girer; aylık özet, geçmiş ve planlarını (abonelik, hedef) takip eder. Veriler cihazda **SQLite** ile saklanır, isteğe bağlı olarak **Supabase** hesabıyla buluta eşitlenir.

Proje **React Native + Expo SDK 55** ile, TypeScript kullanılmadan yalnızca `.js` dosyalarıyla hazırlanmıştır. Uygulama kodu [`FinoraOgrenci/`](./FinoraOgrenci/) klasöründedir.

Geliştirici: **[Yağmur İnci](https://github.com/YagmurInci)**

---

## 📸 Ekran Görüntüleri

Görüntüler 08. föydeki örnek senaryoyla alınmıştır: 3.000 TL burs (gelir), 125,50 TL yemek (gider) ve Nakit → Banka 500 TL transfer.

### 💼 Cüzdanlar ve Aylık Özet
| Cüzdan Bakiyeleri | Aralık Özeti | Önceki Ay (Kasım) |
| :---: | :---: | :---: |
| <img src="./screenshots/cuzdan.png" width="220" alt="Finora Cüzdan Ekranı" /><br><sub><b>Şekil 1: Nakit 2.374,50 ₺ ve Banka 500 ₺</b></sub> | <img src="./screenshots/ozet.png" width="220" alt="Finora Aralık Özeti" /><br><sub><b>Şekil 2: Toplam 2.874,50 ₺, bütçe aşımı ve harcama dağılımı</b></sub> | <img src="./screenshots/ozet-onceki-ay.png" width="220" alt="Finora Kasım Özeti" /><br><sub><b>Şekil 3: Ay değiştirme; işlem olmayan ayda gelir/gider sıfır</b></sub> |

### 📋 Geçmiş ve Planlar
| İşlem Geçmişi | Planlar |
| :---: | :---: |
| <img src="./screenshots/gecmis.png" width="220" alt="Finora Geçmiş Ekranı" /><br><sub><b>Şekil 4: Transfer, gider ve gelir; kategori filtreleri, düzenle / sil</b></sub> | <img src="./screenshots/plan.png" width="220" alt="Finora Plan Ekranı" /><br><sub><b>Şekil 5: Aylık bütçe planları (Hedef ve Abonelik sekmeleri)</b></sub> |

> Transfer kendi paranı başka cüzdana taşıdığı için **toplam değişmez** (2.874,50 ₺) ve aylık **gidere sayılmaz**; Özet'te gider yalnızca 125,50 ₺ yemek harcamasıdır.

---

## 🚀 Ekranlar ve Özellikler

Uygulama altı sekmeden oluşur (`App.js` → `src/screens/`):

| Sekme | Dosya | Ne yapar? |
| :--- | :--- | :--- |
| **Özet** | `Overview.js` | Seçili ayın gelir / gider toplamı ve kategori bazında yatay çubuklar |
| **İşlem** | `Entry.js` | Gelir, gider ve transfer girişi (tutar TL olarak girilir) |
| **Geçmiş** | `History.js` | Aya ve türe göre işlem listesi, düzenleme / silme ve **CSV paylaşma** |
| **Cüzdan** | `Wallets.js` | Cüzdan ekleme ve her cüzdanın güncel bakiyesi |
| **Plan** | `Plans.js` | Abonelik / ödeme hatırlatması ve birikim hedefleri |
| **Hesap** | `Account.js` | Supabase ile giriş / kayıt, bulut eşitlemesi ve cihaz kilidi |

**Uygulamada uyulan kurallar**
- Tutarlar TL olarak girilir, veritabanında **tam sayı kuruş** olarak saklanır (kayan nokta hatası olmaz).
- **Transfer tek satırdır** (`wallet` → `dest`): toplam para değişmez, aylık giderlere sayılmaz.
- Tarih `YYYY-MM-DD`, ay `YYYY-MM` biçimindedir. Geçmiş ve Özet aynı ayı kullanır.
- Misafir ve her kullanıcı **ayrı yerel veritabanı dosyası** kullanır (`finora-<kullanıcı>.db`).
- Örnek senaryoda (burs, öğle yemeği, bankaya transfer) cüzdanlardaki toplam **2.874,50 TL** olur.

---

## 🗂️ Proje Yapısı

```
FinoraOgrenci/
├── index.js            Uygulama giriş noktası
├── App.js              Sekmeler, oturum ve ortak durum
├── app.json / eas.json Expo ve EAS derleme ayarları
├── cloud.sql           Supabase tablo ve RLS politikaları
├── test.cjs            Otomatik testler (node --test)
└── src/
    ├── schema.js       SQLite şeması (cüzdan, işlem, plan, balances görünümü)
    ├── model.js        Para, tarih ve rapor kuralları
    ├── repo.js         SQLite okuma / yazma / geri alma
    ├── cloud.js        Supabase istemcisi ve sürümlü eşitleme
    ├── device.js       Bildirim, cihaz doğrulaması ve CSV paylaşımı
    ├── theme.js        Açık / koyu tema
    ├── Ad.js           Reklam yer tutucusu (reklamsız sürüm)
    └── screens/        Altı ekran
```

---

## ☁️ Supabase (Bulut Eşitlemesi)

- Her kullanıcının tüm defteri `public.finora_books` tablosunda **tek, sürümlü bir JSONB belgesi** olarak tutulur.
- **Row Level Security** açıktır: kullanıcı yalnızca kendi satırını okuyabilir / yazabilir (`read own`, `insert own`, `update own` politikaları). Tablo tanımı [`cloud.sql`](./FinoraOgrenci/cloud.sql) dosyasındadır.
- Eşitlemeyi kullanıcı başlatır. Sürümler çakışırsa iki kopya da korunur ve kullanıcı uyarılır.
- Uygulama yalnızca **Project URL** ve **publishable key** kullanır. Bu değerler Git'e eklenmeyen `.env` dosyasında durur:

```
EXPO_PUBLIC_SUPABASE_URL=https://<proje>.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=sb_publishable_...
```

`.env` boş bırakılırsa uygulama yalnızca yerel (misafir) modda çalışır.

---

## 🛠️ Föyden Farklı Olarak Yapılan Düzeltme

**Sorun:** Expo SDK 53'ten itibaren Android'deki **Expo Go**, `expo-notifications` paketini desteklemiyor. `src/device.js` bu paketi dosyanın en üstünde içe aktardığı için uygulama Expo Go'da açılışta kırmızı hata ekranı veriyordu.

**Çözüm:** `src/device.js` içinde bildirim paketi **tembel yükleniyor** (lazy loading):
- Paket `import` ile açılışta değil, `require` ile yalnızca **"09.00 için hatırlat"** butonuna basıldığında yükleniyor.
- Uygulamanın Expo Go'da çalışıp çalışmadığı `expo-constants` ile kontrol ediliyor. Android'de Expo Go'daysa çökme yerine *"Bildirimler Expo Go'da desteklenmez"* uyarısı gösteriliyor.
- Development build / APK ile çalıştırıldığında hatırlatmalar normal şekilde çalışıyor.

---

## ▶️ Çalıştırma

> Proje **Expo SDK 55** kullanır. Telefonda Play Store'daki güncel Expo Go değil, **SDK 55 uyumlu Expo Go** gerekir ([expo.dev/go](https://expo.dev/go?sdkVersion=55&platform=android&device=true)) ya da 12. föydeki development build kullanılmalıdır.

```powershell
cd Hafta13Lab/FinoraOgrenci
npm ci
Copy-Item .env.example .env   # Supabase değerlerini girin (isteğe bağlı)
npx expo start --go
```

Telefon ve bilgisayar aynı ağda olmalıdır. Expo Go ile QR kodu okutun.

---

## ✅ Testler

```powershell
npm test
```

`test.cjs` içindeki **9 otomatik test** geçer: kuruş dönüşümü, geçersiz tutar, artık yıl, transferin rapora girmemesi, şemanın iki kez kurulabilmesi, transferin toplamı koruması, yinelenen kaydın geri alınması, aynı cüzdana transferin engellenmesi ve temiz kopya / sürüm kontrolü.

---

## 🧰 Kullanılan Teknolojiler

React Native 0.83 · Expo SDK 55 · expo-sqlite · Supabase (`@supabase/supabase-js`) · expo-secure-store · AsyncStorage · NetInfo · expo-notifications · expo-local-authentication · expo-file-system · expo-sharing · expo-crypto
