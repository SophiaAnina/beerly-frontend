import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { api, Atmosphere, Bar,ApiError,  Characteristic } from '@/lib/api';
import { ChipSelect, formStyles as styles } from './shared';
import { useAuth } from '@/context/auth';
import AddressAutofill from './AddressAutofill';


  
// Matches the length of the bar table's name and address columns.
const MAX_LENGTH = 100;

type Props = {
  initialName: string;
  atmospheres: Atmosphere[];
  characteristics: Characteristic[];
  onAdded: (bar: Bar) => void;
  onInputFocus?: () => void;
};

type Coordinates = { latitude: number; longitude: number };

async function geocode(address: string): Promise<Coordinates | null> {
  try {
    const [match] = await Location.geocodeAsync(address);
    return match ? { latitude: match.latitude, longitude: match.longitude } : null;
  } catch {
    return null;
  }
}

async function currentPosition(): Promise<Coordinates | null> {
  try {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) return null;
    const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    return { latitude: coords.latitude, longitude: coords.longitude };
  } catch {
    return null;
  }
}

// Shown when the user chooses to add a bar: saves a new row in the backend's bar table.
export default function AddBar({ initialName, atmospheres, characteristics, onAdded, onInputFocus }: Props) {
  const { token } = useAuth();
  const [name, setName] = useState(initialName.trim());
  const [address, setAddress] = useState('');
  const [picked, setPicked] = useState<(Coordinates & { text: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [atmosphereId, setAtmosphereId] = useState<string | null>(null);
  const [characteristicId, setCharacteristicId] = useState<string | null>(null);

  const save = async (position: Coordinates, atmosphere: string, characteristic: string) => {
    if (!token) return;
    setSaving(true);
    try {
      const created = await api.createBar({
        bar_name: name.trim(),
        bar_address: address.trim(),
        bar_latitude: position.latitude,
        bar_longitude: position.longitude,
        atmosphere_id: atmosphere,
        characteristic_id: characteristic,
        created_by: await api.getMyUserId(token),
      });
      onAdded({
        ...created,
        atmospheres: atmospheres.filter((a) => a.atmosphere_id === atmosphere),
        characteristics: characteristics.filter((c) => c.characteristic_id === characteristic),
      });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Api error');
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not add the bar');
    } finally {
      setSaving(false);
    }
  };

  const handleAdd = async () => {
    if (!name.trim()) return Alert.alert('Missing name', 'Enter the name of the bar.');
    if (!address.trim()) return Alert.alert('Missing address', 'Enter the address so the bar can be placed on the map.');
    if (!atmosphereId) return Alert.alert('Missing atmosphere', 'Choose an atmosphere for the bar.');
    if (!characteristicId) return Alert.alert('Missing characteristic', 'Choose a characteristic for the bar.');

    setSaving(true);
    // A suggestion from the autofill already carries coordinates, so only typed addresses are geocoded.
    const position = picked?.text === address.trim() ? picked : await geocode(address.trim());
    setSaving(false);

    if (position) return save(position, atmosphereId, characteristicId);

    // The address couldn't be placed, so offer to pin the bar where the user is standing.
    Alert.alert('Address not found', "We couldn't find that address on the map. Are you at the bar right now?", [
      { text: 'Edit address', style: 'cancel' },
      {
        text: 'Use my location',
        onPress: async () => {
          setSaving(true);
          const here = await currentPosition();
          setSaving(false);
          if (here) await save(here, atmosphereId, characteristicId);
          else Alert.alert('Location unavailable', 'Allow location access or try a more exact address.');
        },
      },
    ]);
  };

  return (
    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12, backgroundColor: 'transparent' }}>
      <Text style={styles.rowTitle}>Add a new bar</Text>
      <Text style={styles.rowSubtitle}>It will be saved and shown on the map for everyone.</Text>

      <Text style={styles.label}>Bar name</Text>
      <TextInput
        style={styles.input}
        placeholder="Name of the bar"
        placeholderTextColor="#596CFF80"
        value={name}
        onChangeText={setName}
        onFocus={onInputFocus}
        maxLength={MAX_LENGTH}
      />

      <Text style={styles.label}>Address</Text>
      <AddressAutofill
        placeholder="Street, number, city"
        value={address}
        onSelect={setPicked}
        onChangeText={setAddress}
        onFocus={onInputFocus}
        maxLength={MAX_LENGTH}
      />
      <Text style={styles.label}>Atmosphere</Text>
      <ChipSelect
        options={atmospheres.map((a) => ({ id: a.atmosphere_id, name: a.atmosphere_name }))}
        selected={atmosphereId ? [atmosphereId] : []}
        onToggle={(id) => setAtmosphereId((current) => (current === id ? null : id))}
      />

      <Text style={styles.label}>Characteristic</Text>
      <ChipSelect
        options={characteristics.map((c) => ({ id: c.characteristic_id, name: c.characteristic_name }))}
        selected={characteristicId ? [characteristicId] : []}
        onToggle={(id) => setCharacteristicId((current) => (current === id ? null : id))}
      />
      <TouchableOpacity
        onPress={handleAdd}
        disabled={saving}
        style={[styles.button, { marginTop: 16 }, saving && styles.buttonDisabled]}>
        {saving ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Add bar</Text>}
      </TouchableOpacity>
    </View>
  );
}
