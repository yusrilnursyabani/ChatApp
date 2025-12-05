// src/firebase/firebase.ts
// Setup Firebase Authentication, Firestore, dan Storage
// Menggunakan Firebase Modular SDK (v9+)

import { initializeApp, FirebaseApp } from 'firebase/app';
import { firebaseConfig } from '../../firebaseConfig';
import { 
  getAuth, 
  Auth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  getFirestore, 
  Firestore,
  collection,
  CollectionReference,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { Message, User, NewMessage } from '../types';

/**
 * Initialize Firebase
 * Config diimport dari firebaseConfig.ts
 */
const app: FirebaseApp = initializeApp(firebaseConfig);

/**
 * Firebase services exports
 */
export const auth: Auth = getAuth(app);
export const db: Firestore = getFirestore(app);

/**
 * Firestore collection references
 */
export const messagesCollection = collection(db, 'messages') as CollectionReference<Message>;
export const usersCollection = collection(db, 'users') as CollectionReference<User>;

/**
 * HELPER FUNCTIONS
 */

/**
 * Register user baru dengan email dan password
 * @param email Email user
 * @param password Password user
 * @param username Username untuk display name
 * @returns User object dari Firebase Auth
 */
export const registerUser = async (
  email: string, 
  password: string, 
  username: string
): Promise<FirebaseUser> => {
  try {
    // Create user di Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Simpan data profil user ke Firestore
    await setDoc(doc(usersCollection, user.uid), {
      uid: user.uid,
      email: user.email || email,
      username: username,
      createdAt: serverTimestamp()
    });

    return user;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

/**
 * Login user dengan email dan password
 * @param email Email user
 * @param password Password user
 * @returns User object dari Firebase Auth
 */
export const loginUser = async (
  email: string,
  password: string
): Promise<FirebaseUser> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error: any) {
    throw new Error(error.message);
  }
};

/**
 * Logout user
 */
export const logoutUser = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: any) {
    throw new Error(error.message);
  }
};

/**
 * Ambil data profil user dari Firestore
 * @param uid User ID
 * @returns User object atau null
 */
export const getUserProfile = async (uid: string): Promise<User | null> => {
  try {
    const userDoc = await getDoc(doc(usersCollection, uid));
    if (userDoc.exists()) {
      return userDoc.data() as User;
    }
    return null;
  } catch (error) {
    console.error('Error getting user profile:', error);
    return null;
  }
};

/**
 * Kirim pesan teks ke Firestore
 * @param text Isi pesan
 * @param userId UID pengirim
 * @param username Username pengirim
 */
export const sendTextMessage = async (
  text: string,
  userId: string,
  username: string
): Promise<void> => {
  try {
    const newMessage: NewMessage = {
      text: text,
      imageUrl: null,
      userId: userId,
      username: username,
      createdAt: serverTimestamp()
    };
    await addDoc(messagesCollection, newMessage);
  } catch (error: any) {
    throw new Error('Gagal mengirim pesan: ' + error.message);
  }
};

/**
 * Kirim pesan gambar (disimpan sebagai Base64 di Firestore)
 * TIDAK menggunakan Firebase Storage - gambar di-convert ke Base64
 * @param imageUri URI lokal gambar dari react-native-image-picker
 * @param userId UID pengirim
 * @param username Username pengirim
 */
export const sendImageMessage = async (
  imageUri: string,
  userId: string,
  username: string
): Promise<void> => {
  try {
    // Convert image URI ke Base64
    const response = await fetch(imageUri);
    const blob = await response.blob();
    
    // Convert blob to Base64
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    // Simpan pesan dengan Base64 image di Firestore
    // imageUrl sekarang berisi data:image/jpeg;base64,... 
    const newMessage: NewMessage = {
      text: null,
      imageUrl: base64, // Base64 string instead of Storage URL
      userId: userId,
      username: username,
      createdAt: serverTimestamp()
    };
    await addDoc(messagesCollection, newMessage);
  } catch (error: any) {
    throw new Error('Gagal mengunggah gambar: ' + error.message);
  }
};

/**
 * Subscribe ke realtime messages
 * @param callback Function yang dipanggil setiap ada update
 * @returns Unsubscribe function
 */
export const subscribeToMessages = (
  callback: (messages: Message[]) => void
): (() => void) => {
  const q = query(messagesCollection, orderBy('createdAt', 'asc'));
  
  return onSnapshot(q, (snapshot) => {
    const messages: Message[] = snapshot.docs.map(doc => {
      const data = doc.data();
      return {
        ...data,
        id: doc.id
      } as Message;
    });
    
    callback(messages);
  }, (error) => {
    console.error('Error in messages subscription:', error);
  });
};

export { onAuthStateChanged };
export type { FirebaseUser };
