import { Animated, StyleSheet, TextInput, TouchableOpacity,Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import { Platform } from 'react-native';
import { useRouter } from 'expo-router';
import useKeyboardAvoid from '@/app/(onboarding)/components/keyboardAvoid';
import { useState, useEffect } from 'react';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';

import { API_URL } from '@/constants/api';
import { useAuth } from '@/context/auth';


const formatDate = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const isValidDate = (value: string) => {
  

  
};

export default function Index(){
    const { token, signOut } = useAuth();
    const router = useRouter();
    const[name,setName]=useState("")
    const[lastName,setLastName]=useState("")
    const[email,setEmail]=useState("")
    const[dateOfBirth,setDateOfBirth]=useState("")
    const[userId,setUserId]=useState<string | null>(null)
    const[iosPickerOpen,setIosPickerOpen]=useState(false)
    const[loading, setLoading]=useState(false);
    const { translateY, handleFocus } = useKeyboardAvoid(); 
   
  useEffect(() => {
    const handleGetProfile = async () => {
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
        setUserId(user.user_id);
        setDateOfBirth(user.date_of_birth);
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
      } finally {
        setLoading(false);
      }
    };
    handleGetProfile();
  }, [token]);

  const pickerDate = dateOfBirth && isValidDate(dateOfBirth) ? new Date(`${dateOfBirth}T00:00:00`) : new Date(2000, 0, 1);

  const openDatePicker = () => {
    if (Platform.OS === 'ios') {
      setIosPickerOpen((open) => !open);
      return;
    }
    DateTimePickerAndroid.open({
      value: pickerDate,
      mode: 'date',
      maximumDate: new Date(),
      onChange: (event, selectedDate) => {
        if (event.type !== 'set' || !selectedDate) return;
        setDateOfBirth(formatDate(selectedDate));
      },
    });
  };

  const handleSaveChanges = async () => {
    if (dateOfBirth) {
      Alert.alert('Invalid date', 'Enter your date of birth as YYYY-MM-DD.');
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/users/me`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          last_name: lastName,
          email,
          // Left out when empty so an unset date doesn't overwrite the stored one.
          ...(dateOfBirth ? { date_of_birth: dateOfBirth } : {}),
        }),
      });

      if (response.status === 401) {
        await signOut();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
        throw new Error(message ?? `Could not update profile (${response.status})`);
      }

      
      Alert.alert('Success', 'Profile updated successfully');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  }

  const deleteAccount = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.status === 401) {
        await signOut();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join('\n') : data?.message;
        throw new Error(message ?? `Could not delete account (${response.status})`);
      }

      await signOut();
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = () => {
    const message = 'This will permanently delete your account. This cannot be undone.';
    // Alert.alert buttons are not supported on web.
    if (Platform.OS === 'web') {
      if (window.confirm(message)) deleteAccount();
      return;
    }
    Alert.alert('Delete account', message, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: deleteAccount },
    ]);
  };

    return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>ACCOUNT SETTINGS</Text>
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
      {Platform.OS === 'web' ? (
        <TextInput
          style={styles.input}
          placeholder='YYYY-MM-DD'
          placeholderTextColor={'#596CFF80'}
          onFocus={handleFocus}
          value={dateOfBirth}
          onChangeText={setDateOfBirth}
          maxLength={10}
        />
      ) : (
        <>
          {/* A read-only TextInput keeps the field looking exactly like the others. */}
          <TouchableOpacity onPress={openDatePicker} accessibilityLabel='Select your date of birth'>
            <View pointerEvents='none' style={styles.dateWrapper}>
              <TextInput
                style={styles.input}
                placeholder='Select your date of birth'
                placeholderTextColor={'#596CFF80'}
                value={dateOfBirth}
                editable={false}
              />
            </View>
          </TouchableOpacity>
          {Platform.OS === 'ios' && iosPickerOpen && (
            <DateTimePicker
              value={pickerDate}
              mode='date'
              display='spinner'
              maximumDate={new Date()}
              onChange={(_, selectedDate) => selectedDate && setDateOfBirth(formatDate(selectedDate))}
            />
          )}
        </>
      )}
      <TouchableOpacity onPress={() => router.push('/profile/update-password')} style={styles.passwordLink}>
          <Text style={styles.link}>Update password</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleSaveChanges} style={styles.Button}>
          <Text style={styles.buttonText}>Save changes</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={handleDeleteAccount} disabled={loading || !userId} style={styles.deleteButton}>
          <Text style={styles.deleteButtonText}>Delete account</Text>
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
    borderColor:'#ddd',
    borderRadius:10,
    marginTop:5,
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
 dateWrapper:{
    backgroundColor:'transparent',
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
  fontSize:14,
  fontWeight:'bold',
  textAlign:'center'
 },
 passwordLink:{
  paddingVertical:10,
  marginTop:5,
 },
  Button:{
    backgroundColor:'#596CFF',
    paddingVertical:16,
    borderRadius:20,
    marginVertical:10,
    marginBottom:30,
    
  },
  buttonText:{
    textAlign:'center',
    color:'white',
    fontSize:14,
    fontWeight:'700'
  },
  deleteButton:{
    borderWidth:1,
    borderColor:'#D32F2F',
    paddingVertical:16,
    borderRadius:20,
    marginBottom:30,
  },
  deleteButtonText:{
    textAlign:'center',
    color:'#D32F2F',
    fontSize:14,
    fontWeight:'700'
  },
  inputContainer:{
     backgroundColor:'white',
    flexDirection:'row',
    borderWidth:1,
    borderColor:'#ddd',
    borderRadius:10,
    marginTop:10,
    justifyContent:'space-between',
    alignContent:'center',
    paddingHorizontal:20,
},

 eyeIcon:{
  marginVertical:'auto',
  marginRight: 30,
 },
 
});
