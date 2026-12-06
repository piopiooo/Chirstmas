import { initializeApp } from 'firebase/app';
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBsDcDLncwuMSho5oLGoenTZc7pZ8WwjlY',
  authDomain: 'christmas-tree-65ea7.firebaseapp.com',
  projectId: 'christmas-tree-65ea7',
  storageBucket: 'christmas-tree-65ea7.firebasestorage.app',
  messagingSenderId: '348127457747',
  appId: '1:348127457747:web:2abf059cf0b068a014ff26',
};

const app = initializeApp(firebaseConfig);

// Tự chuyển sang kiểu lưu khác nếu webview (như của Facebook) chặn IndexedDB
export const auth = initializeAuth(app, {
  persistence: [
    indexedDBLocalPersistence,
    browserLocalPersistence,
    inMemoryPersistence,
  ],
});

// Tự dò long polling khi kết nối streaming bị chặn trong webview
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});
