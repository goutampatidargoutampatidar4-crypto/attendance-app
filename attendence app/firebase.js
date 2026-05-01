// 🔥 Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyAnC7VRAA54RR8CRvV1gAgr54n7D_dVFeE",
  authDomain: "attendance-app-bunk-e4d96.firebaseapp.com",
  projectId: "attendance-app-bunk-e4d96",
  storageBucket: "attendance-app-bunk-e4d96.appspot.com",
  messagingSenderId: "68793751362",
  appId: "1:68793751362:web:381531e879eb2352cf9adb"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firestore + Auth
const db = firebase.firestore();
const auth = firebase.auth();
