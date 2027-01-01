import { Alert, TextInput, View, Text, TouchableOpacity } from "react-native";
import { StyleSheet } from "react-native";
import { useState } from "react";
import { useRouter } from "expo-router";
import { API_URL } from "@/constants/api";

export default function ForgotPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert("Error", "Please enter your email.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        const message = Array.isArray(data?.message) ? data.message.join("\n") : data?.message;
        throw new Error(message ?? `Request failed (${response.status})`);
      }
      Alert.alert("Check your email", "If the account exists, we sent you a password reset link.", [
        { text: "OK", onPress: () => router.push("/login") }
      ]);
    } catch (error) {
      Alert.alert("Error", error instanceof Error ? error.message : "Could not reach the server");
    } finally {
      setLoading(false);
    }
  };

  return (
   <View style={styles.container}>
    <Text style={styles.title}>Forgot password?</Text>
    <Text style={styles.subtitle}>Email</Text>
    <TextInput style={styles.input}
    placeholder="Enter your email"
    value={email}
    onChangeText={setEmail}
    keyboardType="email-address"
    autoCapitalize="none"
    autoCorrect={false}
    /> 
    
    <TouchableOpacity style={[styles.Button, loading && { opacity: 0.6 }]} onPress={handleReset} disabled={loading}>
        <Text style={styles.buttonText}>Reset password</Text>
    </TouchableOpacity>
   </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent:'center',  
    padding:'10%',
    backgroundColor:'#ddd',
  },
  title:{
    fontSize:24,
    marginBottom:24,
    textAlign:'center',
  },
  subtitle:{
    fontWeight:'bold',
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
    marginTop:10,
    
   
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

