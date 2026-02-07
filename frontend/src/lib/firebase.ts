import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  browserLocalPersistence,
  setPersistence,
} from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyB4ClzI1Ivt8IZE1PCFLv3gsNbsNKP_Jdc",
  authDomain: "letmehappy.firebaseapp.com",
  projectId: "letmehappy",
  storageBucket: "letmehappy.firebasestorage.app",
  messagingSenderId: "884642898073",
  appId: "1:884642898073:web:bf87b7a91a831dab6e5808"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Set persistence to local (stays logged in after browser close)
setPersistence(auth, browserLocalPersistence).catch((err) => {
  // iOS WKWebView may reject browserLocalPersistence in some environments.
  // Do not block app bootstrap on persistence fallback.
  console.warn('setPersistence failed, continue with default persistence:', err);
});

// Google Auth Provider
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account', // Always show account selection
});

export default app;
