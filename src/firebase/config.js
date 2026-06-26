import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAIkas3FwSBh8Ek3tiNjKFKpnJTNcsksZg",
  authDomain: "streeteye-5b186.firebaseapp.com",
  projectId: "streeteye-5b186",
  storageBucket: "streeteye-5b186.firebasestorage.app",
  messagingSenderId: "948245292689",
  appId: "1:948245292689:web:35124e28ac00b59fe64130"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const storage = getStorage(app);