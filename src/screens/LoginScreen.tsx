// src/screens/LoginScreen.tsx
// Screen untuk login dengan email dan password

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types';
import { loginUser, getUserProfile } from '../firebase/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';

type LoginScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Login'>;
};

export default function LoginScreen({ navigation }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Handle login user
   * Validasi input → Login ke Firebase → Ambil profil user → Simpan ke AsyncStorage
   */
  const handleLogin = async () => {
    // Validasi input
    if (!email.trim()) {
      Alert.alert('Error', 'Email tidak boleh kosong');
      return;
    }

    if (!password) {
      Alert.alert('Error', 'Password tidak boleh kosong');
      return;
    }

    setIsLoading(true);

    try {
      // Login ke Firebase
      const user = await loginUser(email.trim(), password);

      // Ambil profil user dari Firestore untuk mendapatkan username
      const userProfile = await getUserProfile(user.uid);

      if (userProfile) {
        // Simpan data user ke AsyncStorage untuk auto-login
        const userData = {
          uid: user.uid,
          email: user.email || email,
          username: userProfile.username,
        };
        await AsyncStorage.setItem('user', JSON.stringify(userData));

        // Login berhasil, navigation akan dihandle oleh onAuthStateChanged di App.tsx
      } else {
        // Jika profil tidak ditemukan, gunakan email sebagai username
        const userData = {
          uid: user.uid,
          email: user.email || email,
          username: email.split('@')[0], // Fallback: gunakan bagian email sebelum @
        };
        await AsyncStorage.setItem('user', JSON.stringify(userData));
      }
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Handle error spesifik dari Firebase
      let errorMessage = 'Login gagal';
      if (error.message.includes('user-not-found')) {
        errorMessage = 'User tidak ditemukan';
      } else if (error.message.includes('wrong-password')) {
        errorMessage = 'Password salah';
      } else if (error.message.includes('invalid-email')) {
        errorMessage = 'Format email tidak valid';
      } else if (error.message.includes('invalid-credential')) {
        errorMessage = 'Email atau password salah';
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>💬 Chat App</Text>
          <Text style={styles.subtitle}>Selamat datang kembali!</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          {/* Email Input */}
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            editable={!isLoading}
          />

          {/* Password Input */}
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            editable={!isLoading}
          />

          {/* Login Button */}
          <TouchableOpacity
            style={[styles.button, isLoading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>

          {/* Link ke Register */}
          <TouchableOpacity
            style={styles.linkContainer}
            onPress={() => navigation.navigate('Register')}
            disabled={isLoading}
          >
            <Text style={styles.linkText}>
              Belum punya akun? <Text style={styles.linkBold}>Daftar</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  form: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
    color: '#333',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 16,
    alignItems: 'center',
  },
  linkText: {
    fontSize: 14,
    color: '#666',
  },
  linkBold: {
    color: '#007AFF',
    fontWeight: 'bold',
  },
});
