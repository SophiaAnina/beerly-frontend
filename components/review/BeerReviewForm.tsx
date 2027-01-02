import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { api, Atmosphere, Bar, BarBeer, Beer, BeerFlavor, BeerServing, BeerType, Brewery, Characteristic } from '@/lib/api';
import { addMyBeerReviewId } from '@/lib/myReviews';
import { ChipSelect, formStyles as styles, StarRating, toggleId, useReviewSubmit, useRevealOnLayout } from './shared';
import AddBarForBeer, { NewOffering } from './AddBarForBeer';
import AddBeer from './AddBeer';

const MAX_COMMENT_LENGTH = 200;
const VISIBLE_BEERS = 6;

type Props = {
  onSubmitted: () => void;
  onInputFocus?: () => void;
  // Called with the offset of the review details once a beer and its bar have been chosen.
  onReveal?: (y: number) => void;
};

export default function BeerReviewForm({ onSubmitted, onInputFocus, onReveal }: Props) {
  const { submitting, submit } = useReviewSubmit();

  const [allBeers, setAllBeers] = useState<Beer[]>([]);
  const [barBeers, setBarBeers] = useState<BarBeer[]>([]);
  const [bars, setBars] = useState<Bar[]>([]);
  const [flavors, setFlavors] = useState<BeerFlavor[]>([]);
  const [beerTypes, setBeerTypes] = useState<BeerType[]>([]);
  const [breweries, setBreweries] = useState<Brewery[]>([]);
  const [servings, setServings] = useState<BeerServing[]>([]);
  const [atmospheres, setAtmospheres] = useState<Atmosphere[]>([]);
  const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
  const [loading, setLoading] = useState(true);

  const [beerId, setBeerId] = useState<string | null>(null);
  const [barBeerId, setBarBeerId] = useState<string | null>(null);
  // A bar (and serving, size and price) the beer isn't listed at yet; created together with the review.
  const [newOffering, setNewOffering] = useState<NewOffering | null>(null);
  const [showAddBeer, setShowAddBeer] = useState(false);
  const [showAddBar, setShowAddBar] = useState(false);
  const [filter, setFilter] = useState('');
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [flavorIds, setFlavorIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([
        api.getBeers(),
        api.getBarBeers(),
        api.getBars(),
        api.getBeerFlavors(),
        api.getBeerTypes(),
        api.getBreweries(),
        api.getBeerServings(),
        api.getAtmospheres(),
        api.getCharacteristics(),
      ])
        .then(([beers, loadedBarBeers, loadedBars, loadedFlavors, types, loadedBreweries, loadedServings, loadedAtmospheres, loadedCharacteristics]) => {
          setAllBeers(beers.filter((beer) => beer.beer_is_active));
          setBarBeers(loadedBarBeers.filter((barBeer) => barBeer.bar_beer_is_active));
          setBars(loadedBars);
          setFlavors(loadedFlavors);
          setBeerTypes(types);
          setBreweries(loadedBreweries);
          setServings(loadedServings);
          setAtmospheres(loadedAtmospheres);
          setCharacteristics(loadedCharacteristics);
        })
        .catch((error) => Alert.alert('Error', error instanceof Error ? error.message : 'Could not load beers'))
        .finally(() => setLoading(false));
    }, []),
  );

  // One entry per beer, with the bar offerings that serve it (none for a beer nobody has listed yet).
  const beers = useMemo(() => {
    const offeringsByBeer = new Map<string, BarBeer[]>();
    for (const barBeer of barBeers) {
      offeringsByBeer.set(barBeer.beer.beer_id, [...(offeringsByBeer.get(barBeer.beer.beer_id) ?? []), barBeer]);
    }
    return allBeers.map((beer) => ({ beer, offerings: offeringsByBeer.get(beer.beer_id) ?? [] }));
  }, [allBeers, barBeers]);

  const selectedBeer = beers.find((entry) => entry.beer.beer_id === beerId);
  const selected = selectedBeer?.offerings.find((barBeer) => barBeer.bar_beer_id === barBeerId);

  const visibleBeers = useMemo(() => {
    const term = filter.trim().toLowerCase();
    return beers.filter((entry) => entry.beer.beer_name.toLowerCase().includes(term)).slice(0, VISIBLE_BEERS);
  }, [beers, filter]);

  const revealOnLayout = useRevealOnLayout(
    selected?.bar_beer_id ?? (newOffering ? `new-${newOffering.bar.bar_id}` : null),
    onReveal,
  );

  const clearBar = () => {
    setBarBeerId(null);
    setNewOffering(null);
    setShowAddBar(false);
  };

  const resetForm = () => {
    setBeerId(null);
    clearBar();
    setShowAddBeer(false);
    setFilter('');
    setRating(0);
    setComment('');
    setFlavorIds([]);
  };

  const handleSubmit = () => {
    if (!beerId) return Alert.alert('Missing beer', 'Choose the beer you want to review.');
    if (!barBeerId && !newOffering) return Alert.alert('Missing bar', 'Choose the bar where you had the beer.');
    if (rating < 1) return Alert.alert('Missing rating', 'Give the beer a rating from 1 to 5.');

    const trimmedComment = comment.trim();
    submit(
      async (userId) => {
        const review = await api.createBeerReview({
          ...(newOffering
            ? {
                new_bar_beer: {
                  bar_id: newOffering.bar.bar_id,
                  beer_id: beerId,
                  beer_serving_id: newOffering.serving.beer_serving_id,
                  bar_beer_size: newOffering.size,
                  bar_beer_price: newOffering.price,
                },
              }
            : { bar_beer_id: barBeerId! }),
          beer_rating: rating,
          ...(trimmedComment ? { beer_comment: trimmedComment } : {}),
          beer_flavor_ids: flavorIds,
        });
        await addMyBeerReviewId(userId, review.beer_review_id);
      },
      () => {
        resetForm();
        onSubmitted();
      },
    );
  };

  if (loading) return <ActivityIndicator color="#596CFF" />;

  return (
    <View style={styles.card}>
      <Text style={styles.label}>Beer</Text>
      {selectedBeer ? (
        <>
          <View style={[styles.row, styles.rowSelected]}>
            <Text style={[styles.rowTitle, styles.selectedText]}>{selectedBeer.beer.beer_name}</Text>
            {selectedBeer.beer.beer_abv ? (
              <Text style={[styles.rowSubtitle, styles.selectedText]}>{parseFloat(selectedBeer.beer.beer_abv)}%</Text>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={() => {
              setBeerId(null);
              clearBar();
            }}>
            <Text style={styles.link}>Change beer</Text>
          </TouchableOpacity>

          <Text style={styles.label}>Bar</Text>
          {newOffering ? (
            <>
              <View style={[styles.row, styles.rowSelected]}>
                <Text style={[styles.rowTitle, styles.selectedText]}>{newOffering.bar.bar_name}</Text>
                <Text style={[styles.rowSubtitle, styles.selectedText]}>
                  {newOffering.bar.bar_address} · {newOffering.serving.beer_serving_name} · {newOffering.size} cl ·{' '}
                  {newOffering.price}
                </Text>
              </View>
              <TouchableOpacity onPress={clearBar}>
                <Text style={styles.link}>Change bar</Text>
              </TouchableOpacity>
            </>
          ) : selected ? (
            <>
              <View style={[styles.row, styles.rowSelected]}>
                <Text style={[styles.rowTitle, styles.selectedText]}>{selected.bar.bar_name}</Text>
                <Text style={[styles.rowSubtitle, styles.selectedText]}>
                  {selected.bar.bar_address} · {selected.beer_serving.beer_serving_name}
                </Text>
              </View>
              <TouchableOpacity onPress={clearBar}>
                <Text style={styles.link}>Change bar</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              {selectedBeer.offerings.map((barBeer) => (
                <TouchableOpacity
                  key={barBeer.bar_beer_id}
                  style={styles.row}
                  onPress={() => setBarBeerId(barBeer.bar_beer_id)}>
                  <Text style={styles.rowTitle}>{barBeer.bar.bar_name}</Text>
                  <Text style={styles.rowSubtitle}>
                    {barBeer.bar.bar_address} · {barBeer.beer_serving.beer_serving_name}
                  </Text>
                </TouchableOpacity>
              ))}
              {selectedBeer.offerings.length === 0 && <Text style={styles.muted}>No bar serves this beer yet</Text>}

              {showAddBar ? (
                <AddBarForBeer
                  bars={bars}
                  servings={servings}
                  atmospheres={atmospheres}
                  characteristics={characteristics}
                  onBarAdded={(bar) => setBars((current) => [...current, bar])}
                  onChosen={(offering) => {
                    setNewOffering(offering);
                    setShowAddBar(false);
                  }}
                  onInputFocus={onInputFocus}
                />
              ) : (
                <TouchableOpacity onPress={() => setShowAddBar(true)}>
                  <Text style={styles.link}>Not listed at your bar? Add it</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </>
      ) : (
        <>
          <TextInput
            style={styles.input}
            placeholder="Search beers"
            placeholderTextColor="#596CFF80"
            value={filter}
            onChangeText={setFilter}
            onFocus={onInputFocus}
            autoCorrect={false}
          />
          {visibleBeers.map(({ beer, offerings }) => (
            <TouchableOpacity key={beer.beer_id} style={styles.row} onPress={() => setBeerId(beer.beer_id)}>
              <Text style={styles.rowTitle}>{beer.beer_name}</Text>
              <Text style={styles.rowSubtitle}>
                {new Set(offerings.map((o) => o.bar.bar_id)).size} bar(s)
                {beer.beer_abv ? ` · ${parseFloat(beer.beer_abv)}%` : ''}
              </Text>
            </TouchableOpacity>
          ))}
          {visibleBeers.length === 0 && <Text style={styles.muted}>No beers found</Text>}

          {showAddBeer ? (
            <AddBeer
              initialName={filter}
              beerTypes={beerTypes}
              breweries={breweries}
              flavors={flavors}
              onInputFocus={onInputFocus}
              onAdded={(beer) => {
                setAllBeers((current) => [
                  ...current,
                  { ...beer, beer_abv: beer.beer_abv == null ? null : String(beer.beer_abv) },
                ]);
                setBeerId(beer.beer_id);
                clearBar();
                setFilter('');
                setShowAddBeer(false);
              }}
            />
          ) : (
            <TouchableOpacity onPress={() => setShowAddBeer(true)}>
              <Text style={styles.link}>Can&apos;t find the beer? Add it</Text>
            </TouchableOpacity>
          )}
        </>
      )}

      {(selected || newOffering) && (
        <View onLayout={revealOnLayout}>
          <Text style={styles.label}>Rating</Text>
          <StarRating value={rating} onChange={setRating} />

          <Text style={styles.label}>Comment</Text>
          <TextInput
            style={[styles.input, styles.commentInput]}
            placeholder="What did you think? (optional)"
            placeholderTextColor="#596CFF80"
            value={comment}
            onChangeText={setComment}
            onFocus={onInputFocus}
            maxLength={MAX_COMMENT_LENGTH}
            multiline
          />
          <Text style={styles.counter}>
            {comment.length}/{MAX_COMMENT_LENGTH}
          </Text>

          <Text style={styles.label}>Flavors</Text>
          <ChipSelect
            options={flavors.map((f) => ({ id: f.beer_flavor_id, name: f.beer_flavor_name }))}
            selected={flavorIds}
            onToggle={(id) => setFlavorIds((ids) => toggleId(ids, id))}
          />

          <TouchableOpacity
            onPress={handleSubmit}
            disabled={submitting}
            style={[styles.button, submitting && styles.buttonDisabled]}>
            {submitting ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>Submit review</Text>}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
