import { SymbolView } from 'expo-symbols';
import {  Tabs } from 'expo-router';
import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';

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
            <SymbolView
              name={{
                ios: 'map',
                android: 'map',
                web: 'code',
              }}
              tintColor={color}
              size={50}
            />
          ),
         
        }}
      />
      <Tabs.Screen
        name="review"
        options={{
          title: 'Add',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'plus',
                android: 'add_box',
                web: 'code',
              }}
              tintColor={color}
              size={50}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <SymbolView
              name={{
                ios: 'person',
                android: 'person',
                web: 'person',
              }}
              tintColor={color}
              size={50}
            />
          ),
        }}
      />
    </Tabs>
    
  );
}
