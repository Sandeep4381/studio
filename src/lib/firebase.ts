// src/lib/firebase.ts
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  projectId: "propaid-ct5w5",
  appId: "1:165370238993:web:faa273d2f55ecc64f979b0",
  storageBucket: "propaid-ct5w5.firebasestorage.app",
  apiKey: "AIzaSyC4rG-g8WD3AlcfeA9u4iCY-Rntf4yAyyY",
  authDomain: "propaid-ct5w5.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "165370238993"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const auth = getAuth(app);

export { app, auth };
