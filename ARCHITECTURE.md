# 🏗️ ChatApp Architecture Diagram

## 📱 Component Hierarchy

```
┌──────────────────────────────────────────────────────────┐
│                        App.tsx                           │
│  ┌────────────────────────────────────────────────────┐  │
│  │ useState: isLoading, currentUser                   │  │
│  │ useEffect: onAuthStateChanged subscription         │  │
│  │                                                     │  │
│  │ {isLoading ? <Loading /> : <NavigationContainer>}  │  │
│  └──────────────────┬───────────────────────────────────┘│
│                     │                                     │
│        ┌────────────┴──────────────┐                     │
│        │                           │                      │
│   currentUser ?            currentUser === null          │
│        │                           │                      │
│        ▼                           ▼                      │
│  ┌─────────────┐            ┌─────────────┐             │
│  │  MainStack  │            │  AuthStack  │             │
│  └─────────────┘            └─────────────┘             │
└──────────────────────────────────────────────────────────┘
```

## 🔐 AuthStack Flow

```
┌──────────────────┐         ┌──────────────────┐
│  LoginScreen     │◄───────►│ RegisterScreen   │
│                  │         │                  │
│ - Email input    │  "Dafar"│ - Username input │
│ - Password input │────────►│ - Email input    │
│ - Login button   │         │ - Password input │
│ - Link to Reg    │         │ - Register button│
│                  │         │ - Link to Login  │
└────────┬─────────┘         └────────┬─────────┘
         │                            │
         │ loginUser()                │ registerUser()
         ├────────────────────────────┤
         │                            │
         ▼                            ▼
    ┌─────────────────────────────────────┐
    │      Firebase Authentication        │
    │  createUserWithEmailAndPassword()   │
    │  signInWithEmailAndPassword()       │
    └─────────────────────────────────────┘
                     │
                     │ onAuthStateChanged()
                     ▼
              currentUser set
                     │
                     ▼
              Navigate to MainStack
```

## 💬 MainStack - ChatScreen Flow

```
┌───────────────────────────────────────────────────────────────┐
│                       ChatScreen                              │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Header: "Halo, {username}!" + [Logout Button]           │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │               FlatList (Messages)                        │ │
│  │                                                          │ │
│  │  ┌──────────────────────────┐  Other user message       │ │
│  │  │ username                 │  (align left, gray)       │ │
│  │  │ text / image             │                           │ │
│  │  │ timestamp                │                           │ │
│  │  └──────────────────────────┘                           │ │
│  │                                                          │ │
│  │              ┌──────────────────────────┐               │ │
│  │              │ username                 │  Own message  │ │
│  │              │ text / image             │  (align right,│ │
│  │              │ timestamp                │   blue)       │ │
│  │              └──────────────────────────┘               │ │
│  └─────────────────────────────────────────────────────────┘ │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │ Input Area:                                              │ │
│  │  [📷]  [___TextInput_______________]  [➤]              │ │
│  │  Image  Type message here...          Send             │ │
│  └─────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────┘
```

## 🔄 Data Flow - Message Sending

```
┌───────────────────────────────────────────────────────────────┐
│                    Text Message Flow                          │
└───────────────────────────────────────────────────────────────┘

User types + taps Send
         │
         ▼
   handleSendText()
         │
         ├─ Validate: text not empty
         │
         ├─ Clear input immediately (optimistic UI)
         │
         ▼
   firebase.sendTextMessage(text, userId, username)
         │
         ▼
   ┌──────────────────────┐
   │ Firebase Firestore   │
   │ addDoc(collection)   │
   │  {                   │
   │    text,             │
   │    imageUrl: null,   │
   │    userId,           │
   │    username,         │
   │    createdAt: now    │
   │  }                   │
   └──────────┬───────────┘
              │
              │ (realtime update)
              ▼
   onSnapshot listener detects new doc
              │
              ▼
   Update messages[] state
              │
              ▼
   Save to AsyncStorage (offline cache)
              │
              ▼
   FlatList re-renders with new message
```

## 📸 Image Upload Flow

```
┌───────────────────────────────────────────────────────────────┐
│                    Image Message Flow                         │
└───────────────────────────────────────────────────────────────┘

User taps 📷
         │
         ▼
   handlePickImage()
         │
         ├─ Set isLoadingImage = true
         │
         ▼
   launchImageLibrary() from react-native-image-picker
         │
         ├─ User selects image
         │
         ▼
   Get image URI (local path)
         │
         ▼
   firebase.sendImageMessage(imageUri, userId, username)
         │
         ├─ fetch(imageUri) → blob
         │
         ├─ Generate unique filename: {userId}_{timestamp}.jpg
         │
         ▼
   ┌──────────────────────┐
   │ Firebase Storage     │
   │ uploadBytes(blob)    │
   │ → chatImages/        │
   │    {userId}/         │
   │    {filename}        │
   └──────────┬───────────┘
              │
              ▼
   getDownloadURL(storageRef)
              │
              ▼
   ┌──────────────────────┐
   │ Firebase Firestore   │
   │ addDoc(collection)   │
   │  {                   │
   │    text: null,       │
   │    imageUrl: URL,    │
   │    userId,           │
   │    username,         │
   │    createdAt: now    │
   │  }                   │
   └──────────┬───────────┘
              │
              ▼
   onSnapshot listener → Update state → Save to AsyncStorage
              │
              ▼
   Render <Image source={{uri: imageUrl}} />
              │
              ▼
   Set isLoadingImage = false
```

## 💾 Offline Mode Flow

```
┌───────────────────────────────────────────────────────────────┐
│                 App Launch (Offline Mode)                     │
└───────────────────────────────────────────────────────────────┘

App starts
         │
         ▼
   useEffect: loadCurrentUser()
         │
         ├─ AsyncStorage.getItem('user')
         │
         ▼
   setCurrentUser(storedUser)
         │
         ▼
   useEffect: loadOfflineMessages()
         │
         ├─ AsyncStorage.getItem('chat_messages')
         │
         ├─ Parse JSON → messages[]
         │
         ▼
   setMessages(offlineMessages)  ← Display immediately!
         │
         │ (User sees cached messages even without internet)
         │
         ▼
   useEffect: setupRealtimeListener()
         │
         ├─ Check if internet available
         │
         ├─ Subscribe to Firestore onSnapshot()
         │
         │   ┌─ If connected:
         │   │  → Fetch latest messages
         │   │  → Merge with local cache
         │   │  → Update state
         │   │  → Save to AsyncStorage
         │   │
         │   └─ If disconnected:
         │      → Keep showing cached messages
         │      → Auto-reconnect when internet returns
         │
         ▼
   Messages always available (online + offline)
```

## 🔐 Auto-Login Flow

```
┌───────────────────────────────────────────────────────────────┐
│                    Auto-Login Mechanism                       │
└───────────────────────────────────────────────────────────────┘

App launches
         │
         ▼
   App.tsx useEffect runs
         │
         ▼
   onAuthStateChanged(auth, (user) => {...})
         │
         ├─────────────────┬─────────────────┐
         │                 │                 │
    user exists      user === null          │
         │                 │                 │
         ▼                 ▼                 ▼
   setCurrentUser(user)  AsyncStorage    setIsLoading(false)
         │               .removeItem('user')
         │                      │
         │                      └──── Clean up stale data
         │
         ▼
   NavigationContainer
         │
         ├─ currentUser ? MainStack : AuthStack
         │
         ├─ Has user → Go directly to ChatScreen
         │
         └─ No user  → Show LoginScreen

Scenario 1: User registered yesterday
   → Open app today
   → Firebase auth session still valid
   → onAuthStateChanged detects user
   → Auto-login to ChatScreen ✅

Scenario 2: User logged out yesterday
   → Open app today
   → Firebase auth session cleared
   → onAuthStateChanged returns null
   → Show LoginScreen ✅
```

## 🗄️ Data Models

```typescript
┌─────────────────────────────────────────────────────────────┐
│                    TypeScript Interfaces                    │
└─────────────────────────────────────────────────────────────┘

User (Firestore 'users' collection)
┌────────────────────────┐
│ uid: string            │  ← Firebase Auth UID
│ email: string          │
│ username: string       │
│ createdAt: Timestamp   │
└────────────────────────┘

Message (Firestore 'messages' collection)
┌────────────────────────┐
│ id: string             │  ← Firestore document ID
│ text: string | null    │  ← Null if image-only
│ imageUrl: string|null  │  ← Null if text-only
│ userId: string         │  ← Sender's UID
│ username: string       │  ← Sender's display name
│ createdAt: Timestamp   │  ← serverTimestamp()
└────────────────────────┘

NewMessage (for addDoc - no id field)
┌────────────────────────┐
│ text: string | null    │
│ imageUrl: string|null  │
│ userId: string         │
│ username: string       │
│ createdAt: FieldValue  │
└────────────────────────┘

StoredUser (AsyncStorage 'user' key)
┌────────────────────────┐
│ uid: string            │
│ email: string          │
│ username: string       │
└────────────────────────┘
```

## 🔥 Firebase Services Architecture

```
┌───────────────────────────────────────────────────────────────┐
│                   Firebase Backend Setup                      │
└───────────────────────────────────────────────────────────────┘

┌────────────────────────────────────────────────────────────────┐
│                  Firebase Authentication                       │
│  - Email/Password provider                                     │
│  - User registration                                           │
│  - User login/logout                                           │
│  - Session management (onAuthStateChanged)                     │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                   Firestore Database                           │
│                                                                │
│  Collection: users                                             │
│  ├─ Document: {uid}                                            │
│  │   ├─ email                                                  │
│  │   ├─ username                                               │
│  │   └─ createdAt                                              │
│                                                                │
│  Collection: messages                                          │
│  ├─ Document: auto-generated ID                                │
│  │   ├─ text                                                   │
│  │   ├─ imageUrl                                               │
│  │   ├─ userId                                                 │
│  │   ├─ username                                               │
│  │   └─ createdAt                                              │
│  │                                                             │
│  └─ Realtime Listeners (onSnapshot)                            │
│      → Automatically push updates to all connected clients     │
└────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌────────────────────────────────────────────────────────────────┐
│                     Firebase Storage                           │
│                                                                │
│  Bucket: gs://{project}.appspot.com                            │
│  ├─ chatImages/                                                │
│  │   ├─ {userId}/                                              │
│  │   │   ├─ {userId}_{timestamp1}.jpg                          │
│  │   │   ├─ {userId}_{timestamp2}.jpg                          │
│  │   │   └─ ...                                                │
│  │   ├─ {otherUserId}/                                         │
│  │       └─ ...                                                │
│                                                                │
│  Access: Public download URLs after upload                     │
└────────────────────────────────────────────────────────────────┘
```

## 📂 File Structure & Responsibilities

```
ChatApp/
│
├── App.tsx                          # Root component
│   ├─ Manages: Global auth state
│   ├─ Functions: onAuthStateChanged subscription
│   └─ Renders: NavigationContainer with conditional stacks
│
├── firebaseConfig.ts                # Firebase credentials (GITIGNORED)
│   └─ Exports: firebaseConfig object
│
├── src/
│   │
│   ├── types/
│   │   └── index.ts                # TypeScript interfaces
│   │       ├─ User
│   │       ├─ Message
│   │       ├─ NewMessage
│   │       ├─ StoredUser
│   │       └─ RootStackParamList
│   │
│   ├── firebase/
│   │   └── firebase.ts             # Firebase setup & helpers
│   │       ├─ initializeApp()
│   │       ├─ auth, db, storage exports
│   │       ├─ registerUser()
│   │       ├─ loginUser()
│   │       ├─ logoutUser()
│   │       ├─ getUserProfile()
│   │       ├─ sendTextMessage()
│   │       ├─ sendImageMessage()
│   │       └─ subscribeToMessages()
│   │
│   ├── screens/
│   │   ├── LoginScreen.tsx         # Login UI
│   │   │   ├─ State: email, password, isLoading
│   │   │   ├─ Function: handleLogin()
│   │   │   └─ Navigation: to Register
│   │   │
│   │   ├── RegisterScreen.tsx      # Register UI
│   │   │   ├─ State: username, email, password, isLoading
│   │   │   ├─ Function: handleRegister() with validation
│   │   │   └─ Navigation: to Login
│   │   │
│   │   └── ChatScreen.tsx          # Main chat UI
│   │       ├─ State: messages[], inputText, currentUser, isLoadingImage
│   │       ├─ Functions:
│   │       │   ├─ loadCurrentUser()
│   │       │   ├─ loadOfflineMessages()
│   │       │   ├─ setupRealtimeListener()
│   │       │   ├─ handleSendText()
│   │       │   ├─ handlePickImage()
│   │       │   ├─ handleLogout()
│   │       │   └─ renderMessage()
│   │       └─ Components: FlatList, TextInput, Buttons
│   │
│   └── navigation/
│       └── AppNavigator.tsx        # Navigation stacks
│           ├─ AuthStack: Login, Register
│           └─ MainStack: Chat
│
├── android/
│   └── app/src/main/
│       ├── AndroidManifest.xml     # Permissions configured
│       └── java/com/chatapp/
│           └── MainActivity.kt     # React Native activity
│
└── index.js                        # Entry point
    └─ Import gesture-handler
    └─ Register App component
```

---

**Arsitektur ini menggabungkan:**
- ✅ Realtime sync dengan Firestore
- ✅ Offline-first dengan AsyncStorage
- ✅ Type-safe dengan TypeScript
- ✅ Clean separation of concerns
- ✅ Scalable untuk fitur tambahan

