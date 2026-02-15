import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { HomeScreen } from '../screens/HomeScreen';
import { RecordScreen } from '../screens/RecordScreen';
import { RangeScreen } from '../screens/RangeScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { RecordingDetailScreen } from '../screens/RecordingDetailScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          if (route.name === 'Home') iconName = 'home';
          else if (route.name === 'Record') iconName = 'mic';
          else if (route.name === 'Range') iconName = 'stats-chart';
          else if (route.name === 'History') iconName = 'list';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#FF6B6B',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#FFFEF0',
          borderTopWidth: 4,
          borderTopColor: 'black',
          height: 80,
          paddingBottom: 20,
        },
        headerStyle: {
          backgroundColor: '#FFFEF0',
          borderBottomWidth: 4,
          borderBottomColor: 'black',
        },
        headerTitleStyle: {
          fontWeight: 'bold',
          textTransform: 'uppercase',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Dashboard' }} />
      <Tab.Screen name="Record" component={RecordScreen} options={{ title: 'Record' }} />
      <Tab.Screen name="Range" component={RangeScreen} options={{ title: 'Range' }} />
      <Tab.Screen name="History" component={HistoryScreen} options={{ title: 'History' }} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="MainTabs" 
          component={TabNavigator} 
          options={{ headerShown: false }}
        />
        <Stack.Screen 
          name="RecordingDetail" 
          component={RecordingDetailScreen}
          options={{ 
            title: 'Details',
            headerStyle: {
              backgroundColor: '#FFFEF0',
            },
            headerTintColor: 'black',
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}