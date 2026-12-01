import { StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from '@react-native-vector-icons/ionicons';
import AntDesign from '@react-native-vector-icons/ant-design';
import EditScreenInfo from '@/components/EditScreenInfo';
import { Text, View } from '@/components/Themed';

export default function TabTwoScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>SHARE YOUR EXPERIENCE</Text>
      <Text style={styles.title}>What would you like to review?</Text>
      <Text style={styles.description}>Help other beer lovers find the right place and the right pour.</Text>
      <TouchableOpacity style={styles.button}>
        <View style={styles.index}>
          <AntDesign name='shop' color='white' size={30}/>
        </View>
        <View>
          <Text style={styles.buttonTitle}>Review a bar</Text>
          <Text style={styles.buttonText}>Rate the vibe, space and experience</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.button}>
        <View style={styles.index}>
          <Ionicons name='beer-outline' color='white' size={30}/>
        </View>
        <View>
          <Text style={styles.buttonTitle}>Review a bar</Text>
          <Text style={styles.buttonText}>Rate the vibe, space and experience</Text>
        </View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
  padding:20,
  paddingTop:80, 
  },

  subtitle:{
    color:'#596CFF'
  },
  description:{
    color:'grey',
    marginBottom:40,
  },
  title: {
    fontSize: 30,
    marginVertical:20,
  },
 button:{
  borderColor:'grey',
  borderWidth:1,
  borderRadius:20,
  padding:20,
  flexDirection:'row',
  gap:20,
  marginBottom:20,

 },
 buttonTitle:{
  fontSize:18,
  marginBottom:10,
 },
 buttonText:{
  color:'grey',
  fontSize:12,
 },
 index:{
  alignItems: 'center',
    backgroundColor: '#596CFF',
    aspectRatio: 1,
    justifyContent: 'center',
    borderRadius:10,
 },
 indexText:{
  fontSize:24,
 },

});
