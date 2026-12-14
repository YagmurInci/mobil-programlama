import { useState } from 'react';
import { Alert, View } from 'react-native';
import { useRouter } from 'expo-router';

import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from 'firebase/auth';

import { auth } from '../../config/firebase';
import { COLORS } from '../../constants/theme';
import { authHataMesaji } from '../../utils/firebaseHata';

import {
  Sayfa,
  Baslik,
  Yazi,
  Alan,
  Kart,
  Buton,
} from '../../components/UI';

export default function Giris() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  // Hatalı girişte formun içinde gösterilen mesaj.
  const [hata, setHata] = useState('');

  async function girisYap() {
    if (!email.trim() || !password) {
      setHata('E-posta adresinizi ve şifrenizi giriniz.');
      return;
    }

    setHata('');
    setBusy(true);

    try {
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );
    } catch (error) {
      setHata(
        authHataMesaji(
          error,
          'Giriş yapılamadı. Bilgilerinizi ve internet bağlantınızı kontrol ediniz.'
        )
      );
    } finally {
      setBusy(false);
    }
  }

  async function sifreSifirla() {
    if (!email.trim()) {
      Alert.alert('Önce e-posta adresinizi giriniz.');
      return;
    }

    setBusy(true);

    try {
      await sendPasswordResetEmail(
        auth,
        email.trim()
      );

      Alert.alert(
        'Şifre sıfırlama',
        'Adres uygunsa şifre sıfırlama bağlantısı gönderilecektir.'
      );
    } catch (error) {
      Alert.alert('Şifre sıfırlama', authHataMesaji(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Sayfa style={{
      flexGrow: 1,
      justifyContent: 'center',
    }}>
      <Baslik style={{
        fontSize: 65,
        textAlign: 'center',
      }}>
        FitTrack
      </Baslik>

      <Yazi style={{ textAlign: 'center' }}>
        Her adım, yeni bir başlangıç.
      </Yazi>

      <Kart>
        <Baslik>Hoş geldin</Baslik>

        <Alan
          etiket="E-posta adresi"
          value={email}
          onChangeText={metin => {
            setEmail(metin);
            setHata('');
          }}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Alan
          etiket="Şifre"
          value={password}
          onChangeText={metin => {
            setPassword(metin);
            setHata('');
          }}
          secureTextEntry
        />

        {hata ? (
          <View style={{
            backgroundColor: '#FDECEC',
            borderColor: COLORS.danger,
            borderWidth: 1,
            borderRadius: 12,
            padding: 12,
          }}>
            <Yazi bold style={{ color: COLORS.danger }}>
              {hata}
            </Yazi>
          </View>
        ) : null}

        <Buton
          baslik={busy ? 'İşlem yapılıyor...' : 'Giriş Yap'}
          disabled={busy}
          onPress={girisYap}
        />

        <Buton
          baslik="Şifremi Unuttum"
          renk={COLORS.lavender}
          metinRengi={COLORS.text}
          disabled={busy}
          onPress={sifreSifirla}
        />

        <Buton
          baslik="Yeni Hesap Oluştur"
          renk={COLORS.accent}
          disabled={busy}
          onPress={() => router.push('/kayit')}
        />
      </Kart>
    </Sayfa>
  );
}
