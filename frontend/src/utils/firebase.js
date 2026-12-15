import { initializeApp } from "firebase/app";
import {getAuth , GoogleAuthProvider} from "firebase/auth"

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "hirecheck-fb102.firebaseapp.com",
  projectId: "hirecheck-fb102",
  storageBucket: "hirecheck-fb102.firebasestorage.app",
  messagingSenderId: "488806351697",
  appId: "1:488806351697:web:5df88691fc682f9f648970"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider = new GoogleAuthProvider()

export {auth , provider}