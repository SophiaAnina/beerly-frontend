import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';

import { api, ApiError, Bar } from '@/lib/api';
import { useAuth } from '@/context/auth';
import { formStyles as styles } from './shared';
import AddressAutofill from './AddressAutofill';

// Matches the length of the bar table's name and address columns.
const MAX_LENGTH = 100;

type Props = {
  initialName: string;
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

async function currentAddress(): Promise<(Coordinates & { text: string }) | null> {
  const position = await currentPosition();
  if (!position) return null;
  try {
    const [place] = await Location.reverseGeocodeAsync(position);
    if (!place) return null;
    const street = [place.street ?? place.name, place.streetNumber].filter(Boolean).join(' ');
    const city = [place.postalCode, place.city ?? place.subregion].filter(Boolean).join(' ');
    const text = [street, city].filter(Boolean).join(', ');
    return text ? { ...position, text } : null;
  } catch {
    return null;
  }
}

// Shown when a bar search has no match: saves a new row in the backend's bar table.
export default function AddBar({ initialName, onAdded, onInputFocus }: Props) {
  const { token, signOut } = useAuth();
  const [name, setName] = useState(initialName.trim());
  const [address, setAddress] = useState('');
  const [picked, setPicked] = useState<(Coordinates & { text: string }) | null>(null);
  const [saving, setSaving] = useState(false);
  const [locating, setLocating] = useState(false);
  const [filledAddress, setFilledAddress] = useState('');

  const fillFromLocation = async () => {
    setLocating(true);
    const here = await currentAddress();
    setLocating(false);
    if (!here) return Alert.alert('Location unavailable', 'Allow location access or type the address instead.');
    const text = here.text.slice(0, MAX_LENGTH);
    setFilledAddress(text);
    setAddress(text);
    setPicked({ ...here, text });
  };

  const save = async (position: Coordinates) => {
    if (!token) return;
    setSaving(true);
    try {
      const created = await api.createBar({
        bar_name: name.trim(),
        bar_address: address.trim(),
        bar_latitude: position.latitude,
        bar_longitude: position.longitude,
      });
      onAdded({ ...created, atmospheres: [], characteristics: [] });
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

    setSaving(true);
    // A suggestion from the autofill already carries coordinates, so only typed addresses are geocoded.
    const position = picked?.text === address.trim() ? picked : await geocode(address.trim());
    setSaving(false);

    if (position) return save(position);

    // The address couldn't be placed, so offer to pin the bar where the user is standing.
    Alert.alert('Address not found', "We couldn't find that address on the map. Are you at the bar right now?", [
      { text: 'Edit address', style: 'cancel' },
      {
        text: 'Use my location',
        onPress: async () => {
          setSaving(true);
          const here = await currentPosition();
          setSaving(false);
          if (here) await save(here);
          else Alert.alert('Location unavailable', 'Allow location access or try a more exact address.');
        },
      },
    ]);
  };

  return (
    <View style={{ marginTop: 12, borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 12, backgroundColor: 'transparent' }}>
      <Text style={styles.rowTitle}>Can&apos;t find the bar? Add it</Text>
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
        filledValue={filledAddress}
      />
      <TouchableOpacity onPress={fillFromLocation} disabled={locating || saving} style={{ marginTop: 8 }}>
        {locating ? (
          <ActivityIndicator color="#596CFF" />
        ) : (
          <Text style={{ color: '#596CFF', fontWeight: '700' }}>Use my current location</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        onPress={handleAdd}
        disabled={saving}
        style={[styles.button, { marginTop: 16 }, saving && styles.buttonDisabled]}>
        {saving ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Add bar</Text>}
      </TouchableOpacity>
    </View>
  );
}
