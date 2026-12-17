import { Animated, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useState } from 'react';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import useKeyboardAvoid from './components/keyboardAvoid';
import { API_URL } from '@/constants/api';
import { useAuth } from '@/context/auth';

export default function Login() {
  const router = useRouter();
  const { signIn } = useAuth();
  const {translateY, handleFocus} = useKeyboardAvoid();
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState(""); 
  const[passwordVisible, setPasswordVisible]=useState(false)
  const[loading, setLoading]=useState(false)
  
  const resendVerification = async () => {
    try {
      const response = await fetch(`${API_URL}/users/resend-verification`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email }),
      });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      Alert.alert('Email sent', 'Check your inbox for a new verification link.');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    }
  };

  const handleLogin = async () => {
    setLoading(true);
    try{
      const response = await fetch(`${API_URL}/users/login`,{
      method:'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({email: email, password: password})
      });
     if (response.status === 403) {
      Alert.alert('Email not verified', 'Please verify your email before logging in.', [
        { text: 'Resend email', onPress: resendVerification },
        { text: 'OK', style: 'cancel' },
      ]);
      return;
     }
     if (!response.ok){
      const data = await response.json().catch(() => null);
      const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
      throw new Error(message ?? `Login failed(${response.status})`);
     }

     const { access_token } = await response.json();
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
      <Animated.View style={[styles.authSection, {transform:[{translateY}]}]}>
          <TouchableOpacity onPress={() => router.navigate('/')} style={styles.backButton}>
            <SymbolView
                style={styles.icon}
                name={{
                  ios: 'arrow.3.trianglepath',
                  android: 'arrow_back',
                  web: 'arrow_back',
                }}
                tintColor='black'
                size={24}
              />
            <Text style={styles.backButtonText}>Tilbage</Text>
          </TouchableOpacity>
      
      <TextInput
      style={styles.input}
      placeholder='Enter email'
      placeholderTextColor={'#596CFF80'}
      keyboardType="email-address"
      value={email}
      onFocus={handleFocus}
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


      <TouchableOpacity onPress={() => router.push('/forgotPassword')}>
        <Text style={styles.link}>Forgot password</Text>
      </TouchableOpacity>
        <TouchableOpacity onPress={handleLogin} style={styles.Button}>
              <Text style={styles.buttonText}>Login</Text>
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
    borderWidth:1,
    borderColor:'#596CFF',
    borderRadius:40,
    marginTop:15,
    backgroundColor:'rgba(89, 108, 255, 0.23)',
    fontSize:24,
     paddingLeft:20,
    fontWeight:'700'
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
  textAlign:'center',
  marginBottom:20,
 
 },
  Button:{
    backgroundColor:'#596CFF',
    paddingVertical:20,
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
  eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
