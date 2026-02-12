import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyB4fUDlUfWxim21N3Xxek6HCV6P0vJl1jo",
  authDomain: "vivaha-7fcdd.firebaseapp.com",
  projectId: "vivaha-7fcdd",
  storageBucket: "vivaha-7fcdd.firebasestorage.app",
  messagingSenderId: "116377058757",
  appId: "1:116377058757:web:d0a3f3253807cd7f099fac",
  measurementId: "G-2TY6SGCJ14"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const analytics = getAnalytics(app);
const googleProvider = new GoogleAuthProvider();

export { auth, googleProvider, analytics };
