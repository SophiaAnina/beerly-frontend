import { Animated, StyleSheet, TextInput, TouchableOpacity,Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';


import { useState } from 'react';
import { SymbolView } from 'expo-symbols';

type PasswordProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
};

export default function Password({ value, onChangeText, placeholder }: PasswordProps) {
  
  const[passwordVisible, setPasswordVisible]=useState(false)

  return (  
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder={placeholder}
          placeholderTextColor={'#596CFF80'}         
          secureTextEntry={!passwordVisible}      
          value={value}
          onChangeText={onChangeText}
          autoCapitalize='none'
          autoCorrect={false}
          />
          <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
          <SymbolView
            style={styles.eyeIcon}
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
 input:{
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:15,
    backgroundColor:'rgba(89, 108, 255, 0.23)',
    fontSize:24,
    paddingLeft:20,
    fontWeight:'700',
    paddingHorizontal:15,
 },
 
 passwordInput:{
  fontSize:14,
    paddingLeft:30,
    fontWeight:'700',
    paddingHorizontal:15,
    width:'90%',
 },
  
  inputContainer:{
     backgroundColor:'#f9f9f9',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#ddd',
    borderRadius:10,
    marginTop:20,
    justifyContent:'center',
    alignContent:'center',  
},

 eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
