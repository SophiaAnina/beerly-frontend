import { StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import Password from './components/password';
import { useState } from 'react';
import { useRouter } from 'expo-router';
import { API_URL } from '@/constants/api';
import { useAuth } from '@/context/auth';

export default function UpdatePassword() {
  const { token, signOut } = useAuth();
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (newPassword.length < 8) {
      Alert.alert('Error', 'New password must be at least 8 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/users/me/password`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      if (response.status === 401) {
        await signOut();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
        throw new Error(message ?? `Could not update password (${response.status})`);
      }

      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      Alert.alert('Success', 'Password updated successfully');
      router.back();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>ACCOUNT SETTINGS</Text>
      <Text style={styles.title}>Update password</Text>
      <View style={styles.authSection}>
        <Text style={styles.inputTitle}>Current password</Text>
        <Password value={currentPassword} onChangeText={setCurrentPassword} placeholder='Enter current password' />
        <Text style={styles.inputTitle}>New password</Text>
        <Password value={newPassword} onChangeText={setNewPassword} placeholder='At least 8 characters' />
        <Text style={styles.inputTitle}>Confirm new password</Text>
        <Password value={confirmPassword} onChangeText={setConfirmPassword} placeholder='Repeat new password' />
        <TouchableOpacity onPress={handleUpdatePassword} disabled={loading} style={[styles.Button, loading && { opacity: 0.6 }]}>
          <Text style={styles.buttonText}>Update password</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title:{
    fontSize:40,
    fontWeight:'bold',
    color:'black',
    marginBottom:20,
  },
  subtitle:{
    fontSize:14,
    color:'#596CFF',
  },
  inputTitle:{
    fontWeight:'bold',
    color:'black',
    marginTop:15,
  },
  container: {
    flex: 1,
    paddingHorizontal:20,
    paddingTop:60,
    backgroundColor:'#ddd',
  },
  authSection:{
   width:'100%',
   paddingHorizontal:'10%',
    paddingTop:15,
    backgroundColor:'white',
    borderRadius:20,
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
