import { Animated, StyleSheet, TextInput, TouchableOpacity,Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';
import Password from '../components/password'
import useKeyboardAvoid from '../components/keyboardAvoid';
import { useState, useEffect } from 'react';
import DatePicker from '../components/datepicker';
import { API_URL } from '@/constants/api';
import { useAuth } from '@/context/auth';

export default function Index(){
    const { token, signOut } = useAuth();
    const[name,setName]=useState("")
    const[lastName,setLastName]=useState("")
    const[email,setEmail]=useState("")
    const[dateOfBirth,setDateOfBirth]=useState("")
    const[loading, setLoading]=useState(false);
    const { translateY, handleFocus } = useKeyboardAvoid(); 
   
  useEffect(() => {
    const handleUpdate = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Expired or invalid token: end the session
        if (response.status === 401) {
          await signOut();
          return;
        }

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
          throw new Error(message ?? `Could not load profile (${response.status})`);
        }

        const user = await response.json();
        setName(user.name);
        setLastName(user.last_name);
        setEmail(user.email);
        setDateOfBirth(user.date_of_birth);
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
      } finally {
        setLoading(false);
      }
    };
    handleUpdate();
  }, [token]);

    return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>ACCOUNY SETTINGS</Text>
      <Text style={styles.title}>My info</Text>
      <Text style={styles.description}>Update your personal information OR change your password</Text>
      <Animated.View style={[styles.authSection, { transform: [{ translateY }] }]}>
      
      <Text style={styles.inputTitle}>First name</Text>
      <TextInput
      style={styles.input}
      placeholder='Enter your name'
      placeholderTextColor={'#596CFF80'}
      onFocus={handleFocus}
       value={name} 
        onChangeText={setName} 
        textContentType="name"
      />
      <Text style={styles.inputTitle}>Last name</Text>
      <TextInput
      style={styles.input}     
      placeholder='Enter your lastname'
      placeholderTextColor={'#596CFF80'}
      onFocus={handleFocus}
       returnKeyType='next'
        value={lastName} 
        onChangeText={setLastName} 
        textContentType="familyName"
      />
      <Text style={styles.inputTitle}>Email</Text>
      <TextInput
      style={styles.input}
      onFocus={handleFocus}
      value={email}
      onChangeText={setEmail}
      textContentType='emailAddress'
      />
      <Text style={styles.inputTitle}>Date of birth</Text>
      <View style={styles.inputContainer}>
        <TextInput
        onFocus={handleFocus}
        value={dateOfBirth}
        onChangeText={setDateOfBirth}
        textContentType='birthdate'
        />
        <DatePicker/>
      </View>
      <TouchableOpacity style={styles.Button}>
          <Text style={styles.buttonText}>Save changes</Text>
      </TouchableOpacity>
      </Animated.View>     
    </View>
  );
}

const styles = StyleSheet.create({
  title:{
    fontSize:40,
    fontWeight:'bold',
    color:'black'
  },
  subtitle:{
    fontSize:14,
    color:'#596CFF',
  },
  description:{
    fontSize:14,
    color:'grey',
    marginBottom:20,
  },
  container: {
    paddingHorizontal:20,
    paddingTop:60,
    flex: 1,
    backgroundColor:'#ddd',
  },
  authSection:{
   width:'100%',
   alignContent:'center',
   justifyContent:'center',
   paddingHorizontal:'10%',
    paddingTop:30,
    backgroundColor:'white'
  },
  
  backButton:{
    display:'flex',
    flexDirection:'row',
    
    alignSelf:'flex-start',
    width:'100%',
  },
  backButtonText:{
    fontSize:20,
    fontWeight:'700'
  },
  icon:{
    alignSelf:'center',
  },
 input:{
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:20,
    marginTop:10,
    marginBottom:15,
    backgroundColor:'#f9f9f9',
    fontSize:14,
    paddingLeft:20,   
    paddingHorizontal:15,
 },
 inputTitle:{
  fontWeight:'bold',
  color:'black'
 },
 dateText:{
    fontSize:18,
    fontWeight:'700',
    paddingVertical:12,
    backgroundColor:'transparent',
 },
 datePlaceholder:{
    color:'#596CFF80',
 },
 passwordInput:{
  fontSize:24,
    paddingLeft:30,
    fontWeight:'700',
    paddingHorizontal:15,
    width:'90%',

 },
 link:{
  color:'#596CFF',
  fontSize:20,
  fontWeight:'bold',
  textAlign:'center'
 },
  Button:{
    backgroundColor:'#596CFF',
    paddingVertical:16,
    borderRadius:40,
    marginVertical:10,
    marginBottom:30,
    
  },
  buttonText:{
    textAlign:'center',
    color:'white',
    fontSize:24,
    fontWeight:'700'
  },
  inputContainer:{
     backgroundColor:'white',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:20,
    justifyContent:'space-between',
    alignContent:'center',
    paddingHorizontal:20,
},

 eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
