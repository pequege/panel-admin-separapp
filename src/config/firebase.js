// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAbFAf-FZ-LUw_Cbf6zice4xBmGSNq0jGo",
  authDomain: "panel-admin-44f87.firebaseapp.com",
  projectId: "panel-admin-44f87",
  storageBucket: "panel-admin-44f87.firebasestorage.app",
  messagingSenderId: "1016858806145",
  appId: "1:1016858806145:web:49baeb19d7431beb1b4a80",
  measurementId: "G-N422CQJ4FN"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const provider = new GoogleAuthProvider();
export const db = getFirestore(app);
