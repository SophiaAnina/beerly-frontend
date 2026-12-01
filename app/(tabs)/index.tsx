
import { StyleSheet } from 'react-native';
import Search from './components/search';
import { Text, View } from '@/components/Themed';
import Map from './components/map';
import CurrentLocation from './components/currentLocation';



export default function Index() {
 
  return (
    <View style={styles.container}>
      <Search/>
      <Map/>
      <CurrentLocation/>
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
