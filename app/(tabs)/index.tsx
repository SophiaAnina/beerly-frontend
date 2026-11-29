import { StyleSheet } from 'react-native';
import MapView from 'react-native-maps';
import Search from './components/search';
import { Text, View } from '@/components/Themed';

export default function Index() {
  return (
    <View style={styles.container}>
      <Search/>
      <MapView style={styles.map} initialRegion={{
        latitude: 55.6761,
        longitude: 12.5683,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,      
      }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    
  },
   search:{
    
   },
    map: {
    width: '100%',
    height: '100%',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  separator: {
    marginVertical: 30,
    height: 1,
    width: '80%',
  },
});
