// src/types/index.ts
// Definisi TypeScript types untuk seluruh aplikasi

/**
 * Tipe data untuk User yang tersimpan di Firestore
 */
export interface User {
  uid: string;
  email: string;
  username: string;
  createdAt?: any;
}

/**
 * Tipe data untuk satu pesan chat di Firestore
 */
export interface Message {
  id: string;                    // Document ID dari Firestore
  text: string | null;           // Isi pesan teks (null jika hanya gambar)
  imageUrl: string | null;       // URL gambar dari Firebase Storage (null jika hanya teks)
  userId: string;                // UID pengirim
  username: string;              // Nama tampil pengirim
  createdAt: any;                // Waktu kirim (serverTimestamp atau Timestamp object)
}

/**
 * Tipe data untuk message baru (sebelum disimpan ke Firestore)
 * id akan di-generate otomatis oleh Firestore
 */
export type NewMessage = Omit<Message, 'id'>;

/**
 * Tipe data untuk local storage (AsyncStorage)
 */
export interface StoredUser {
  uid: string;
  email: string;
  username: string;
}

/**
 * Navigation param list untuk type-safe navigation
 */
export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Chat: undefined;
};
