// The only file that talks to Firebase directly. Loaded after config.js is checked.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFirestore, collection, doc, onSnapshot, addDoc, updateDoc, setDoc, deleteDoc, writeBatch, query, where }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getAuth, onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, signOut }
  from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { firebaseConfig } from '../config.js';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export { collection, doc, onSnapshot, addDoc, updateDoc, setDoc, deleteDoc, writeBatch, query, where,
         onAuthStateChanged, signInAnonymously, signInWithEmailAndPassword, signOut };
