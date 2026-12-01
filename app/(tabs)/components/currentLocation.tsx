import { SymbolView } from "expo-symbols";
import { StyleSheet, TouchableOpacity } from "react-native";
import { useCallback, useEffect, useRef, useState } from 'react';

import MapView, { Marker, Polyline, Region } from 'react-native-maps';
import * as Location from "expo-location"

export default function CurrentLocation() {
 const [region, setReigon] = useState<any>(null);
 const [routeCoords, setRouteCoords] = useState<any>([]); 
 
 const getCurrentLocation = async () => {
   const { status } = await Location.requestForegroundPermissionsAsync();
   if (status !== "granted") return;

   const loc = await Location.getCurrentPositionAsync({});
   const { latitude, longitude } = loc.coords;

   setReigon({
     latitude,
     longitude,
     latitudeDelte: 0.01,
     longitudeDelte: 0.01,
   });
 };
 
  return (
    
    <TouchableOpacity onPress={getCurrentLocation} style={styles.iconContainer}>
     <SymbolView
    style={styles.Icon}
    name={{
    ios:  'location',
    android:'explore',
    web:'explore',
    }}
    tintColor='black'
    size={30}       
    />
    
    </TouchableOpacity>
  );
}
const styles = StyleSheet.create({
iconContainer:{
    position:'absolute',
    bottom:20,
    right:20,
    padding:10,
    backgroundColor:'white',
    zIndex:100,
    borderRadius:10,
},
 Icon:{
  marginVertical:'auto',
 },

});