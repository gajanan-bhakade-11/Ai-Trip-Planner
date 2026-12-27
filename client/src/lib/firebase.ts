
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "tripgenieaidemo.firebaseapp.com",
  projectId: "tripgenieaidemo",
  storageBucket: "tripgenieaidemo.firebasestorage.app",
  messagingSenderId: "459251173179",
  appId: "1:459251173179:web:6d88a913b7c5e163e3d91e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const provider = new GoogleAuthProvider()

export {auth , provider}
