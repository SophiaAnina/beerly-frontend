import { Alert, Animated, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { useState } from 'react';
import { Text, View } from '@/components/Themed';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { API_URL } from '@/constants/api';
import useKeyboardAvoid from './components/keyboardAvoid';
import { SymbolView } from 'expo-symbols';
export default function ResetPassword() {
  const router = useRouter();
  const { token: tokenParam } = useLocalSearchParams<{ token?: string }>();
  const { translateY, handleFocus } = useKeyboardAvoid();
  const [pastedToken, setPastedToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const[passwordVisible, setPasswordVisible]=useState(false)
  const[repeatPasswordVisible, setRepeatPasswordVisible]=useState(false)
  const token = tokenParam || pastedToken.trim();

  const handleReset = async () => {
    if (!token) {
      Alert.alert('Error', 'Open the link from your email or paste the reset token.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Error', 'Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/forgot-password/reset`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: password }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
        throw new Error(message ?? `Request failed (${response.status})`);
      }
      Alert.alert('Password reset', 'You can now log in with your new password.', [
        { text: 'OK', onPress: () => router.replace('/login') },
      ]);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.content, { transform: [{ translateY }] }]}>
        <Text style={styles.title}>Reset password</Text>

        {!tokenParam && (
          <>
            <Text style={styles.subtitle}>Reset token</Text>
            <TextInput
              style={styles.input}
              placeholder="Paste the token from your email"
              placeholderTextColor={'#596CFF80'}
              value={pastedToken}
              onFocus={handleFocus}
              onChangeText={setPastedToken}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </>
        )}

        <Text style={styles.subtitle}>New password</Text>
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
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}/>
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

       

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={handleReset}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Reset password</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: '10%',
    backgroundColor: '#ddd',
  },
  content: {
    backgroundColor: 'transparent',
  },
  title: {
    fontSize: 24,
    marginBottom: 24,
    textAlign: 'center',
  },
  subtitle: {
    fontWeight: 'bold',
    marginTop: 12,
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
 passwordInput:{
  fontSize:24,
    paddingLeft:30,
    fontWeight:'700',
    paddingHorizontal:15,
    width:'90%',
 },
 eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
  button: {
    backgroundColor: '#596CFF',
    paddingVertical: 16,
    borderRadius: 40,
    marginVertical: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    textAlign: 'center',
    color: 'white',
    fontWeight: '700',
  },

});
