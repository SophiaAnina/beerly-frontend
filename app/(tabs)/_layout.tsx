import { SymbolView } from 'expo-symbols';
import {  Tabs } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import Ionicons from '@react-native-vector-icons/ionicons'
import Antdesign from '@react-native-vector-icons/ant-design'
import Octicons from '@react-native-vector-icons/octicons'
export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
   
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme].tint,
        tabBarInactiveTintColor: 'white',
        tabBarActiveBackgroundColor:'#596CFF',
        tabBarLabel(props) {
          return null; // Hide the tab label
        },
        tabBarStyle: {
          backgroundColor: 'rgba(89, 108, 255, 0.50)',
          
        },
        tabBarIconStyle:{
          
        },
        headerShown:false
        
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Map',
          tabBarIcon: ({ color }) => (
            <Ionicons name='map-outline' color={color} size={30}/>
          ),
         
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Add',
          tabBarIcon: ({ color }) => (
          <Antdesign name='plus-square' color={color} size={30} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <Octicons name='person' color={color} size={30} />
          ),
        }}
      />
    </Tabs>
    
  );
}
