import { Animated, StyleSheet, TextInput, TouchableOpacity,Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';


import { useState } from 'react';
import { SymbolView } from 'expo-symbols';



export default function DeleteAccount() {
  
    return (  
     <View style={styles.container}>
        <Text style={styles.title}>Delete account</Text>
        <Text style={styles.subtitle}>This permanetly removes your profile and your reviews.</Text>
        <TouchableOpacity style={styles.deleteButton}>
            <Text style={styles.deleteButtonText}>Delete my account</Text>
        </TouchableOpacity>
     </View> 
  );
}

const styles = StyleSheet.create({
container:{
    paddingVertical:20,
    backgroundColor:'#ddd'
},
title:{
fontSize:18,
marginBottom:10,
fontWeight:'bold',
color:'red'
},
subtitle:{
    color:'black',
}, 
deleteButton:{
    backgroundColor:'red',
    paddingVertical:20,
    borderRadius:20,
    marginTop:20,
},
deleteButtonText:{
    textAlign:'center',
    fontWeight:'bold'
},
});
