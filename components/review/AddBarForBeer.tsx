import { useMemo, useState } from 'react';
import { Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { Atmosphere, Bar, BeerServing, Characteristic } from '@/lib/api';
import { ChipSelect, formStyles as styles } from './shared';
import AddBar from './AddBar';

const VISIBLE_BARS = 6;

export type NewOffering = { bar: Bar; serving: BeerServing; size: number; price: number };

type Props = {
  bars: Bar[];
  servings: BeerServing[];
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
  onBarAdded: (bar: Bar) => void;
  onChosen: (offering: NewOffering) => void;
  onInputFocus?: () => void;
};

const parseNumber = (text: string) => parseFloat(text.replace(',', '.'));

// Shown when the chosen beer isn't listed at the user's bar: picks (or adds) the bar and how the beer is served there.
export default function AddBarForBeer({
  bars,
  servings,
  atmospheres,
  characteristics,
  onBarAdded,
  onChosen,
  onInputFocus,
}: Props) {
  const [barId, setBarId] = useState<string | null>(null);
  const [barFilter, setBarFilter] = useState('');
  const [showAddBar, setShowAddBar] = useState(false);
  const [servingId, setServingId] = useState<string | null>(null);
  const [size, setSize] = useState('');
  const [price, setPrice] = useState('');

  const bar = bars.find((candidate) => candidate.bar_id === barId);

  const visibleBars = useMemo(() => {
    const term = barFilter.trim().toLowerCase();
    return bars
      .filter((candidate) => `${candidate.bar_name} ${candidate.bar_address}`.toLowerCase().includes(term))
      .slice(0, VISIBLE_BARS);
  }, [bars, barFilter]);

  const handleUse = () => {
    const serving = servings.find((candidate) => candidate.beer_serving_id === servingId);
    const parsedSize = parseNumber(size);
    const parsedPrice = parseNumber(price);
    if (!bar) return Alert.alert('Missing bar', 'Choose the bar where you had the beer.');
    if (!serving) return Alert.alert('Missing serving', 'Choose how the beer was served.');
    if (!Number.isFinite(parsedSize) || parsedSize <= 0 || parsedSize > 100) {
      return Alert.alert('Invalid size', 'Enter the size, for example 33 or 50.');
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 1000) {
      return Alert.alert('Invalid price', 'Enter the price, for example 6.50.');
    }
    onChosen({
      bar,
      serving,
      size: Math.round(parsedSize * 10) / 10,
      price: Math.round(parsedPrice * 100) / 100,
    });
  };

  return (
    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 }}>
      <Text style={styles.rowTitle}>Add this beer to a bar</Text>
      <Text style={styles.rowSubtitle}>The beer will be listed at the bar once you submit your review.</Text>

      <Text style={styles.label}>Bar</Text>
      {bar ? (
        <>
          <View style={[styles.row, styles.rowSelected]}>
            <Text style={[styles.rowTitle, styles.selectedText]}>{bar.bar_name}</Text>
            <Text style={[styles.rowSubtitle, styles.selectedText]}>{bar.bar_address}</Text>
          </View>
          <TouchableOpacity onPress={() => setBarId(null)}>
            <Text style={styles.link}>Change bar</Text>
          </TouchableOpacity>
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Search bars"
            placeholderTextColor="#596CFF80"
            value={barFilter}
            onChangeText={setBarFilter}
            onFocus={onInputFocus}
            autoCorrect={false}
          />
          {visibleBars.map((candidate) => (
            <TouchableOpacity key={candidate.bar_id} style={styles.row} onPress={() => setBarId(candidate.bar_id)}>
              <Text style={styles.rowTitle}>{candidate.bar_name}</Text>
              <Text style={styles.rowSubtitle}>{candidate.bar_address}</Text>
            </TouchableOpacity>
          ))}
          {visibleBars.length === 0 && <Text style={styles.muted}>No bars found</Text>}

          {showAddBar ? (
            <AddBar
              initialName={barFilter}
              atmospheres={atmospheres}
              characteristics={characteristics}
              onInputFocus={onInputFocus}
              onAdded={(added) => {
                onBarAdded(added);
                setBarId(added.bar_id);
                setBarFilter('');
                setShowAddBar(false);
              }}
            />
          ) : (
            <TouchableOpacity onPress={() => setShowAddBar(true)}>
              <Text style={styles.link}>Can&apos;t find the bar? Add it</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {bar && (
        <>
          <Text style={styles.label}>Served as</Text>
          <ChipSelect
            options={servings.map((s) => ({ id: s.beer_serving_id, name: s.beer_serving_name }))}
            selected={servingId ? [servingId] : []}
            onToggle={(id) => setServingId((current) => (current === id ? null : id))}
          />

          <Text style={styles.label}>Size (cl)</Text>
          <TextInput
            style={styles.input}
            placeholder="33"
            placeholderTextColor="#596CFF80"
            value={size}
            onChangeText={setSize}
            onFocus={onInputFocus}
            keyboardType="decimal-pad"
            maxLength={5}
          />

          <Text style={styles.label}>Price</Text>
          <TextInput
            style={styles.input}
            placeholder="6.50"
            placeholderTextColor="#596CFF80"
            value={price}
            onChangeText={setPrice}
            onFocus={onInputFocus}
            keyboardType="decimal-pad"
            maxLength={7}
          />

          <TouchableOpacity onPress={handleUse} style={[styles.button, { marginTop: 16 }]}>
            <Text style={styles.buttonText}>Use this bar</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
