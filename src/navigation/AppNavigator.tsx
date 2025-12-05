// src/navigation/AppNavigator.tsx
// Setup stack navigator untuk aplikasi

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ChatScreen from '../screens/ChatScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * AuthStack: Stack untuk user yang belum login
 */
export function AuthStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Sembunyikan header default
      }}
      initialRouteName="Login"
    >
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
    </Stack.Navigator>
  );
}

/**
 * MainStack: Stack untuk user yang sudah login
 */
export function MainStack() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false, // Sembunyikan header default
      }}
    >
      <Stack.Screen name="Chat" component={ChatScreen} />
    </Stack.Navigator>
  );
}
