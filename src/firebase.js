import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDP5pd8GfNSQYs0CwbaUbV0YI4fJtZm8Os",
  authDomain: "financial-ai-app-b519e.firebaseapp.com",
  projectId: "financial-ai-app-b519e",
  storageBucket: "financial-ai-app-b519e.firebasestorage.app",
  messagingSenderId: "679548361747",
  appId: "1:679548361747:web:f310559cabb3826639b3e6",
  measurementId: "G-PT9QMS0QTP"

};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };