import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyANLF8Ev4WBJKFBAXAXsl4eiQKSoH40ur4",
  authDomain: "pdf-highlighter-manager.firebaseapp.com",
  projectId: "pdf-highlighter-manager",
  storageBucket: "pdf-highlighter-manager.firebasestorage.app",
  messagingSenderId: "498521136212",
  appId: "1:498521136212:web:4ec1800c2b1b33c94961c1",
  measurementId: "G-510X2KYLRC"
};


const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});