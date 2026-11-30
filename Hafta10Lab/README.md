# 🛍️ Hafta 10 Lab: API Tabanlı E-Ticaret Uygulaması

Bu proje, **Mobil Programlama** dersi **"React Native ile API Tabanlı E-Ticaret Uygulaması"** laboratuvar föyü kapsamında geliştirilmiştir. Ürünler yerel bir diziden değil, gerçek bir REST API'den (**[DummyJSON Products API](https://dummyjson.com/docs/products)**) `fetch` ve `async/await` ile çekilir. Uygulama; ürün listesi, dinamik ürün detayı ve sepet ekranlarından oluşur. Sepet, **Context API** ile üç ekranın ortak kullandığı tek bir yerde tutulur.

Proje **TypeScript kullanılmadan**, yalnızca `.js` dosyalarıyla, Expo'nun **blank** şablonundan başlanarak ve **Expo Router** elle kurularak hazırlanmıştır.

Geliştirici: **[Yağmur İnci](https://github.com/YagmurInci)**

---

## 📸 Ekran Görüntüleri

| Ürün Listesi | Ürün Detayı | Sepet |
| :---: | :---: | :---: |
| <img src="./screenshots/urun-listesi.jpeg" width="250" alt="Ürün Listesi" /><br><sub><b>Şekil 1: API'den gelen ürünler, puan ve arama kutusu</b></sub> | <img src="./screenshots/urun-detay.jpeg" width="250" alt="Ürün Detayı" /><br><sub><b>Şekil 2: Dinamik rota ile açılan detay ve indirimli fiyat</b></sub> | <img src="./screenshots/sepet.jpeg" width="250" alt="Sepet" /><br><sub><b>Şekil 3: Ürünler, adetler ve toplam tutar</b></sub> |

---

## 🔄 Uygulamanın Çalışma Akışı

```
Ürünler (/)  ──ürüne dokun──▶  Ürün Detayı (/urun/5)  ──Sepete Ekle──▶  Sepetim (/sepet)
     ▲                                  │                                       │
     └──────────── "Sepetim (n)" ───────┴──────── "Alışverişe Devam Et" ◀───────┘

         SepetProvider (app/_layout.js) → üç ekranın da ortak sepet state'i
```

1. Ana sayfa açılınca `useEffect` çalışır ve `https://dummyjson.com/products?limit=20` adresinden 20 ürün alınır.
2. Bir ürüne dokunulduğunda `router.push('/urun/' + id)` ile detay ekranına geçilir.
3. Detay ekranı `useLocalSearchParams()` ile `id` değerini okur ve `https://dummyjson.com/products/{id}` adresinden yalnızca o ürünü çeker.
4. **Sepete Ekle** düğmesi ürünü Context'teki sepete yazar ve sepet ekranını açar.
5. Sepet ekranı aynı Context'ten sepeti okur; adet artırma/azaltma, silme ve toplam tutar burada yapılır.

> Sepet işlemleri için API'ye istek gönderilmez. Ürün verileri API'den gelir, sepet ise istemci tarafında React state'inde tutulur. Uygulama tamamen kapatılınca sepet sıfırlanır; kalıcı kayıt bu labın kapsamında değildir.

---

## 🚀 Ekranlar

### 🏠 Ürünler (`app/index.js`)
- Üç state kullanılır: `urunler` (başlangıçta `[]`), `yukleniyor` (başlangıçta `true`) ve `hata` (başlangıçta `''`).
- **Koşullu render:** yükleme sürerken `ActivityIndicator`, hata varsa mesaj + **Tekrar Dene** düğmesi, veri geldiyse `FlatList` gösterilir.
- Her ürün, `UrunKarti` bileşenine `urun={item}` ve `onPress` **props** olarak verilir.
- Sağ üstteki düğme `useSepet()` ile alınan `toplamAdet` değerini gösterir: **Sepetim (3)**.
- **Arama kutusu:** yazılan ifade `arama` state'inde tutulur; `useEffect` 400 ms bekledikten sonra `products/search?q=...` uç noktasına istek atar. Kutu boşsa normal liste geri gelir.

### 🔎 Ürün Detayı (`app/urun/[id].js`)
- Dosya adındaki `[id]`, **dinamik rota parametresidir**; `/urun/5` adresinde `id = "5"` olur.
- `useEffect` bağımlılık dizisinde `[id]` vardır; ID değişirse yeni ürün istenir. Döndürülen temizleme fonksiyonu (`aktif = false`) geç gelen eski bir yanıtın ekrana yazılmasını engeller.
- Görsel, başlık, fiyat, kategori, puan ve açıklama gösterilir. Başlık çubuğu `<Stack.Screen options={{ title }} />` ile ürünün adına dönüşür.
- `Stack.Screen` ve `SafeAreaView`, araya gereksiz bir `View` eklemeden **Fragment** (`<> ... </>`) içinde birlikte döndürülür.
- **İndirimli fiyat:** API'deki `discountPercentage` ile hesaplanır ve yeşil bir kutuda gösterilir.

### 🧺 Sepetim (`app/sepet.js`)
- Her satırda görsel, ad, birim fiyat, `−` / `+` düğmeleri, adet ve **Ürünü Sil** bulunur.
- Üstte toplam ürün adedi, altta toplam tutar yazar.
- Sepet boşsa *"Sepetiniz boş."* mesajı ve **Alışverişe Dön** düğmesi çıkar.
- Liste ve alt alan, ek bir `View` yerine Fragment içinde döndürülür.

---

## 🧩 Hangi Dosya Ne Yapar?

| Dosya | Görevi |
| :--- | :--- |
| **`app/_layout.js`** | `Stack` navigasyonu, ekran başlıkları ve bütün ekranları saran `SepetProvider`. |
| **`app/index.js`** | API'den ürün listeleme, arama ve sepet adedi düğmesi. |
| **`app/urun/[id].js`** | ID'ye göre tek ürünü çeken dinamik detay ekranı. |
| **`app/sepet.js`** | Sepet listesi, adet işlemleri, silme ve toplam tutar. |
| **`components/UrunKarti.js`** | Tekrar kullanılabilir ürün kartı (`urun`, `onPress` props). |
| **`context/SepetContext.js`** | Ortak sepet state'i, sepet fonksiyonları ve `useSepet` custom hook'u. |
| **`constants/Renkler.js`** | Uygulamanın bordo–mavi renk paleti; bütün ekranlar renkleri buradan okur. |

### 🧮 Sepet Fonksiyonları (`SepetContext.js`)

| Fonksiyon / Değer | Yaptığı İş | Kullanılan Yapı |
| :--- | :--- | :--- |
| `sepeteEkle(urun)` | Ürün sepette yoksa `adet: 1` ile ekler, varsa adedini 1 artırır. | `find`, `map`, spread |
| `adetArtir(id)` | Satırın adedini 1 artırır. | `map` |
| `adetAzalt(id)` | Satırın adedini 1 azaltır; 1'in altına inmez. | `map`, `Math.max` |
| `urunSil(id)` | Satırı sepetten çıkarır. | `filter` |
| `toplamTutar` | `fiyat × adet` toplamı. | `reduce` |
| `toplamAdet` | Bütün satırların adet toplamı. | `reduce` |

> Bütün güncellemeler `setSepet((eskiSepet) => ...)` biçimindedir. Eski dizi doğrudan değiştirilmez; `map`, `filter` ve `...` spread ile **yeni** bir dizi üretilir (immutability). Toplamlar ayrı state'te tutulmaz, her render'da sepetten hesaplanır.

---

## 🧠 Kullanılan Kavramlar

| Kavram | Projedeki Yeri |
| :--- | :--- |
| **Component** | `RootLayout`, `AnaSayfa`, `UrunDetay`, `SepetSayfasi`, `UrunKarti`, `SepetProvider` |
| **Props** | `<UrunKarti urun={item} onPress={...} />`, `<Stack.Screen name options />`, `children` |
| **useState** | Ürün listesi, yükleme/hata durumu, arama metni, sepet dizisi |
| **useEffect** | Ekran açılınca / arama değişince ürünleri çekmek, ID değişince ürünü çekmek |
| **useContext** | `useSepet()` içinde en yakın `SepetContext.Provider`'a erişmek |
| **Custom Hook** | `useSepet()` — Provider dışında kullanılırsa anlaşılır bir hata fırlatır |
| **createContext** | `SepetContext` oluşturmak (hook değil, sıradan bir fonksiyon) |
| **useRouter / useLocalSearchParams** | Sayfa geçişi ve dinamik `id` parametresi (Expo Router hook'ları) |
| **fetch + async/await** | DummyJSON'dan veri çekme, `cevap.ok` kontrolü, `try/catch/finally` |
| **Fragment** | `[id].js` ve `sepet.js` içinde `<> ... </>` |
| **FlatList** | Ürün listesi ve sepet listesi |

### ❓ Neden Context?
Detay ekranı `sepeteEkle(urun)` çağırır, sepet ekranı `sepet` dizisini okur. İki ekran farklı bileşenlerdir; sepet bir ekranın kendi `useState`'inde olsaydı diğeri göremezdi. `SepetProvider`, `app/_layout.js` içinde `Stack`'in **dışını** sardığı için üç ekran da **aynı** state'e ulaşır. Provider yalnızca detay ekranını sarsaydı sepet ekranı `useSepet()` çağırdığında Provider bulunamaz ve hata alınırdı.

---

## ✍️ Öğrenci Görevleri

| Görev | Yapılan | Dosya |
| :--- | :--- | :--- |
| **1. Ürün kartında puan** | Her kartta API'den gelen `urun.rating` değeri `⭐ Puan: 4.94` biçiminde gösterilir. | `components/UrunKarti.js` |
| **2. Sepet butonunda adet** | `useSepet()` ile alınan `toplamAdet`, düğmede `Sepetim (3)` olarak yazar; sepet değişince otomatik güncellenir. | `app/index.js` |
| **3. İndirimli fiyat** | `İndirimliFiyat = Fiyat × (1 − İndirimOranı / 100)` formülüyle hesaplanır; oran ve tutar detayda gösterilir. Sepet toplamı föydeki gibi normal fiyatı kullanır. | `app/urun/[id].js` |
| **4. Ürün arama (ek)** | `TextInput` + `useState` + `useEffect` ile `https://dummyjson.com/products/search?q=...` uç noktası kullanılır. Her tuşta istek atmamak için 400 ms beklenir, önceki zamanlayıcı temizlenir. | `app/index.js` |

---

## 🧪 Test Senaryoları

| Deneme | Beklenen Sonuç |
| :--- | :--- |
| Uygulamayı aç | Yükleme göstergesinden sonra 20 ürün; her kartta görsel, ad, puan, fiyat |
| İnterneti kapatıp aç | Hata mesajı ve **Tekrar Dene** düğmesi |
| Bir ürüne dokun | `/urun/{id}` açılır, başlık ürün adı olur, indirimli fiyat görünür |
| **Sepete Ekle** | Sepet ekranı açılır, ürün `adet: 1` ile listelenir |
| Aynı ürünü tekrar ekle | Yeni satır oluşmaz, adet 2 olur |
| Farklı bir ürün ekle | İki satır, toplam adet ve tutar doğru |
| `+` / `−` düğmeleri | Adet ve toplam güncellenir; adet 1 iken `−` etkisizdir |
| **Ürünü Sil** | Satır kalkar; sepet boşalırsa *"Sepetiniz boş."* görünür |
| Ana sayfaya dön | Düğmede `Sepetim (n)` doğru adet yazar |
| Arama kutusuna `phone` yaz | Yalnızca telefon ürünleri listelenir; kutu silinince liste geri gelir |
| Anlamsız bir ifade ara | *"Gösterilecek ürün bulunamadı."* |

---

## 🎨 Renk Paleti

Renkler `constants/Renkler.js` dosyasında tek yerde tutulur. Bordo, önceki projemdeki (Hafta 7-2 Kampüs Market) başlık rengiyle aynıdır.

| Renk | Kod | Kullanıldığı Yer |
| :--- | :--- | :--- |
| Bordo | `#480507` | Başlık çubuğu, ana sayfa ve sepetteki üst bant, toplam tutar |
| Mavi | `#1E40AF` | Butonlar, fiyatlar, yükleme göstergesi, adet düğmeleri |
| Açık mavi zemin | `#EEF2F9` | Sayfa arka planı |
| Beyaz | `#FFFFFF` | Ürün kartları, sepet butonu |

---

## 🛠️ Kullanılan Teknolojiler

- **Expo** (blank JavaScript şablonu) ve **Expo Go**
- **Expo Router** — dosya tabanlı `Stack` navigasyon, `[id]` dinamik rota
- **React & React Native** — fonksiyon bileşenleri ve hook'lar
- **Context API** — `createContext` + `useContext` + `useState`
- **react-native-safe-area-context** — `SafeAreaView` (`edges={['bottom','left','right']}`)
- **DummyJSON Products API** — `products?limit=20`, `products/{id}`, `products/search?q=`
- Diğer: `react-native-screens`, `expo-linking`, `expo-constants`, `expo-status-bar`

---

## 📂 Dosya Yapısı

```
Hafta10Lab/
├── app/
│   ├── _layout.js          # Stack navigasyonu + SepetProvider
│   ├── index.js            # Ürün listesi, arama, sepet adedi
│   ├── sepet.js            # Sepet ekranı
│   └── urun/
│       └── [id].js         # Dinamik ürün detay ekranı
├── components/
│   └── UrunKarti.js        # Ürün kartı bileşeni
├── context/
│   └── SepetContext.js     # Sepet state'i ve useSepet hook'u
├── constants/
│   └── Renkler.js          # Bordo–mavi renk paleti
├── assets/                 # Uygulama ikonları
├── screenshots/            # Ekran görüntüleri
├── app.json                # Expo ayarları (scheme: eticaretlab, expo-router eklentisi)
├── package.json            # Bağımlılıklar ("main": "expo-router/entry")
└── README.md
```

> Blank şablonla gelen kök `App.js` ve `index.js` dosyaları, giriş noktası `expo-router/entry` olduğu için silinmiştir. `node_modules` ve `.expo` klasörleri `.gitignore` ile depoya eklenmez.

---

## 💻 Kurulum ve Çalıştırma

1. **Dizine geçin:**
   ```bash
   cd Hafta10Lab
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

### Sık Karşılaşılan Hatalar
| Hata | Çözüm |
| :--- | :--- |
| `Unable to resolve module` | Import yolunu ve büyük/küçük harfi kontrol edin (`[id].js` için `../../context/SepetContext`). |
| `useSepet, SepetProvider içinde kullanılmalıdır.` | `SepetProvider`'ın `_layout.js` içinde `Stack`'i sardığından emin olun. |
| `Unmatched Route` | Dosyanın tam olarak `app/urun/[id].js` adıyla kaydedildiğini kontrol edin. |
| `Network request failed` | İnternet bağlantısını ve API adresini kontrol edin. |
