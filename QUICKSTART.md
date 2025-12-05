# 🎯 Quick Reference Guide - ChatApp

## Status Setup Saat Ini

✅ **Dependencies sudah terinstall**
✅ **Android permissions sudah dikonfigurasi**  
✅ **Gesture handler sudah setup**
✅ **File structure lengkap**
⚠️ **MASIH PERLU: Firebase credentials**

---

## ⚡ Langkah Terakhir Sebelum Run

### 1. Setup Firebase (WAJIB!)

**Buka:** https://console.firebase.google.com

**Langkah:**
1. Create new project
2. Enable **Authentication** → Email/Password
3. Create **Firestore Database** → Test mode
4. Enable **Storage** → Test mode
5. Project Settings → Your apps → Web (icon `</>`)
6. Copy `firebaseConfig` object

**Edit file:** `firebaseConfig.ts`

```typescript
export const firebaseConfig = {
  apiKey: "AIza...XXXXX",              // ← Ganti ini!
  authDomain: "your-app.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-app.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:xxxxx"
};
```

### 2. Run Aplikasi

```powershell
# Pastikan emulator Android sudah jalan, atau device sudah connect
npx react-native run-android
```

**First build takes ~5-10 minutes!** ☕

---

## 📱 Cara Pakai

### Register User Pertama
1. App terbuka → Tampil LoginScreen
2. Tap **"Belum punya akun? Daftar"**
3. Isi:
   - Username: `john`
   - Email: `john@test.com`
   - Password: `123456` (min 6 karakter)
4. Tap **Daftar**
5. Otomatis login → Masuk ChatScreen

### Kirim Pesan
- Ketik di input box
- Tap tombol **➤** (kirim)
- Pesan muncul di bubble kanan (warna biru)

### Upload Gambar
- Tap tombol **📷** (kiri input box)
- Pilih "Take Photo" atau "Choose from Library"
- Tunggu upload → Gambar terkirim

### Logout
- Tap tombol **Logout** di header
- Balik ke LoginScreen

---

## 🔧 Troubleshooting

### Error: Metro bundler tidak connect
```powershell
npx react-native start --reset-cache
```

### Error: Build gagal
```powershell
cd android
.\gradlew clean
cd ..
npx react-native run-android
```

### Error: Firebase not configured
- Cek `firebaseConfig.ts` sudah diisi credentials yang benar
- Pastikan Firebase Authentication, Firestore, Storage sudah enabled

### Error: Image picker tidak muncul
- Cek `AndroidManifest.xml` sudah ada permissions:
  - `READ_EXTERNAL_STORAGE`
  - `WRITE_EXTERNAL_STORAGE`
  - `CAMERA`
  - `READ_MEDIA_IMAGES`

### Error: Can't find variable: btoa
Ini normal untuk React Native dengan Firebase Web SDK. Solusi ada 2:
1. Ignore warning (app tetap jalan)
2. Install polyfill: `npm install base-64` dan import di App.tsx

---

## 📊 Arsitektur App

```
User Flow:
┌─────────────┐
│ App.tsx     │ ← Check auth dengan onAuthStateChanged
└──────┬──────┘
       ├─ No user  → AuthStack  (Login/Register)
       └─ Has user → MainStack  (ChatScreen)

Chat Flow:
┌────────────────┐
│ ChatScreen     │
├────────────────┤
│ 1. Load from   │ ← AsyncStorage (offline cache)
│    AsyncStorage│
│                │
│ 2. Setup       │ ← Firestore onSnapshot (realtime)
│    Listener    │
│                │
│ 3. Save to     │ ← Update AsyncStorage setiap ada message baru
│    AsyncStorage│
└────────────────┘

Message Send Flow:
User input → firebase.sendTextMessage() → Firestore → Listener detects → Update state & AsyncStorage

Image Upload Flow:
Pick image → firebase.sendImageMessage() → Upload to Storage → Get downloadURL → Save to Firestore → Listener detects → Render
```

---

## 🗂️ File Penting

| File | Fungsi |
|------|--------|
| `firebaseConfig.ts` | ⚠️ **EDIT INI!** Credentials Firebase |
| `src/firebase/firebase.ts` | Setup Firebase + helper functions |
| `src/types/index.ts` | TypeScript interfaces |
| `src/screens/LoginScreen.tsx` | Login UI + logic |
| `src/screens/RegisterScreen.tsx` | Register UI + validation |
| `src/screens/ChatScreen.tsx` | Main chat dengan realtime + offline |
| `src/navigation/AppNavigator.tsx` | Auth & Main stacks |
| `App.tsx` | Root component + auto-login |

---

## 🎓 Learning Points

### Firebase Integration
- Menggunakan **Firebase Web SDK** (bukan React Native Firebase)
- Modular import: `firebase/auth`, `firebase/firestore`, `firebase/storage`
- Realtime listener dengan `onSnapshot()`
- Auto-login dengan `onAuthStateChanged()`

### Offline Mode
- Chat disimpan di AsyncStorage
- Load dari cache saat app start
- Update cache setiap ada message baru
- Tetap bisa baca chat tanpa internet

### React Navigation
- Conditional rendering: `currentUser ? MainStack : AuthStack`
- Type-safe navigation dengan TypeScript
- Stack navigator untuk flow linear

### Image Upload
- `react-native-image-picker` untuk pilih gambar
- Upload ke Firebase Storage dengan `uploadBytes()`
- Save downloadURL ke Firestore
- Render dengan `<Image source={{uri}}>`

---

**🚀 Good luck coding!**
