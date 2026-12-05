import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBsDcDLncwuMSho5oLGoenTZc7pZ8WwjlY',
  authDomain: 'christmas-tree-65ea7.firebaseapp.com',
  projectId: 'christmas-tree-65ea7',
  storageBucket: 'christmas-tree-65ea7.firebasestorage.app',
  messagingSenderId: '348127457747',
  appId: '1:348127457747:web:2abf059cf0b068a014ff26',
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
