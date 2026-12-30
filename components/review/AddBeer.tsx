import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';

import { api, Beer, BeerFlavor, BeerType, Brewery } from '@/lib/api';
import { ChipSelect, formStyles as styles } from './shared';

// Matches the length of the beer table's name column.
const MAX_NAME_LENGTH = 100;

type Props = {
  initialName: string;
  beerTypes: BeerType[];
  breweries: Brewery[];
  flavors: BeerFlavor[];
  onAdded: (beer: Beer) => void;
  onInputFocus?: () => void;
};

// Shown when the user chooses to add a beer: saves a new row in the backend's beer table.
export default function AddBeer({ initialName, beerTypes, breweries, flavors, onAdded, onInputFocus }: Props) {
  const [name, setName] = useState(initialName.trim());
  const [abv, setAbv] = useState('');
  const [typeId, setTypeId] = useState<string | null>(null);
  const [breweryId, setBreweryId] = useState<string | null>(null);
  const [flavorId, setFlavorId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleAdd = async () => {
    const parsedAbv = parseFloat(abv.replace(',', '.'));
    if (!name.trim()) return Alert.alert('Missing name', 'Enter the name of the beer.');
    if (!Number.isFinite(parsedAbv) || parsedAbv < 0 || parsedAbv > 99.99) {
      return Alert.alert('Invalid ABV', 'Enter the alcohol percentage, for example 5.2.');
    }
    if (!typeId) return Alert.alert('Missing type', 'Choose a beer type.');
    if (!breweryId) return Alert.alert('Missing brewery', 'Choose a brewery.');
    if (!flavorId) return Alert.alert('Missing flavor', 'Choose a flavor for the beer.');

    setSaving(true);
    try {
      const created = await api.createBeer({
        beer_name: name.trim(),
        beer_abv: Math.round(parsedAbv * 100) / 100,
        beer_type_id: typeId,
        brewery_id: breweryId,
        beer_flavor_id: flavorId,
        beer_is_active: true,
      });
      onAdded(created);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not add the beer');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12 }}>
      <Text style={styles.rowTitle}>Add a new beer</Text>
      <Text style={styles.rowSubtitle}>It will be saved and shown to everyone.</Text>

      <Text style={styles.label}>Beer name</Text>
      <TextInput
        style={styles.input}
        placeholder="Name of the beer"
        placeholderTextColor="#596CFF80"
        value={name}
        onChangeText={setName}
        onFocus={onInputFocus}
        maxLength={MAX_NAME_LENGTH}
      />

      <Text style={styles.label}>ABV (%)</Text>
      <TextInput
        style={styles.input}
        placeholder="5.2"
        placeholderTextColor="#596CFF80"
        value={abv}
        onChangeText={setAbv}
        onFocus={onInputFocus}
        keyboardType="decimal-pad"
        maxLength={5}
      />

      <Text style={styles.label}>Type</Text>
      <ChipSelect
        options={beerTypes.map((t) => ({ id: t.beer_type_id, name: t.beer_type_name }))}
        selected={typeId ? [typeId] : []}
        onToggle={(id) => setTypeId((current) => (current === id ? null : id))}
      />

      <Text style={styles.label}>Brewery</Text>
      <ChipSelect
        options={breweries.map((b) => ({ id: b.brewery_id, name: b.brewery_name }))}
        selected={breweryId ? [breweryId] : []}
        onToggle={(id) => setBreweryId((current) => (current === id ? null : id))}
      />

      <Text style={styles.label}>Flavor</Text>
      <ChipSelect
        options={flavors.map((f) => ({ id: f.beer_flavor_id, name: f.beer_flavor_name }))}
        selected={flavorId ? [flavorId] : []}
        onToggle={(id) => setFlavorId((current) => (current === id ? null : id))}
      />

      <TouchableOpacity
        onPress={handleAdd}
        disabled={saving}
        style={[styles.button, { marginTop: 16 }, saving && styles.buttonDisabled]}>
        {saving ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Add beer</Text>}
      </TouchableOpacity>
    </View>
  );
}
