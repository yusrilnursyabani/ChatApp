/**
 * App.tsx
 * Root component aplikasi dengan:
 * - Auto-login logic menggunakan onAuthStateChanged + AsyncStorage
 * - Conditional navigation (AuthStack vs MainStack)
 * - Loading screen saat cek auth state
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { auth, onAuthStateChanged, FirebaseUser } from './src/firebase/firebase';
import { AuthStack, MainStack } from './src/navigation/AppNavigator';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    // Subscribe ke Firebase Auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed:', user ? user.email : 'No user');
      
      if (user) {
        // User sudah login
        setCurrentUser(user);
      } else {
        // User belum login, hapus data dari AsyncStorage
        setCurrentUser(null);
        await AsyncStorage.removeItem('user').catch(console.error);
      }
      
      setIsLoading(false);
    });

    // Cleanup subscription
    return unsubscribe;
  }, []);

  // Loading screen saat checking auth
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {currentUser ? <MainStack /> : <AuthStack />}
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
});
