import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import Onboarding from './src/screens/Onboarding';
import Preferences from './src/screens/Preferences';
import Search from './src/screens/Search';
import Profile from './src/screens/Profile';
import Team from './src/screens/Team';
import Chats from './src/screens/Chats';
import Chat from './src/screens/Chat';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar style="light" />
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0f1115' }, headerTintColor: '#fff', contentStyle: { backgroundColor: '#0b0d11' } }}>
        <Stack.Screen name="Onboarding" component={Onboarding} options={{ title: 'Войти через Faceit' }} />
        <Stack.Screen name="Preferences" component={Preferences} options={{ title: 'Предпочтения' }} />
        <Stack.Screen name="Search" component={Search} options={{ title: 'Найти тиммейтов' }} />
        <Stack.Screen name="Profile" component={Profile} options={{ title: 'Профиль' }} />
        <Stack.Screen name="Team" component={Team} options={{ title: 'Команда' }} />
        <Stack.Screen name="Chats" component={Chats} options={{ title: 'Чаты' }} />
        <Stack.Screen name="Chat" component={Chat} options={{ title: 'Сообщения' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
