import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyAx8AQl62ihh-j9Bi49QQ0x1BnMYd8N_mA",
  authDomain: "nopeapi-1533e.firebaseapp.com",
  projectId: "nopeapi-1533e",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

async function getIdToken() {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      'vanessaramirez1813@gmail.com',
      'vanessa2004'
    );
    const idToken = await userCredential.user.getIdToken();
    console.log('ID TOKEN:', idToken);
  } catch (err) {
    console.error(err);
  }
}

getIdToken();