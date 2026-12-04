import { Animated, StyleSheet, TextInput, TouchableOpacity,Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';
import Password from './components/password';
import useKeyboardAvoid from './components/keyboardAvoid';
import { useState } from 'react';
import { SymbolView } from 'expo-symbols';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { API_URL } from '@/constants/api';
import { useRouter } from 'expo-router';
import { useAuth } from '@/context/auth';
export default function Signup() {
  const[name,setName]=useState("")
  const[lastName,setLastName]=useState("")
  const[email, setEmail]=useState("")
  const[password, setPassword]=useState("")
  const[repeatPassword, setRepeatPassword]=useState("")
  const[dateOfBirth, setDateOfBirth]=useState("")
  const[loading, setLoading]=useState(false);
  const[passwordVisible, setPasswordVisible]=useState(false)
  const[repeatPasswordVisible, setRepeatPasswordVisible]=useState(false)
   const router = useRouter();
  const { signIn } = useAuth();
  
  const { translateY, handleFocus } = useKeyboardAvoid();

  const openDatePicker = () => {
    DateTimePickerAndroid.open({
      value: dateOfBirth ? new Date(`${dateOfBirth}T00:00:00`) : new Date(2000, 0, 1),
      mode: 'date',
      maximumDate: new Date(),
      onChange: (event, selectedDate) => {
        if (event.type !== 'set' || !selectedDate) return;
        const year = selectedDate.getFullYear();
        const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
        const day = String(selectedDate.getDate()).padStart(2, '0');
        setDateOfBirth(`${year}-${month}-${day}`);
      },
    });
  };
 
  const handleSignup = async () => {
    if (!name || !lastName || !email || !password || !dateOfBirth) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password !== repeatPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name, last_name: lastName, date_of_birth: dateOfBirth, email: email,password: password,  }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
        throw new Error(message ?? `Signup failed (${response.status})`);
      }

      const loginResponse = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password }),
      });

      if (!loginResponse.ok) {
        Alert.alert('Account created', 'Please log in with your new account.');
        router.replace('/login');
        return;
      }

      const { access_token } = await loginResponse.json();
      await signIn(access_token);
      router.replace('/(tabs)');

    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  };
  return (
    <View style={styles.container}>
      <Animated.View style={[styles.authSection, { transform: [{ translateY }] }]}>
      <TextInput
      style={styles.input}
      placeholder='Enter your name'
      placeholderTextColor={'#596CFF80'}
      onFocus={handleFocus}
       value={name} 
        onChangeText={setName} 
        textContentType="name"
      />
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
        <TouchableOpacity style={styles.input} onPress={openDatePicker}>
        <Text style={[styles.dateText, !dateOfBirth && styles.datePlaceholder]}>
          {dateOfBirth || 'Select your date of birth'}
        </Text>
      </TouchableOpacity>

      <TextInput
      style={styles.input}
      keyboardType='email-address'
      placeholder='Enter your email'
      placeholderTextColor={'#596CFF80'}
      onFocus={handleFocus}
       returnKeyType='next'
        value={email} 
        onChangeText={setEmail} 
        textContentType="emailAddress" 
        autoCapitalize="none"
        autoCorrect={false}      
      />
      

    
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholderTextColor={'#596CFF80'}
          placeholder='Enter your password'
          secureTextEntry={!passwordVisible}
          onFocus={handleFocus}
          value={password}
          onChangeText={setPassword}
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

      <View style={styles.inputContainer}>
      <TextInput
        style={styles.passwordInput}
        placeholderTextColor={'#596CFF80'}
        placeholder='Repeat your password'
        secureTextEntry={!repeatPasswordVisible}
        onFocus={handleFocus}
          value={repeatPassword}
          onChangeText={setRepeatPassword}/>
        <TouchableOpacity onPress={() => setRepeatPasswordVisible(!repeatPasswordVisible)}>
        <SymbolView
          style={styles.eyeIcon}
          name={{
          ios: repeatPasswordVisible ? 'eye' : 'eye.slash',
          android: repeatPasswordVisible ? 'visibility' : 'visibility_off',
          web: repeatPasswordVisible ? 'visibility' : 'visibility_off',
          }}
          tintColor='black'
          size={30}           
      />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleSignup} style={styles.Button}>
          <Text style={styles.buttonText}>Sign up</Text>
      </TouchableOpacity>
      </Animated.View>     
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingVertical:'10%',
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
    borderRadius:40,
    marginTop:15,
    backgroundColor:'rgba(89, 108, 255, 0.23)',
    fontSize:24,
    paddingLeft:20,
    fontWeight:'700',
    paddingHorizontal:15,
 },
 dateText:{
    fontSize:24,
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
     backgroundColor:'rgba(89, 108, 255, 0.23)',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:20,
    justifyContent:'center',
    alignContent:'center',
    
},

 eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
