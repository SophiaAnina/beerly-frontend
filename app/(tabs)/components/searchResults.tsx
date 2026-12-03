import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SearchResult, formatPriceRange } from '@/services/bars';

type Props = {
  results: SearchResult[];
  loading: boolean;
  onSelect: (bar: SearchResult) => void;
};

export default function SearchResults({ results, loading, onSelect }: Props) {
  return (
    <View style={styles.panel}>
      <ScrollView keyboardShouldPersistTaps="handled">
        {!results.length && <Text style={styles.empty}>{loading ? 'Searching…' : 'No bars match your search'}</Text>}
        {results.map((bar) => (
          <TouchableOpacity key={bar.id} style={styles.row} onPress={() => onSelect(bar)}>
            <View style={styles.rowHeader}>
              <Text style={styles.name}>{bar.name}</Text>
              <Text style={styles.price}>{formatPriceRange(bar.minBeerPrice, bar.maxBeerPrice) ?? ''}</Text>
            </View>
            {bar.atmospheres.length > 0 && <Text style={styles.meta}>{bar.atmospheres.join(' · ')}</Text>}
            {bar.beers.slice(0, 3).map((beer) => (
              <Text key={beer.id} style={[styles.beer, beer.matchesQuery && styles.beerMatch]}>
                🍺 {beer.name} ({beer.type}) · {beer.price} kr
              </Text>
            ))}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 112,
    alignSelf: 'center',
    width: '90%',
    maxHeight: '45%',
    zIndex: 90,
    backgroundColor: 'white',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#596CFF',
    overflow: 'hidden',
  },
  empty: { padding: 18, fontSize: 16, color: '#596CFF', textAlign: 'center', fontWeight: '600' },
  row: { paddingVertical: 12, paddingHorizontal: 18, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#ccd' },
  rowHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  name: { fontSize: 18, fontWeight: '800', color: '#111', flexShrink: 1 },
  price: { fontSize: 16, fontWeight: '700', color: '#596CFF' },
  meta: { fontSize: 14, color: '#596CFF', marginTop: 2, fontWeight: '600' },
  beer: { fontSize: 14, color: '#444', marginTop: 2 },
  beerMatch: { fontWeight: '800', color: '#111' },
});
