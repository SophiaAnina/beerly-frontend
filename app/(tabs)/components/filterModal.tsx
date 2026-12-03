import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { SymbolView } from 'expo-symbols';
import ChipSelect from '@/components/ChipSelect';
import { Option } from '@/services/reviews';
import { SearchFilters } from '@/services/bars';

export const PRICE_MIN = 20;
export const PRICE_MAX = 120;
const PRICE_STEP = 5;

type Props = {
  visible: boolean;
  filters: SearchFilters;
  atmospheres: Option[];
  beerTypes: Option[];
  onApply: (filters: SearchFilters) => void;
  onClose: () => void;
};

export default function FilterModal({ visible, onClose, ...sheetProps }: Props) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      {/* Mounted only while open, so the draft starts from the applied filters each time */}
      <FilterSheet {...sheetProps} onClose={onClose} />
    </Modal>
  );
}

function FilterSheet({ filters, atmospheres, beerTypes, onApply, onClose }: Omit<Props, 'visible'>) {
  const [draft, setDraft] = useState(filters);

  const sliderValue = draft.maxPrice ?? PRICE_MAX;
  const priceLabel = draft.maxPrice === null ? 'Any price' : `Up to ${draft.maxPrice} kr`;

  return (
    <View style={styles.sheet}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>ADVANCED SEARCH</Text>
            <Text style={styles.title}>Find your beer spot</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.close} accessibilityLabel="Close filters">
            <SymbolView name={{ ios: 'xmark', android: 'close', web: 'close' }} tintColor="#111" size={20} />
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>Atmosphere</Text>
        <ChipSelect
          options={atmospheres}
          selected={draft.atmosphereIds}
          onChange={(atmosphereIds) => setDraft({ ...draft, atmosphereIds })}
        />

        <View style={styles.priceRow}>
          <Text style={styles.label}>Price per beer</Text>
          <Text style={styles.price}>{priceLabel}</Text>
        </View>
        <Slider
          minimumValue={PRICE_MIN}
          maximumValue={PRICE_MAX}
          step={PRICE_STEP}
          value={sliderValue}
          minimumTrackTintColor="#596CFF"
          thumbTintColor="#596CFF"
          onValueChange={(value) => setDraft((d) => ({ ...d, maxPrice: value >= PRICE_MAX ? null : value }))}
        />

        <Text style={styles.label}>Beer type</Text>
        <ChipSelect
          options={beerTypes}
          selected={draft.beerTypeIds}
          onChange={(beerTypeIds) => setDraft({ ...draft, beerTypeIds })}
        />

        <TouchableOpacity
          style={styles.apply}
          onPress={() => {
            onApply(draft);
            onClose();
          }}
        >
          <Text style={styles.applyText}>Show results</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setDraft({ ...draft, atmosphereIds: [], beerTypeIds: [], maxPrice: null })}>
          <Text style={styles.reset}>Reset filters</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85%',
    backgroundColor: 'white',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  content: { padding: 24, gap: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  eyebrow: { fontSize: 12, fontWeight: '700', color: '#596CFF', letterSpacing: 1 },
  title: { fontSize: 28, fontWeight: '800', color: '#111', marginTop: 4 },
  close: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#F1F2F8', alignItems: 'center', justifyContent: 'center' },
  label: { fontSize: 16, fontWeight: '700', color: '#111', marginTop: 10 },
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  price: { fontSize: 15, fontWeight: '700', color: '#596CFF', marginTop: 10 },
  apply: { backgroundColor: '#596CFF', paddingVertical: 16, borderRadius: 40, marginTop: 16 },
  applyText: { textAlign: 'center', color: 'white', fontSize: 20, fontWeight: '700' },
  reset: { textAlign: 'center', color: '#596CFF', fontSize: 16, fontWeight: '700', paddingVertical: 6 },
});
