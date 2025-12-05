# 🚀 Setup & Installation Instructions

## 📋 Langkah-Langkah Setup

### 1. ✅ Install Dependencies (SUDAH SELESAI)

Semua dependencies sudah terinstall:
- ✅ React Navigation (native + native-stack)
- ✅ Firebase SDK v11.0.2
- ✅ AsyncStorage
- ✅ React Native Image Picker v5.0.0
- ✅ Gesture Handler & Screens

### 2. ✅ Android Permissions (SUDAH DIKONFIGURASI)

File `android/app/src/main/AndroidManifest.xml` sudah dikonfigurasi dengan permissions:

```xml
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- TAMBAHKAN PERMISSIONS INI -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
    
    <application
      android:name=".MainApplication"
      ...
</manifest>
```

### 3. Setup Firebase

1. Buka [Firebase Console](https://console.firebase.google.com/)
2. Buat project baru atau gunakan yang sudah ada
3. Tambahkan aplikasi Web:
   - Klik icon ⚙️ Settings → Project Settings
   - Scroll ke "Your apps" → Klik icon `</>` (Web)
   - Register app dengan nickname "ChatApp"
   - Copy `firebaseConfig` object

4. Paste config ke `firebaseConfig.ts` (file sudah dibuat):

```typescript
// firebaseConfig.ts
export const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:xxxxx"
};
```

5. Enable Authentication:
   - Firebase Console → Authentication → Get Started
   - Sign-in method → Enable "Email/Password"

6. Create Firestore Database:
   - Firebase Console → Firestore Database → Create database
   - Start in **test mode** (untuk development)
   - Pilih location terdekat

**⚠️ CATATAN:** Firebase Storage TIDAK DIPERLUKAN! Gambar disimpan sebagai Base64 di Firestore.

### 4. Menjalankan Aplikasi

#### Persiapan:
- Pastikan Android Studio sudah terinstall
- Pastikan Android SDK dan JDK sudah terkonfigurasi
- Buka AVD Manager dan start emulator Android ATAU connect device fisik via USB

#### Run aplikasi:

**Opsi 1 (One Command):**
```powershell
npx react-native run-android
```

**Opsi 2 (Separate Terminals):**
```powershell
# Terminal 1: Jalankan Metro bundler
npx react-native start

# Terminal 2: Build & install ke Android
npx react-native run-android
```

#### Troubleshooting:

Jika ada error:
```powershell
# Clear Metro cache
npx react-native start --reset-cache

# Rebuild Android (Windows PowerShell)
cd android; .\gradlew clean; cd ..
npx react-native run-android

# Jika masih error, reinstall dependencies
Remove-Item node_modules -Recurse -Force
npm install
npx react-native run-android
```

## 📖 Cara Menggunakan Aplikasi

### 1. Register User Baru
- Buka aplikasi
- Tap "Daftar"
- Isi username, email, password
- Tap tombol "Daftar"
- Otomatis login dan masuk ke ChatScreen

### 2. Login
- Masukkan email dan password
- Tap "Login"
- Otomatis ke ChatScreen

### 3. Kirim Pesan
- Ketik pesan di input box
- Tap tombol ➤ untuk kirim

### 4. Upload Gambar
- Tap ikon 📷
- Pilih gambar dari galeri
- Tunggu upload selesai
- Gambar muncul di chat

### 5. Logout
- Tap tombol "Logout" di header
- Konfirmasi
- Kembali ke Login screen

## 🎯 Fitur yang Sudah Diimplementasi

✅ Autentikasi email/password dengan Firebase Auth
✅ Auto-login dengan AsyncStorage
✅ Realtime chat dengan Firestore
✅ Offline mode: chat history tersimpan lokal
✅ Upload gambar ke Firebase Storage
✅ Bubble chat berbeda untuk user sendiri & lain
✅ Timestamp setiap pesan
✅ Loading states & error handling

## 📁 Struktur Kode

```
ChatApp/
├── App.tsx                           # Root app dengan auto-login logic
├── src/
│   ├── types/index.ts               # TypeScript types
│   ├── firebase/firebase.ts         # Firebase config & helpers
│   ├── navigation/AppNavigator.tsx  # Stack navigators
│   └── screens/
│       ├── LoginScreen.tsx         # Login screen
│       ├── RegisterScreen.tsx      # Register screen
│       └── ChatScreen.tsx          # Main chat screen
```

## 🔧 Teknologi yang Digunakan

- **React Native CLI** - Framework mobile
- **TypeScript** - Type-safe JavaScript
- **Firebase Auth** - User authentication
- **Firestore** - Realtime database
- **Firebase Storage** - Image storage
- **React Navigation** - Screen navigation
- **AsyncStorage** - Local storage
- **react-native-image-picker** - Image selection

## 📝 Notes

- **Test Mode**: Firebase rules dalam test mode (public access) untuk development. 
  Untuk production, update rules dengan authentication.
- **Image Quality**: Gambar di-compress ke 0.8 quality dan max 1024x1024px untuk menghemat bandwidth.
- **Offline**: App tetap bisa baca chat history meski offline, tapi tidak bisa kirim pesan baru.
