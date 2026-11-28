import { Button, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Icon } from 'expo-router';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';

export default function Password({ onFocus, placeholder, value, onChangeText = () => {} }: { onFocus?: () => void; placeholder?: string; value:string; onChangeText?: (text: string) => void }) {
  const[passwordVisible, setPasswordVisible]=useState(false)
  return (
    <View style={styles.inputContainer}>
    <TextInput
      style={styles.input}
      placeholder={placeholder}
      value={value}
      placeholderTextColor={'#596CFF80'}
      secureTextEntry={!passwordVisible}
      onFocus={onFocus}
      />
      <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
      <SymbolView
        style={styles.icon}
        name={{
        ios: passwordVisible ? 'eye' : 'eye.slash',
        android: passwordVisible ? 'visibility' : 'visibility_off',
        web: passwordVisible ? 'visibility' : 'visibility_off',
        }}
        tintColor='black'
        size={30}
        
    />
    </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
inputContainer:{
     backgroundColor:'rgba(89, 108, 255, 0.23)',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:20,
    justifyContent:'center',
    alignContent:'center',
    
},
 input:{  
    fontSize:24,
    paddingLeft:20,
    fontWeight:'700',
    paddingHorizontal:15,
    width:'90%',
     
 },
 icon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
