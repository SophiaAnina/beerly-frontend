import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { TextInput, View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { api, Atmosphere, Characteristic } from "@/lib/api";
import { BarFilters, emptyFilters, hasActiveFilters } from "@/lib/barSearch";

type SearchProps = {
    onChange: (filters: BarFilters) => void;
};

export default function Search({ onChange }: SearchProps){
    const [filters, setFilters] = useState<BarFilters>(emptyFilters);
    const [panelOpen, setPanelOpen] = useState(false);
    const [atmospheres, setAtmospheres] = useState<Atmosphere[]>([]);
    const [characteristics, setCharacteristics] = useState<Characteristic[]>([]);

    // The filter options come from the backend.
    useEffect(() => {
        api.getAtmospheres().then(setAtmospheres).catch(() => {});
        api.getCharacteristics().then(setCharacteristics).catch(() => {});
    }, []);

    const update = (next: BarFilters) => {
        setFilters(next);
        onChange(next);
    };

    const toggle = (ids: string[], id: string) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    const activeCount = filters.atmosphereIds.length + filters.characteristicIds.length;

    return(
       
    <View style={styles.searchContainer}>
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
            placeholder='Search bars'
            placeholderTextColor={'#596CFF80'}
            value={filters.query}
            onChangeText={(query) => update({ ...filters, query })}
            autoCorrect={false}
            returnKeyType='search'
            />
      <TouchableOpacity onPress={() => setPanelOpen((open) => !open)} accessibilityLabel='Filters'>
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

    {panelOpen && (
      <ScrollView style={styles.panel} keyboardShouldPersistTaps='handled'>
        <Text style={styles.panelTitle}>Atmosphere</Text>
        <View style={styles.chips}>
          {atmospheres.map((atmosphere) => {
            const selected = filters.atmosphereIds.includes(atmosphere.atmosphere_id);
            return (
              <TouchableOpacity
                key={atmosphere.atmosphere_id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() => update({ ...filters, atmosphereIds: toggle(filters.atmosphereIds, atmosphere.atmosphere_id) })}>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{atmosphere.atmosphere_name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        <Text style={styles.panelTitle}>Characteristics</Text>
        <View style={styles.chips}>
          {characteristics.map((characteristic) => {
            const selected = filters.characteristicIds.includes(characteristic.characteristic_id);
            return (
              <TouchableOpacity
                key={characteristic.characteristic_id}
                style={[styles.chip, selected && styles.chipSelected]}
                onPress={() =>
                  update({ ...filters, characteristicIds: toggle(filters.characteristicIds, characteristic.characteristic_id) })
                }>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{characteristic.characteristic_name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
        {hasActiveFilters(filters) && (
          <TouchableOpacity onPress={() => update(emptyFilters)}>
            <Text style={styles.clear}>Clear search and filters</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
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
 panel:{
  width:'80%',
  maxHeight:320,
  marginTop:10,
  padding:16,
  borderRadius:20,
  backgroundColor:'white',
  borderWidth:1,
  borderColor:'#596CFF',
 },
 panelTitle:{
  fontWeight:'bold',
  color:'black',
  marginTop:6,
  marginBottom:8,
 },
 chips:{
  flexDirection:'row',
  flexWrap:'wrap',
  gap:8,
  marginBottom:8,
 },
 chip:{
  borderWidth:1,
  borderColor:'#596CFF',
  borderRadius:20,
  paddingVertical:6,
  paddingHorizontal:14,
 },
 chipSelected:{
  backgroundColor:'#596CFF',
 },
 chipText:{
  color:'#596CFF',
  fontWeight:'600',
  fontSize:13,
 },
 chipTextSelected:{
  color:'white',
 },
 clear:{
  color:'#596CFF',
  fontWeight:'bold',
  textAlign:'center',
  paddingVertical:10,
 },

});
