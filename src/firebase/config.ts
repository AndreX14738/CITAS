import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getAnalytics } from 'firebase/analytics';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAuksTAdiSSSuo_xa98pIfRQVwcyt5Ojrw",
  authDomain: "act7-15f3a.firebaseapp.com",
  projectId: "act7-15f3a",
  storageBucket: "act7-15f3a.firebasestorage.app",
  messagingSenderId: "192328945123",
  appId: "1:192328945123:web:14ced7cedaf030eee224d6",
  measurementId: "G-J58PNZTTJ6"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = getAnalytics(app);

export default app;
