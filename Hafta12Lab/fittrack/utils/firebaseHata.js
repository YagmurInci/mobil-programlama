// Firebase Authentication hata kodlarını kullanıcının anlayacağı
// Türkçe mesajlara çevirir.
//
// Not: Firebase, güvenlik gereği (e-posta numaralandırma koruması)
// yanlış şifre ile kayıtlı olmayan e-postayı çoğu projede ayırt
// etmez; ikisi için de "auth/invalid-credential" döner. Bu yüzden
// mesaj "e-posta veya şifre hatalı" şeklindedir.
const MESAJLAR = {
  'auth/invalid-credential': 'E-posta adresi veya şifre hatalı.',
  'auth/wrong-password': 'E-posta adresi veya şifre hatalı.',
  'auth/user-not-found': 'E-posta adresi veya şifre hatalı.',
  'auth/invalid-login-credentials': 'E-posta adresi veya şifre hatalı.',
  'auth/invalid-email': 'Geçerli bir e-posta adresi giriniz.',
  'auth/missing-password': 'Şifrenizi giriniz.',
  'auth/user-disabled': 'Bu hesap devre dışı bırakılmış.',
  'auth/too-many-requests':
    'Çok fazla hatalı deneme yapıldı. Lütfen birkaç dakika sonra tekrar deneyiniz.',
  'auth/network-request-failed':
    'İnternet bağlantısı kurulamadı. Bağlantınızı kontrol ediniz.',
  'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalıdır.',
};

export function authHataMesaji(hata, varsayilan = 'İşlem tamamlanamadı.') {
  return MESAJLAR[hata?.code] || varsayilan;
}
