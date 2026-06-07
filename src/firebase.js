// src/firebase.js
import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyDzR9k207kUMwcmfN63cpdx2cUHZ-_uRdQ",
  authDomain: "nencykavanshower.firebaseapp.com",
  databaseURL: "https://nencykavanshower-default-rtdb.firebaseio.com",
  projectId: "nencykavanshower",
  storageBucket: "nencykavanshower.firebasestorage.app",
  messagingSenderId: "810530247999",
  appId: "1:810530247999:web:bdf847e5d8cec17b0faf8a",
  measurementId: "G-X78BR8H41G",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
