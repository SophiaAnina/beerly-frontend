import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';

type Props = {
  options: { id: string; name: string }[];
  selected: string[];
  onChange: (selected: string[]) => void;
  multiple?: boolean;
};

export default function ChipSelect({ options, selected, onChange, multiple = true }: Props) {
  const toggle = (id: string) => {
    if (!multiple) return onChange(selected[0] === id ? [] : [id]);
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id]);
  };

  return (
    <View style={styles.row}>
      {options.map((option) => {
        const active = selected.includes(option.id);
        return (
          <TouchableOpacity
            key={option.id}
            onPress={() => toggle(option.id)}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && styles.chipTextActive]}>{option.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, backgroundColor: 'transparent' },
  chip: {
    borderWidth: 1,
    borderColor: '#596CFF',
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: 'rgba(89, 108, 255, 0.1)',
  },
  chipActive: { backgroundColor: '#596CFF' },
  chipText: { fontSize: 16, fontWeight: '600', color: '#596CFF' },
  chipTextActive: { color: 'white' },
});
