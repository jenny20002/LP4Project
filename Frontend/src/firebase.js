import { initializeApp } from 'firebase/app'; 
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = { 
    apiKey: "AIzaSyAx8AQl62ihh-j9Bi49QQ0x1BnMYd8N_mA",
  authDomain: "nopeapi-1533e.firebaseapp.com",
  projectId: "nopeapi-1533e",
  storageBucket: "nopeapi-1533e.firebasestorage.com",
  messagingSenderId: "935069250067",
  appId: "1:935069250067:web:3cc21d0b4a2d11ff95c5e6",
  measurementId: "G-H9NZ1MFVMN"};

// Inicializar Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app); // ← Para usar en LoginModal
const googleProvider = new GoogleAuthProvider(); // ← Para login con Google
const analytics = getAnalytics(app);

// Exportar para usar en otros componentes
export { auth, googleProvider };