import { SymbolView } from "expo-symbols";
import { TextInput, View, StyleSheet, TouchableOpacity } from "react-native";
export default function Search(){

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
            placeholderTextColor={'#596CFF80'}            
            />
      <TouchableOpacity>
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

});