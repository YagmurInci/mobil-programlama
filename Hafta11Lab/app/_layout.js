import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Renkler } from '../constants/Renkler';

export default function RootLayout() {
  return (
    <>
      {/* Bordo başlığın üstünde saat / pil ikonları açık renk olsun */}
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: Renkler.bordo,
          },
          headerTintColor: Renkler.beyaz,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: Renkler.zemin,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Akıllı Kampüs' }}
        />

        <Stack.Screen
          name="yeni-bildirim"
          options={{ title: 'Yeni Bildirim' }}
        />

        <Stack.Screen
          name="bildirimler"
          options={{ title: 'Bildirimlerim' }}
        />

        <Stack.Screen
          name="bildirim/[id]"
          options={{ title: 'Bildirim Detayı' }}
        />
      </Stack>
    </>
  );
}
