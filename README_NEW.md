# 💬 ChatApp - React Native CLI + Firebase

Aplikasi chat sederhana yang dibangun dengan **React Native CLI** (bukan Expo) dan **Firebase**, mendukung realtime messaging, offline mode, dan upload gambar.

## ✨ Fitur Utama

- ✅ **Authentication** - Register & Login dengan Email/Password
- ✅ **Realtime Chat** - Pesan langsung terkirim dengan Firestore listener
- ✅ **Offline Mode** - Chat tersimpan lokal di AsyncStorage
- ✅ **Auto-Login** - Otomatis login saat buka app
- ✅ **Upload Gambar** - Kirim gambar dari galeri atau kamera
- ✅ **Bubble UI** - Tampilan chat modern dengan bubble kiri-kanan

## 🚀 Quick Start

```powershell
# 1. Setup Firebase credentials
# Edit firebaseConfig.ts dengan credentials dari Firebase Console

# 2. Run aplikasi
npx react-native run-android
```

**📖 Lihat [SETUP_INSTRUCTIONS.md](./SETUP_INSTRUCTIONS.md) untuk panduan lengkap!**

## 🛠️ Tech Stack

- **React Native CLI 0.82** - Framework mobile
- **TypeScript** - Type safety
- **Firebase 11.0.2** - Backend (Auth, Firestore, Storage)
- **React Navigation 7** - Navigasi (Auth & Main stacks)
- **AsyncStorage** - Local storage untuk offline mode
- **React Native Image Picker 5.0** - Upload gambar

## 📂 Struktur Project

```
ChatApp/
├── src/
│   ├── types/index.ts          # TypeScript interfaces
│   ├── firebase/firebase.ts     # Firebase setup & helpers
│   ├── screens/
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   └── ChatScreen.tsx
│   └── navigation/
│       └── AppNavigator.tsx
├── firebaseConfig.ts            # ⚠️ EDIT INI dengan credentials Firebase
├── App.tsx                      # Root component dengan auto-login
└── SETUP_INSTRUCTIONS.md        # Panduan setup lengkap
```

## 🔥 Setup Firebase

1. Buat project di [Firebase Console](https://console.firebase.google.com)
2. Enable **Authentication** (Email/Password)
3. Buat **Firestore Database** (test mode)
4. Copy `firebaseConfig` dari Project Settings → Your apps → Web
5. Paste ke `firebaseConfig.ts`

⚠️ **TIDAK PERLU Firebase Storage!** Gambar disimpan sebagai Base64 di Firestore.

## 📱 Testing

- Jalankan di **Android Emulator** atau **Physical Device**
- Register user baru → Auto-login
- Kirim text message atau upload gambar
- Test offline: disable internet → reload app → pesan masih muncul

## 🐛 Troubleshooting

```powershell
# Clear cache & rebuild
npx react-native start --reset-cache
cd android; .\gradlew clean; cd ..
npx react-native run-android
```

## 📝 License

MIT License - Free to use for learning purposes

---

**Built with ❤️ using React Native CLI + Firebase**
