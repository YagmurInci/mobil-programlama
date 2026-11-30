import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SepetProvider } from '../context/SepetContext';
import { Renkler } from '../constants/Renkler';

export default function RootLayout() {
  return (
    <SepetProvider>
      {/* Bordo başlığın üstünde saat / pil ikonları açık renk olsun */}
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Renkler.bordo },
          headerTintColor: Renkler.beyaz,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: Renkler.zemin },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Ürünler' }}
        />

        <Stack.Screen
          name="urun/[id]"
          options={{ title: 'Ürün Detayı' }}
        />

        <Stack.Screen
          name="sepet"
          options={{ title: 'Sepetim' }}
        />
      </Stack>
    </SepetProvider>
  );
}
