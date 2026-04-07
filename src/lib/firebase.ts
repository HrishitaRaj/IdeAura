import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAOvoKzRSoJRGm_piKyMlMjspe4S80uxG0",
  authDomain: "ideaura-5c62b.firebaseapp.com",
  projectId: "ideaura-5c62b",
  storageBucket: "ideaura-5c62b.firebasestorage.app",
  messagingSenderId: "130955147499",
  appId: "1:130955147499:web:26283cb5305045146ae6ae"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);