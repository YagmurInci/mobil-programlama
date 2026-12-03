import { Alert, AppState, Linking } from 'react-native';

// Uygulamanın ayarlar sayfasını açar; kullanıcı geri döndüğünde izni
// yeniden kontrol eder. Uygulama önce arka plana gitmeli, sonra öne
// gelmelidir; aksi hâlde (ör. iOS'ta sistem penceresi kapanırken)
// yanlış tetiklenebilir.
function ayarlardanIzinAl(izinDurumu) {
  return new Promise(coz => {
    let arkaPlanaGitti = false;

    const abonelik = AppState.addEventListener('change', durum => {
      if (durum === 'background') {
        arkaPlanaGitti = true;
        return;
      }

      if (durum === 'active' && arkaPlanaGitti) {
        abonelik.remove();

        izinDurumu()
          .then(sonuc => coz(sonuc.granted))
          .catch(() => coz(false));
      }
    });

    Linking.openSettings().catch(() => {
      abonelik.remove();
      Alert.alert(
        'Ayarlar açılamadı',
        'Lütfen telefonun Ayarlar > Uygulamalar bölümünden izni açınız.'
      );
      coz(false);
    });
  });
}

// İzni alır ve izin verildiyse true döner.
//
// - İzin varsa hiçbir şey sormaz.
// - İzin yoksa her basışta sistemin kendi izin penceresini açar.
//   Kullanıcı reddederse uyarı göstermez; butona tekrar basınca
//   pencere aynı şekilde yeniden açılır.
// - Telefon pencereyi artık göstermiyorsa (Android'de iki kez, iOS'ta
//   bir kez reddedildiyse işletim sistemi buna izin vermez) butona
//   basınca doğrudan uygulamanın ayarlar sayfası açılır. Kullanıcı izni
//   verip geri dönünce işlem kendiliğinden devam eder.
export async function izinAl(izinDurumu, izinIste) {
  try {
    const mevcut = await izinDurumu();
    if (mevcut.granted) return true;

    // Bu basıştan önce telefon zaten "artık sormam" durumundaysa,
    // aşağıdaki istek pencere göstermeden anında reddedilecektir.
    const oncedenEngelli = mevcut.canAskAgain === false;

    const izin = await izinIste();
    if (izin.granted) return true;

    // Pencere gösterilmediyse kullanıcıya izin verebileceği tek yer
    // olan ayarlar sayfasını aç. Pencere az önce gösterilip
    // reddedildiyse hiçbir şey yapma.
    if (oncedenEngelli && !izin.canAskAgain) {
      return await ayarlardanIzinAl(izinDurumu);
    }

    return false;
  } catch (hata) {
    console.log('İzin alınamadı:', hata);
    return false;
  }
}
