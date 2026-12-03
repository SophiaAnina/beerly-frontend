import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';

type Props = {
  value: number;
  onChange: (value: number) => void;
};

export default function StarRating({ value, onChange }: Props) {
  return (
    <View style={styles.row}>
      {[1, 2, 3, 4, 5].map((star) => (
        <TouchableOpacity key={star} onPress={() => onChange(value === star ? 0 : star)}>
          <Text style={[styles.star, star <= value && styles.starActive]}>★</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 6, backgroundColor: 'transparent' },
  star: { fontSize: 40, color: 'rgba(89, 108, 255, 0.3)' },
  starActive: { color: '#596CFF' },
});
