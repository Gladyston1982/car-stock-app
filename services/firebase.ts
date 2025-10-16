import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyB0XTRIjeigwlZ8XChox2XPrjWAW0BISUQ",
  authDomain: "estoque-veiculos-c3595.firebaseapp.com",
  projectId: "estoque-veiculos-c3595",
  // 👇 MUITO IMPORTANTE: use appspot.com (corrige CORS no web)
  storageBucket: "estoque-veiculos-c3595.appspot.com",
  messagingSenderId: "781630245352",
  appId: "1:781630245352:web:8c1678f08a3ff8d363bc5d",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
