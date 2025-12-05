// src/screens/ChatScreen.tsx
// Screen utama chat dengan fitur:
// - Realtime messaging dari Firestore
// - Offline mode dengan AsyncStorage
// - Upload gambar ke Firebase Storage
// - Bubble chat berbeda untuk user sendiri dan orang lain

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList, Message, StoredUser } from '../types';
import {
  subscribeToMessages,
  sendTextMessage,
  sendImageMessage,
  logoutUser,
} from '../firebase/firebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

type ChatScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Chat'>;
};

export default function ChatScreen({ navigation }: ChatScreenProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [currentUser, setCurrentUser] = useState<StoredUser | null>(null);
  const [isLoadingImage, setIsLoadingImage] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  /**
   * Load current user dari AsyncStorage dan setup realtime listener
   */
  useEffect(() => {
    loadCurrentUser();
    loadOfflineMessages();
    setupRealtimeListener();
  }, []);

  /**
   * Load data user dari AsyncStorage
   */
  const loadCurrentUser = async () => {
    try {
      const userJson = await AsyncStorage.getItem('user');
      if (userJson) {
        const user: StoredUser = JSON.parse(userJson);
        setCurrentUser(user);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  /**
   * Load pesan offline dari AsyncStorage
   * Ini membuat chat history langsung muncul meskipun belum connect ke Firestore
   */
  const loadOfflineMessages = async () => {
    try {
      const messagesJson = await AsyncStorage.getItem('chat_messages');
      if (messagesJson) {
        const offlineMessages: Message[] = JSON.parse(messagesJson);
        setMessages(offlineMessages);
      }
    } catch (error) {
      console.error('Error loading offline messages:', error);
    }
  };

  /**
   * Setup realtime listener untuk messages dari Firestore
   * Setiap ada perubahan, update state dan simpan ke AsyncStorage
   */
  const setupRealtimeListener = () => {
    try {
      const unsubscribe = subscribeToMessages((newMessages) => {
        setMessages(newMessages);
        
        // Simpan ke AsyncStorage untuk offline mode
        AsyncStorage.setItem('chat_messages', JSON.stringify(newMessages))
          .catch(error => console.error('Error saving messages to AsyncStorage:', error));
        
        // Auto scroll ke bawah saat ada pesan baru
        setTimeout(() => {
          flatListRef.current?.scrollToEnd({ animated: true });
        }, 100);
      });

      // Cleanup listener saat component unmount
      return unsubscribe;
    } catch (error) {
      console.error('Error setting up realtime listener:', error);
      Alert.alert('Error', 'Gagal terhubung ke server. Menampilkan pesan offline.');
    }
  };

  /**
   * Kirim pesan teks
   */
  const handleSendText = async () => {
    if (!inputText.trim() || !currentUser) {
      return;
    }

    const textToSend = inputText.trim();
    setInputText(''); // Clear input immediately untuk UX yang baik

    try {
      await sendTextMessage(textToSend, currentUser.uid, currentUser.username);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Gagal mengirim pesan');
      setInputText(textToSend); // Restore input jika gagal
    }
  };

  /**
   * Pilih gambar dari galeri dan upload
   */
  const handlePickImage = async () => {
    if (!currentUser) {
      return;
    }

    try {
      // Buka image picker
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      });

      // User cancel atau tidak ada gambar
      if (result.didCancel || !result.assets || result.assets.length === 0) {
        return;
      }

      const imageUri = result.assets[0].uri;
      if (!imageUri) {
        return;
      }

      setIsLoadingImage(true);

      // Upload gambar ke Firebase Storage dan kirim pesan
      await sendImageMessage(imageUri, currentUser.uid, currentUser.username);

      Alert.alert('Berhasil', 'Gambar berhasil dikirim!');
    } catch (error: any) {
      console.error('Error picking/uploading image:', error);
      Alert.alert('Error', error.message || 'Gagal mengunggah gambar');
    } finally {
      setIsLoadingImage(false);
    }
  };

  /**
   * Logout user
   */
  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Yakin ingin keluar?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await logoutUser();
              await AsyncStorage.removeItem('user');
              // Navigation akan dihandle oleh onAuthStateChanged di App.tsx
            } catch (error) {
              Alert.alert('Error', 'Gagal logout');
            }
          },
        },
      ]
    );
  };

  /**
   * Format timestamp ke jam:menit
   */
  const formatTime = (timestamp: any): string => {
    if (!timestamp) return '';
    
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch {
      return '';
    }
  };

  /**
   * Render satu item chat bubble
   */
  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = currentUser && item.userId === currentUser.uid;

    return (
      <View
        style={[
          styles.messageBubble,
          isOwnMessage ? styles.ownMessage : styles.otherMessage,
        ]}
      >
        {/* Username (hanya untuk pesan orang lain) */}
        {!isOwnMessage && (
          <Text style={styles.username}>{item.username}</Text>
        )}

        {/* Teks pesan */}
        {item.text && (
          <Text style={styles.messageText}>{item.text}</Text>
        )}

        {/* Gambar pesan */}
        {item.imageUrl && (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.messageImage}
            resizeMode="cover"
          />
        )}

        {/* Timestamp */}
        <Text style={styles.timestamp}>
          {formatTime(item.createdAt)}
        </Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>💬 Chat Room</Text>
          <Text style={styles.headerSubtitle}>
            {currentUser ? `Halo, ${currentUser.username}` : 'Loading...'}
          </Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Messages List */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>📭 Belum ada pesan</Text>
            <Text style={styles.emptySubtext}>Kirim pesan pertama!</Text>
          </View>
        }
      />

      {/* Input Area */}
      <View style={styles.inputContainer}>
        {/* Button Upload Image */}
        <TouchableOpacity
          style={styles.imageButton}
          onPress={handlePickImage}
          disabled={isLoadingImage}
        >
          {isLoadingImage ? (
            <ActivityIndicator size="small" color="#007AFF" />
          ) : (
            <Text style={styles.imageButtonText}>📷</Text>
          )}
        </TouchableOpacity>

        {/* Text Input */}
        <TextInput
          style={styles.textInput}
          placeholder="Ketik pesan..."
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
        />

        {/* Button Send */}
        <TouchableOpacity
          style={[
            styles.sendButton,
            !inputText.trim() && styles.sendButtonDisabled,
          ]}
          onPress={handleSendText}
          disabled={!inputText.trim()}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    paddingTop: Platform.OS === 'android' ? 16 : 50,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: '#FF3B30',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  logoutText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  messagesList: {
    padding: 16,
    gap: 12,
  },
  messageBubble: {
    maxWidth: '75%',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  ownMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
  },
  otherMessage: {
    alignSelf: 'flex-start',
    backgroundColor: 'white',
  },
  username: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  messageImage: {
    width: 200,
    height: 200,
    borderRadius: 8,
    marginTop: 8,
  },
  timestamp: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
  imageButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageButtonText: {
    fontSize: 20,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    color: '#333',
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
