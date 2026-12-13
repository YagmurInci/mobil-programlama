import { Alert, Platform } from 'react-native';

// react-native-web'de Alert.alert hiçbir şey göstermez.
// Web sürümünde uyarılar ve onay pencereleri çalışsın diye
// tarayıcının kendi alert / confirm pencereleri kullanılır.
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  Alert.alert = (baslik, mesaj, butonlar) => {
    const metin = [baslik, mesaj].filter(Boolean).join('\n\n');
    const liste = Array.isArray(butonlar) ? butonlar : [];

    const iptal = liste.find(b => b.style === 'cancel');
    const onay = liste.filter(b => b !== iptal).pop();

    // İki seçenekli pencere: Tamam / İptal
    if (iptal && onay) {
      if (window.confirm(metin)) {
        onay.onPress?.();
      } else {
        iptal.onPress?.();
      }
      return;
    }

    window.alert(metin);
    (onay || iptal)?.onPress?.();
  };
}
