import { SymbolView } from "expo-symbols";
import { TextInput, View, StyleSheet, TouchableOpacity, Text } from "react-native";

type Props = {
    query: string;
    onQueryChange: (query: string) => void;
    onOpenFilters: () => void;
    activeFilters: number;
};

export default function Search({ query, onQueryChange, onOpenFilters, activeFilters }: Props){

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
            placeholder='Find a bar or beer'
            placeholderTextColor={'#596CFF80'}            
            value={query}
            onChangeText={onQueryChange}
            returnKeyType='search'
            autoCorrect={false}
            />
      <TouchableOpacity onPress={onOpenFilters} accessibilityLabel="Open filters">
        <SymbolView
            style={styles.Icon}
            name={{
            ios:  'slider.horizontal.3',
            android:'instant_mix',
            web:'instant_mix',
            }}
            tintColor='white'
            size={30}       
            />
        {activeFilters > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{activeFilters}</Text>
          </View>
        )}
    </TouchableOpacity>
    </View>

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
  top:-4,
  right:-6,
  minWidth:18,
  height:18,
  borderRadius:9,
  backgroundColor:'#596CFF',
  alignItems:'center',
  justifyContent:'center',
 },
 badgeText:{
  color:'white',
  fontSize:12,
  fontWeight:'700',
 },
});