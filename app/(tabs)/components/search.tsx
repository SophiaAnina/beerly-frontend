import { SymbolView } from "expo-symbols";
import Slider from "@react-native-community/slider";
import { useEffect, useMemo, useState } from "react";
import { TextInput, View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { api, Atmosphere, Bar, BarBeer, BarReview, BeerType, Characteristic } from "@/lib/api";
import { BarFilters, beerNamesByBar, emptyFilters, hasActiveFilters } from "@/lib/barSearch";

const BLUE = '#596CFF';
const RECENT_REVIEWS = 3;

type SearchProps = {
    onChange: (filters: BarFilters) => void;
    results: Bar[];
    barBeers: BarBeer[];
    // Upper end of the price slider, derived from the beers' prices.
    priceCeiling: number;
    onSelectBar: (bar: Bar) => void;
    onReviewBar: (bar: Bar) => void;
};

export default function Search({ onChange, results, barBeers, priceCeiling, onSelectBar, onReviewBar }: SearchProps){
    const [filters, setFilters] = useState<BarFilters>(emptyFilters);
    const [panelOpen, setPanelOpen] = useState(false);
    const [atmospheres, setAtmospheres] = useState<Atmosphere[]>([]);
    const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);
    const [beerTypes, setBeerTypes] = useState<BeerType[]>([]);
    const [recentReviews, setRecentReviews] = useState<BarReview[]>([]);
    const [priceDraft, setPriceDraft] = useState<number | null>(null);
    const beerNames = useMemo(() => beerNamesByBar(barBeers), [barBeers]);

    // The filter options come from the backend.
    useEffect(() => {
        api.getAtmospheres().then(setAtmospheres).catch(() => {});
        api.getCharacteristics().then(setCharacteristics).catch(() => {});
        api.getBeerTypes().then(setBeerTypes).catch(() => {});
    }, []);

    const openPanel = () => {
        setPanelOpen(true);
        api.getAllReviews().then((reviews) => setRecentReviews(reviews.slice(0, RECENT_REVIEWS))).catch(() => {});
    };

    const update = (next: BarFilters) => {
        setFilters(next);
        setPriceDraft(null);
        onChange(next);
    };

    const toggle = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    const activeCount =
        filters.atmosphereIds.length +
        filters.characteristicIds.length +
        filters.beerTypeIds.length +
        (filters.maxPrice !== null ? 1 : 0);
    const sliderValue = priceDraft ?? filters.maxPrice ?? priceCeiling;

    const searchPill = (
        <View style={styles.inputContainer}>
         <SymbolView
            style={styles.Icon}
            name={{
            ios:  'magnifyingglass',
            android:'search',
            web:'search',
            }}
            tintColor='white'
            size={30}       
            />
            <TextInput
            style={styles.input}          
            placeholder='Find a bar'
            placeholderTextColor={'#596CFF80'}
            value={filters.query}
            onChangeText={(query) => update({ ...filters, query })}
            autoCorrect={false}
            returnKeyType='search'
            />
      <TouchableOpacity onPress={() => (panelOpen ? setPanelOpen(false) : openPanel())} accessibilityLabel='Filters'>
        <SymbolView
            style={styles.Icon}
            name={{
            ios:  'slider.horizontal.3',
            android:'instant_mix',
            web:'instant_mix',
            }}
            tintColor={activeCount > 0 ? '#FFB400' : 'white'}
            size={30}       
            />
            {activeCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{activeCount}</Text>
              </View>
            )}
    </TouchableOpacity>
    </View>
    );

    if (panelOpen) {
        return (
            <View style={styles.overlay}>
                {searchPill}
                <View style={styles.sheet}>
                    <ScrollView contentContainerStyle={styles.sheetContent} keyboardShouldPersistTaps='handled'>
                        <View style={styles.sheetHeader}>
                            <View>
                                <Text style={styles.eyebrow}>ADVANCED SEARCH</Text>
                                <Text style={styles.sheetTitle}>Find your beer spot</Text>
                            </View>
                            <TouchableOpacity style={styles.closeButton} onPress={() => setPanelOpen(false)} accessibilityLabel='Close'>
                                <Text style={styles.closeText}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        <Text style={styles.sectionTitle}>Bar or neighborhood</Text>
                        <TextInput
                            style={styles.sheetInput}
                            placeholder='Search bars or addresses'
                            placeholderTextColor='#596CFF80'
                            value={filters.query}
                            onChangeText={(query) => update({ ...filters, query })}
                            autoCorrect={false}
                        />

                        <Text style={styles.sectionTitle}>Atmosphere</Text>
                        <View style={styles.pills}>
                            {atmospheres.map((atmosphere) => {
                                const selected = filters.atmosphereIds.includes(atmosphere.atmosphere_id);
                                return (
                                    <TouchableOpacity
                                        key={atmosphere.atmosphere_id}
                                        style={[styles.pill, selected && styles.pillSelected]}
                                        onPress={() => update({ ...filters, atmosphereIds: toggle(filters.atmosphereIds, atmosphere.atmosphere_id) })}>
                                        <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{atmosphere.atmosphere_name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <Text style={styles.sectionTitle}>Beer type</Text>
                        <View style={styles.pills}>
                            {beerTypes.map((beerType) => {
                                const selected = filters.beerTypeIds.includes(beerType.beer_type_id);
                                return (
                                    <TouchableOpacity
                                        key={beerType.beer_type_id}
                                        style={[styles.pill, selected && styles.pillSelected]}
                                        onPress={() => update({ ...filters, beerTypeIds: toggle(filters.beerTypeIds, beerType.beer_type_id) })}>
                                        <Text style={[styles.pillText, selected && styles.pillTextSelected]}>{beerType.beer_type_name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.priceHeader}>
                            <Text style={styles.sectionTitle}>Price per beer</Text>
                            <Text style={styles.priceValue}>{sliderValue >= priceCeiling ? 'Any price' : `Up to ${sliderValue} kr`}</Text>
                        </View>
                        <Slider
                            minimumValue={0}
                            maximumValue={priceCeiling}
                            step={5}
                            value={sliderValue}
                            minimumTrackTintColor={BLUE}
                            maximumTrackTintColor='#ddd'
                            thumbTintColor={BLUE}
                            onValueChange={setPriceDraft}
                            onSlidingComplete={(value) => update({ ...filters, maxPrice: value >= priceCeiling ? null : value })}
                        />

                        <Text style={styles.sectionTitle}>What matters to you?</Text>
                        <View style={styles.grid}>
                            {characteristics.map((characteristic) => {
                                const selected = filters.characteristicIds.includes(characteristic.characteristic_id);
                                return (
                                    <TouchableOpacity
                                        key={characteristic.characteristic_id}
                                        style={[styles.gridItem, selected && styles.gridItemSelected]}
                                        onPress={() =>
                                            update({ ...filters, characteristicIds: toggle(filters.characteristicIds, characteristic.characteristic_id) })
                                        }>
                                        <Text style={[styles.gridText, selected && styles.gridTextSelected]}>{characteristic.characteristic_name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.divider} />
                        <Text style={styles.sectionTitle}>Recent app reviews</Text>
                        {recentReviews.length === 0 && <Text style={styles.resultMeta}>No reviews yet</Text>}
                        {recentReviews.map((review) => (
                            <View key={review.bar_review_id} style={styles.reviewRow}>
                                <Text style={styles.resultName}>
                                    {review.bar.bar_name} <Text style={styles.reviewStars}>{'★'.repeat(review.bar_rating)}</Text>
                                </Text>
                                {review.bar_comment ? <Text style={styles.resultMeta}>{review.bar_comment}</Text> : null}
                            </View>
                        ))}

                        {hasActiveFilters(filters) && (
                            <TouchableOpacity onPress={() => update(emptyFilters)}>
                                <Text style={styles.clear}>Clear search and filters</Text>
                            </TouchableOpacity>
                        )}
                    </ScrollView>
                    <TouchableOpacity style={styles.showButton} onPress={() => setPanelOpen(false)}>
                        <Text style={styles.showButtonText}>
                            {hasActiveFilters(filters)
                                ? results.length === 0
                                    ? 'No bars match'
                                    : `Show ${results.length} ${results.length === 1 ? 'bar' : 'bars'}`
                                : 'Close'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        );
    }

    return(
       
    <View style={styles.searchContainer}>
        {searchPill}

    {hasActiveFilters(filters) && (
      <View style={styles.results}>
        <Text style={styles.resultsTitle}>
          {results.length === 0 ? 'No bars match your search' : `${results.length} ${results.length === 1 ? 'bar' : 'bars'} found`}
        </Text>
        <ScrollView keyboardShouldPersistTaps='handled' nestedScrollEnabled>
          {results.map((bar) => {
            const beers = beerNames.get(bar.bar_id);
            return (
            <TouchableOpacity key={bar.bar_id} style={styles.resultRow} onPress={() => onSelectBar(bar)}>
              <View style={styles.resultInfo}>
                <Text style={styles.resultName}>{bar.bar_name}</Text>
                <Text style={styles.resultMeta} numberOfLines={1}>
                  {[bar.bar_address, ...bar.atmospheres.map((a) => a.atmosphere_name)].join(' · ')}
                </Text>
                {beers && beers.length > 0 && (
                  <Text style={styles.resultBeers} numberOfLines={2}>
                    🍺 {beers.join(' · ')}
                  </Text>
                )}
              </View>
              <TouchableOpacity onPress={() => onReviewBar(bar)} hitSlop={8}>
                <Text style={styles.resultReview}>Review</Text>
              </TouchableOpacity>
            </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    )}

        </View>
       
    );
}
const styles = StyleSheet.create({
    searchContainer:{
   
    position:'absolute',
    zIndex:100,
    width:'100%',
    flexDirection:'column',
    justifyContent:'center',
    alignItems:'center'
    
    },
   // Covers the whole screen while the filter sheet is open.
   overlay:{
    position:'absolute',
    zIndex:100,
    top:0,
    bottom:0,
    left:0,
    right:0,
    alignItems:'center',
    backgroundColor:'rgba(0, 0, 0, 0.25)',
   },
   inputContainer:{
     backgroundColor:'rgba(89, 108, 255, 0.23)',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:50,
    width:'80%',
    paddingHorizontal:20,
},
 input:{  
    fontSize:24,
    paddingLeft:20,
    fontWeight:'700',
    paddingHorizontal:15,
    width:'80%',
      
 },
 Icon:{
  marginVertical:'auto',
 

 },
 badge:{
  position:'absolute',
  top:8,
  right:-6,
  minWidth:18,
  height:18,
  borderRadius:9,
  backgroundColor:'#FFB400',
  alignItems:'center',
  justifyContent:'center',
 },
 badgeText:{
  fontSize:11,
  fontWeight:'bold',
  color:'black',
 },
 sheet:{
  flex:1,
  width:'100%',
  marginTop:12,
  backgroundColor:'white',
  borderTopLeftRadius:28,
  borderTopRightRadius:28,
 },
 sheetContent:{
  padding:24,
  paddingBottom:12,
 },
 sheetHeader:{
  flexDirection:'row',
  justifyContent:'space-between',
  alignItems:'flex-start',
 },
 eyebrow:{
  color:BLUE,
  fontSize:11,
  fontWeight:'600',
  letterSpacing:1,
 },
 sheetTitle:{
  color:'black',
  fontSize:26,
  fontWeight:'bold',
  marginTop:4,
 },
 closeButton:{
  width:36,
  height:36,
  borderRadius:18,
  backgroundColor:'#E8ECFF',
  alignItems:'center',
  justifyContent:'center',
 },
 closeText:{
  color:BLUE,
  fontSize:16,
  fontWeight:'bold',
 },
 sectionTitle:{
  color:'black',
  fontSize:13,
  fontWeight:'bold',
  marginTop:22,
  marginBottom:10,
 },
 sheetInput:{
  borderWidth:1,
  borderColor:'#ddd',
  borderRadius:10,
  paddingHorizontal:14,
  paddingVertical:12,
  fontSize:14,
  color:'black',
 },
 pills:{
  flexDirection:'row',
  flexWrap:'wrap',
  gap:8,
 },
 pill:{
  borderWidth:1,
  borderColor:'#ddd',
  borderRadius:20,
  paddingVertical:8,
  paddingHorizontal:16,
 },
 pillSelected:{
  backgroundColor:BLUE,
  borderColor:BLUE,
 },
 pillText:{
  color:'#333',
  fontSize:13,
  fontWeight:'600',
 },
 pillTextSelected:{
  color:'white',
 },
 priceHeader:{
  flexDirection:'row',
  justifyContent:'space-between',
  alignItems:'flex-end',
 },
 priceValue:{
  color:BLUE,
  fontSize:12,
  fontWeight:'600',
  marginBottom:10,
 },
 grid:{
  flexDirection:'row',
  flexWrap:'wrap',
  justifyContent:'space-between',
  rowGap:10,
 },
 gridItem:{
  width:'48%',
  borderWidth:1,
  borderColor:'#ddd',
  borderRadius:10,
  paddingVertical:14,
  paddingHorizontal:12,
 },
 gridItemSelected:{
  borderColor:BLUE,
  backgroundColor:'#E8ECFF',
 },
 gridText:{
  color:'#555',
  fontSize:13,
 },
 gridTextSelected:{
  color:BLUE,
  fontWeight:'600',
 },
 divider:{
  height:1,
  backgroundColor:'#eee',
  marginTop:24,
 },
 reviewRow:{
  paddingVertical:8,
 },
 reviewStars:{
  color:'#FFB400',
 },
 clear:{
  color:BLUE,
  fontWeight:'bold',
  textAlign:'center',
  paddingVertical:16,
 },
 showButton:{
  backgroundColor:BLUE,
  marginHorizontal:24,
  marginBottom:30,
  marginTop:8,
  paddingVertical:16,
  borderRadius:20,
 },
 showButtonText:{
  textAlign:'center',
  color:'white',
  fontSize:14,
  fontWeight:'700',
 },
 results:{
  width:'80%',
  maxHeight:240,
  marginTop:10,
  padding:12,
  borderRadius:20,
  backgroundColor:'white',
  borderWidth:1,
  borderColor:'#596CFF',
 },
 resultsTitle:{
  fontWeight:'bold',
  color:'#596CFF',
  marginBottom:4,
 },
 resultRow:{
  flexDirection:'row',
  alignItems:'center',
  gap:10,
  paddingVertical:10,
  borderTopWidth:1,
  borderTopColor:'#eee',
 },
 resultInfo:{
  flex:1,
 },
 resultName:{
  fontWeight:'700',
  color:'black',
 },
 resultMeta:{
  color:'grey',
  fontSize:12,
 },
 resultBeers:{
  color:BLUE,
  fontSize:12,
  marginTop:2,
 },
 resultReview:{
  color:'#596CFF',
  fontWeight:'bold',
 },

});
