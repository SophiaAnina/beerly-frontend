import { Button, StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import { navigate } from 'expo-router/build/react-navigation/routers/CommonActions.js';
import { useRouter } from 'expo-router';
import {NavigationContainer} from '@react-navigation/native'

export default function Index() {
   const router = useRouter();
  return (
    <View style={styles.container}>
      <View style={styles.authSection}>
        <TouchableOpacity onPress={() => router.navigate('/signup')} style={styles.Button}>
          <Text style={styles.buttonText}>Sign up</Text>
        </TouchableOpacity>
      
      <TouchableOpacity onPress={() => router.navigate('/login')} style={styles.Button}>
        <Text style={styles.buttonText}>Login</Text>
      </TouchableOpacity>
       
      
      </View>
      
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor:'#ddd',
    paddingVertical:'10%',
  },
  authSection:{
   width:'100%',
   alignContent:'center',
   paddingHorizontal:'20%',
  paddingTop:30,
  backgroundColor:'white'

  },
  Button:{
    backgroundColor: '#596CFF',
    paddingVertical:20,
    borderRadius:40,
    marginBottom:30,
  },
  buttonText:{
    textAlign:'center',
    color:'white',
    fontSize:24,
    fontWeight:'700'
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
