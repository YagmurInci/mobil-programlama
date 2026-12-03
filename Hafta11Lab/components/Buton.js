import { Pressable, Text, StyleSheet } from 'react-native';
import { Renkler } from '../constants/Renkler';

export default function Buton({
  baslik,
  onPress,
  renk = Renkler.mavi,
  disabled = false,
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.buton,
        { backgroundColor: renk },
        { opacity: disabled ? 0.5 : pressed ? 0.7 : 1 },
      ]}
    >
      <Text style={styles.yazi}>{baslik}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buton: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginVertical: 5,
  },
  yazi: {
    color: Renkler.beyaz,
    fontSize: 16,
    fontWeight: 'bold',
  },
});
