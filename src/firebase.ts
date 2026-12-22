import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC_OdrubiN2-Dfd-eW7uqKoJFyc1a1Ctb4",
  authDomain: "configuratore-lapidi.firebaseapp.com",
  projectId: "configuratore-lapidi",
  storageBucket: "configuratore-lapidi.firebasestorage.app",
  messagingSenderId: "419086642681",
  appId: "1:419086642681:web:eeb800aa79631bc9e52128"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);