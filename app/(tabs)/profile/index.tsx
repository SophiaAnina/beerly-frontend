import { View } from "@/components/Themed";
import { useCallback, useEffect, useState } from "react";
import { Alert, TouchableOpacity } from "react-native";
import { API_URL } from "@/constants/api";
import { useAuth } from "@/context/auth";
import { Text } from "@/components/Themed";
import { StyleSheet } from "react-native";
import { useFocusEffect, useRouter } from 'expo-router';

import { useColorScheme } from "@/components/useColorScheme";
import Colors from "@/constants/Colors";
import { getMyBeerReviewIds, getMyReviewIds } from "@/lib/myReviews";
export default function Profile(){
    const { token, signOut } = useAuth();
     const colorScheme = useColorScheme();
    const[name,setName]=useState("")
    const[lastName,setLastName]=useState("")
    const[email,setEmail]=useState("")
    const[dateOfBirth,setDateOfBirth]=useState("")
    const[loading, setLoading]=useState(false);
    const[userId, setUserId]=useState<string | null>(null);
    const[reviewCount, setReviewCount]=useState(0);
     const router = useRouter();

  // Refresh the count whenever the screen is shown again, e.g. after submitting a review.
  useFocusEffect(
    useCallback(() => {
      if (userId) {
        Promise.all([getMyReviewIds(userId), getMyBeerReviewIds(userId)]).then(([bars, beers]) =>
          setReviewCount(bars.length + beers.length),
        );
      }
    }, [userId]),
  );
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
        setDateOfBirth(user.date_of_birth);
        setUserId(user.user_id);
      } catch (error) {
        Alert.alert('Error', error instanceof Error ? error.message : 'Could not reach the server');
      } finally {
        setLoading(false);
      }
    };
    handleGetProfile();
  }, [token]);

    return(
        <View style={styles.container}>
            <View style={styles.accountSection}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {name.charAt(0).toUpperCase()}{lastName.charAt(0).toUpperCase()}
              </Text>
            </View>
              <View style={{flex: 1}}>
                <Text style={styles.title}>YOUR ACCOUNT</Text>
                <Text style={styles.name}>{name} {lastName}</Text>
                <Text style={styles.email}>{email}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={() => router.push('/profile/my-reviews')} style={styles.button}>
                <Text style={styles.buttonText}>My reviews</Text>
                <Text style={styles.subtitle}>
                  {reviewCount > 0
                    ? `You've written ${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'}`
                    : "You haven't reviewed anything yet"}
                </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => router.push('/profile/my-info')} style={styles.button}>
                <Text style={styles.buttonText}>My info</Text>
                <Text style={styles.subtitle}>Update your details and password</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={signOut}>
                <Text style={[styles.buttonText, styles.delete]}>Log out</Text>
                <Text style={styles.subtitle}>Return to the onboarding screen</Text>
            </TouchableOpacity>
        </View>
    );
}
const styles = StyleSheet.create({
  container: { 
   paddingVertical: 100,
   paddingHorizontal:20,
  },
  accountSection:{
  padding:20,
  borderRadius:20,
  boxShadow: '0px 0px 20px 0px #ddd',
  flexDirection: 'row',
  gap:20,
  },
  avatarContainer: {
    alignItems: 'center',
    backgroundColor: '#596CFF',
    aspectRatio: 1,
    justifyContent: 'center',
    borderRadius:20,
  },
  avatarText:{
    fontSize:24,
    fontWeight:'bold',
  },

  title: {
    fontSize: 14,
    fontWeight: 'bold',
    color:'#596CFF'
  },
  name: {
    fontSize: 25,
  },
  email: {
    fontSize: 16,
    color:'grey'
  },
  subtitle:{
    color:'grey',
  },
  button: {
   borderColor:'#ddd',
    borderWidth:1,
    padding:20,
    borderRadius:20,
    marginTop:20,
  },
  buttonText: {
    fontSize:18,
    fontWeight:'700'
  },
  delete: {
    color: 'red',
  },
  
});