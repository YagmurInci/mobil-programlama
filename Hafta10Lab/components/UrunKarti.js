import React from 'react';

import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';

import { Renkler } from '../constants/Renkler';

export default function UrunKarti({ urun, onPress }) {
  return (
    <Pressable
      style={styles.kart}
      onPress={onPress}
    >
      <Image
        source={{ uri: urun.thumbnail }}
        style={styles.resim}
        resizeMode="contain"
      />

      <View style={styles.bilgiler}>
        <Text style={styles.baslik} numberOfLines={2}>
          {urun.title}
        </Text>

        {/* Görev 1: API'den gelen gerçek puan bilgisi */}
        <Text style={styles.puan}>
          ⭐ Puan: {urun.rating}
        </Text>

        <Text style={styles.fiyat}>
          ${urun.price.toFixed(2)}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  kart: {
    flexDirection: 'row',
    backgroundColor: Renkler.kart,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Renkler.cizgi,
    alignItems: 'center',
  },

  resim: {
    width: 90,
    height: 90,
    marginRight: 12,
  },

  bilgiler: {
    flex: 1,
  },

  baslik: {
    fontSize: 16,
    fontWeight: '600',
    color: Renkler.baslik,
    marginBottom: 6,
  },

  puan: {
    fontSize: 14,
    color: Renkler.metin,
    marginBottom: 6,
  },

  fiyat: {
    fontSize: 17,
    fontWeight: 'bold',
    color: Renkler.mavi,
  },
});
