import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import * as Location from 'expo-location';
import { Text, View } from '@/components/Themed';
import ChipSelect from '@/components/ChipSelect';
import StarRating from '@/components/StarRating';
import { useAuth } from '@/context/auth';
import { ApiError } from '@/services/api';
import { BackendBar, fetchBackendBars } from '@/services/bars';
import {
  BarBeer,
  ReviewOptions,
  createBar,
  createBarBeer,
  createBarReview,
  createBeerReview,
  fetchBarBeers,
  fetchReviewOptions,
} from '@/services/reviews';

const DEFAULT_SIZE_CL = '40';

export default function Review() {
  const { token, signOut } = useAuth();
  const [mode, setMode] = useState<'bar' | 'beer' | null>(null);
  const [options, setOptions] = useState<ReviewOptions | null>(null);
  const [bars, setBars] = useState<BackendBar[]>([]);
  const [search, setSearch] = useState('');
  const [barId, setBarId] = useState<string | null>(null);

  const [addingBar, setAddingBar] = useState(false);
  const [newBarName, setNewBarName] = useState('');
  const [newBarAddress, setNewBarAddress] = useState('');
  const [newBarCoords, setNewBarCoords] = useState<{ latitude: number; longitude: number } | null>(null);

  const [barRating, setBarRating] = useState(0);
  const [barComment, setBarComment] = useState('');
  const [atmosphereIds, setAtmosphereIds] = useState<string[]>([]);
  const [characteristicIds, setCharacteristicIds] = useState<string[]>([]);

  const [menu, setMenu] = useState<BarBeer[]>([]);
  const [barBeerId, setBarBeerId] = useState<string | null>(null);
  const [addingBeer, setAddingBeer] = useState(false);
  const [newBeerId, setNewBeerId] = useState<string[]>([]);
  const [newServingId, setNewServingId] = useState<string[]>([]);
  const [newSize, setNewSize] = useState(DEFAULT_SIZE_CL);
  const [newPrice, setNewPrice] = useState('');

  const [beerRating, setBeerRating] = useState(0);
  const [beerComment, setBeerComment] = useState('');
  const [flavorIds, setFlavorIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleError = useCallback(
    (error: unknown) => {
      if (error instanceof ApiError && error.status === 401) {
        signOut();
        return;
      }
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    },
    [signOut],
  );

  const loadBars = useCallback(() => fetchBackendBars().then(setBars), []);

  useEffect(() => {
    fetchReviewOptions()
      .then((loaded) => {
        setOptions(loaded);
        setNewServingId(loaded.servings[0] ? [loaded.servings[0].id] : []);
      })
      .catch(handleError);
    loadBars().catch(handleError);
  }, [handleError, loadBars]);

  const loadMenu = useCallback(
    (id: string) => fetchBarBeers(id).then(setMenu).catch(handleError),
    [handleError],
  );

  const selectBar = useCallback(
    (id: string | null) => {
      setBarId(id);
      setMenu([]);
      setBarBeerId(null);
      setAddingBeer(false);
      if (id) loadMenu(id);
    },
    [loadMenu],
  );

  const filteredBars = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? bars.filter((bar) => bar.name.toLowerCase().includes(query)) : bars;
  }, [bars, search]);

  const selectedBar = bars.find((bar) => bar.id === barId);

  const startAddingBar = async () => {
    setNewBarName(search.trim());
    setNewBarAddress('');
    setNewBarCoords(null);
    setAddingBar(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Location needed', 'Allow location access so the new bar can be placed on the map.');
        return;
      }
      const { coords } = await Location.getCurrentPositionAsync({});
      setNewBarCoords({ latitude: coords.latitude, longitude: coords.longitude });

      const [place] = await Location.reverseGeocodeAsync(coords).catch(() => []);
      const street = [place?.street, place?.streetNumber].filter(Boolean).join(' ');
      const address = [street, place?.city].filter(Boolean).join(', ');
      if (address) setNewBarAddress((current) => current || address);
    } catch (error) {
      handleError(error);
    }
  };

  const saveBar = async () => {
    if (!token) return;
    if (!newBarName.trim() || !newBarAddress.trim()) {
      Alert.alert('Missing info', 'Enter a name and an address for the bar.');
      return;
    }
    if (!newBarCoords) {
      Alert.alert('Location needed', 'We could not get your location, so the bar cannot be placed on the map.');
      return;
    }

    setSubmitting(true);
    try {
      const bar = await createBar(token, {
        bar_name: newBarName.trim(),
        bar_address: newBarAddress.trim(),
        bar_latitude: newBarCoords.latitude,
        bar_longitude: newBarCoords.longitude,
      });
      await loadBars();
      selectBar(bar.bar_id);
      setSearch('');
      setAddingBar(false);
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const saveBarBeer = async () => {
    if (!token || !barId) return;
    const price = Number(newPrice);
    const size = Number(newSize);
    if (!newBeerId[0] || !newServingId[0] || !Number.isInteger(price) || !newPrice || !Number.isInteger(size) || size < 1) {
      Alert.alert('Missing info', 'Pick a beer and a serving, and enter the size (cl) and price (kr) as whole numbers.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await createBarBeer(token, {
        bar_id: barId,
        beer_id: newBeerId[0],
        beer_serving_id: newServingId[0],
        bar_beer_size: size,
        bar_beer_price: price,
      });
      await loadMenu(barId);
      await loadBars();
      setBarBeerId(created.bar_beer_id);
      setAddingBeer(false);
      setNewBeerId([]);
      setNewPrice('');
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setMode(null);
    setAddingBar(false);
    selectBar(null);
    setSearch('');
    setBarRating(0);
    setBarComment('');
    setAtmosphereIds([]);
    setCharacteristicIds([]);
    setBarBeerId(null);
    setBeerRating(0);
    setBeerComment('');
    setFlavorIds([]);
  };

  const submit = async () => {
    if (!token || !barId) return;
    const reviewBar = mode === 'bar' && barRating > 0;
    const reviewBeer = mode === 'beer' && !!barBeerId && beerRating > 0;
    if (!reviewBar && !reviewBeer) {
      Alert.alert(
        'Nothing to review',
        mode === 'bar' ? 'Give the bar a star rating first.' : 'Pick a beer and give it a star rating first.',
      );
      return;
    }

    setSubmitting(true);
    try {
      if (reviewBar) {
        await createBarReview(token, {
          bar_id: barId,
          bar_rating: barRating,
          bar_comment: barComment.trim() || undefined,
          atmosphere_ids: atmosphereIds,
          characteristic_ids: characteristicIds,
        });
      }
      if (reviewBeer) {
        await createBeerReview(token, {
          bar_beer_id: barBeerId,
          beer_rating: beerRating,
          beer_comment: beerComment.trim() || undefined,
          beer_flavor_ids: flavorIds,
        });
      }
      Alert.alert('Thanks!', 'Your review has been saved.');
      reset();
    } catch (error) {
      handleError(error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Text style={styles.label}>SHARE YOUR EXPERIENCE</Text>
      <Text style={styles.heading}>What would you like to review</Text>
      <Text>Help other beer lovers find the right place and the right pour</Text>

      {mode === null && (
        <View style={styles.choices}>
          <TouchableOpacity style={styles.button} onPress={() => setMode('bar')}>
            <Text style={styles.buttonText}>Review a bar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={() => setMode('beer')}>
            <Text style={styles.buttonText}>Review a beer</Text>
          </TouchableOpacity>
        </View>
      )}

      {mode !== null && (
        <>
      <TouchableOpacity onPress={reset}>
        <Text style={styles.backLink}>← Back</Text>
      </TouchableOpacity>
      
      <TextInput
        style={styles.input}
        placeholder="Search for a bar"
        placeholderTextColor="#596CFF80"
        value={search}
        onChangeText={setSearch}
      />
      {filteredBars.slice(0, 6).map((bar) => (
        <TouchableOpacity
          key={bar.id}
          onPress={() => selectBar(bar.id)}
          style={[styles.row, bar.id === barId && styles.rowActive]}
        >
          <Text style={[styles.rowText, bar.id === barId && styles.rowTextActive]}>{bar.name}</Text>
        </TouchableOpacity>
      ))}
      {!addingBar && (
        <TouchableOpacity onPress={startAddingBar}>
          <Text style={styles.link}>Can’t find it? Add a new bar</Text>
        </TouchableOpacity>
      )}

      {addingBar && (
        <View style={styles.card}>
          <Text style={styles.label}>New bar</Text>
          <TextInput
            style={styles.input}
            placeholder="Bar name"
            placeholderTextColor="#596CFF80"
            value={newBarName}
            onChangeText={setNewBarName}
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            placeholderTextColor="#596CFF80"
            value={newBarAddress}
            onChangeText={setNewBarAddress}
          />
          <Text style={styles.hint}>
            {newBarCoords ? 'The bar will be placed at your current location.' : 'Getting your location…'}
          </Text>
          <TouchableOpacity style={styles.button} onPress={saveBar} disabled={submitting}>
            <Text style={styles.buttonText}>Add bar</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setAddingBar(false)}>
            <Text style={styles.link}>Cancel</Text>
          </TouchableOpacity>
        </View>
      )}

      {selectedBar && options && (
        <>
          <Text style={styles.section}>{selectedBar.name}</Text>

          {mode === 'bar' && (
            <>
              <Text style={styles.label}>Rate the bar</Text>
              <StarRating value={barRating} onChange={setBarRating} />
              <TextInput
                style={styles.input}
                placeholder="Comment (optional)"
                placeholderTextColor="#596CFF80"
                maxLength={200}
                value={barComment}
                onChangeText={setBarComment}
              />
              <Text style={styles.label}>Atmosphere</Text>
              <ChipSelect options={options.atmospheres} selected={atmosphereIds} onChange={setAtmosphereIds} />
              <Text style={styles.label}>Characteristics</Text>
              <ChipSelect options={options.characteristics} selected={characteristicIds} onChange={setCharacteristicIds} />
            </>
          )}

          {mode === 'beer' && (
            <>
          <Text style={styles.section}>Beer</Text>
          {menu.map((item) => (
            <TouchableOpacity
              key={item.bar_beer_id}
              onPress={() => setBarBeerId(item.bar_beer_id === barBeerId ? null : item.bar_beer_id)}
              style={[styles.row, item.bar_beer_id === barBeerId && styles.rowActive]}
            >
              <Text style={[styles.rowText, item.bar_beer_id === barBeerId && styles.rowTextActive]}>
                {item.beer.beer_name} · {item.beer_serving.beer_serving_name} {item.bar_beer_size} cl · {item.bar_beer_price} kr
              </Text>
            </TouchableOpacity>
          ))}
          {!addingBeer && (
            <TouchableOpacity onPress={() => setAddingBeer(true)}>
              <Text style={styles.link}>Beer not listed? Add it to this bar</Text>
            </TouchableOpacity>
          )}

          {addingBeer && (
            <View style={styles.card}>
              <Text style={styles.label}>Beer</Text>
              <ChipSelect options={options.beers} selected={newBeerId} onChange={setNewBeerId} multiple={false} />
              <Text style={styles.label}>Serving</Text>
              <ChipSelect options={options.servings} selected={newServingId} onChange={setNewServingId} multiple={false} />
              <TextInput
                style={styles.input}
                placeholder="Size in cl"
                placeholderTextColor="#596CFF80"
                keyboardType="number-pad"
                value={newSize}
                onChangeText={setNewSize}
              />
              <TextInput
                style={styles.input}
                placeholder="Price in kr"
                placeholderTextColor="#596CFF80"
                keyboardType="number-pad"
                value={newPrice}
                onChangeText={setNewPrice}
              />
              <TouchableOpacity style={styles.button} onPress={saveBarBeer} disabled={submitting}>
                <Text style={styles.buttonText}>Add beer</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setAddingBeer(false)}>
                <Text style={styles.link}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {barBeerId && (
            <>
              <Text style={styles.label}>Rate the beer</Text>
              <StarRating value={beerRating} onChange={setBeerRating} />
              <TextInput
                style={styles.input}
                placeholder="Comment (optional)"
                placeholderTextColor="#596CFF80"
                maxLength={200}
                value={beerComment}
                onChangeText={setBeerComment}
              />
              <Text style={styles.label}>Flavors</Text>
              <ChipSelect options={options.flavors} selected={flavorIds} onChange={setFlavorIds} />
            </>
          )}
            </>
          )}

          <TouchableOpacity style={[styles.button, styles.submit]} onPress={submit} disabled={submitting}>
            <Text style={styles.buttonText}>{submitting ? 'Saving…' : 'Submit review'}</Text>
          </TouchableOpacity>
        </>
      )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: '8%', paddingTop: 60, paddingBottom: 40, gap: 10 },
  heading: { fontSize: 32, fontWeight: '800' },
  choices: { gap: 14, marginTop: 20 },
  backLink: { color: '#596CFF', fontSize: 18, fontWeight: '700' },
  section: { fontSize: 24, fontWeight: '800', marginTop: 20 },
  label: { fontSize: 12, fontWeight: '700', marginTop: 6,color:'#596CFF' },
  hint: { fontSize: 14, color: '#596CFF' },
  input: {
    borderWidth: 1,
    borderColor: '#596CFF',
    borderRadius: 40,
    backgroundColor: 'rgba(89, 108, 255, 0.23)',
    fontSize: 20,
    fontWeight: '700',
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  row: {
    borderWidth: 1,
    borderColor: '#596CFF',
    borderRadius: 20,
    paddingVertical: 10,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(89, 108, 255, 0.1)',
  },
  rowActive: { backgroundColor: '#596CFF' },
  rowText: { fontSize: 18, fontWeight: '600', color: '#596CFF' },
  rowTextActive: { color: 'white' },
  card: { gap: 10, padding: 14, borderRadius: 20, borderWidth: 1, borderColor: '#596CFF', backgroundColor: 'transparent' },
  link: { color: '#596CFF', fontSize: 18, fontWeight: 'bold', textAlign: 'center', paddingVertical: 6 },
  button: { backgroundColor: '#596CFF', paddingVertical: 14, borderRadius: 40 },
  submit: { marginTop: 20 },
  buttonText: { textAlign: 'center', color: 'white', fontSize: 22, fontWeight: '700' },
});
