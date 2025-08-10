import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth, googleProvider } from '../firebase';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function LoginModal({ switchModal }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [alertMessages, setAlertMessages] = useState([]); // array para toasts
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();

  

  const addAlert = (message) => {
    const id = Date.now();
    setAlertMessages((prev) => [...prev, { id, message }]);

    // Auto cerrar después de 4 segundos
    setTimeout(() => {
      setAlertMessages((prev) => prev.filter((msg) => msg.id !== id));
    }, 4000);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const { uid, email: userEmail } = userCredential.user;

      const token = await userCredential.user.getIdToken();
      localStorage.setItem("token", token);

      const response = await axios.get(`http://localhost:5000/api/users?uid=${uid}`);
      if (response.data.data.length === 0) {
        await axios.post('http://localhost:5000/api/users', { uid, email: userEmail });
        addAlert('✅ Sesión iniciada y usuario guardado en MongoDB');
      } else {
        addAlert('✅ Sesión iniciada exitosamente');
      }
      
       // --- OBTENER PERFIL AUTENTICADO Y CAMBIAR IDIOMA ---
    const meRes = await axios.get('http://localhost:5000/api/users/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (meRes.data && meRes.data.lang) {
      i18n.changeLanguage(meRes.data.lang); // Esto hace el cambio real en caliente
    }

      setTimeout(() => {
        navigate('/habits');
      }, 1600);
    } catch (err) {
      console.error(err);
      addAlert('❌ Error al iniciar sesión. Verifica tus datos.');
    }
  };

  const handleGoogleLogin = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const { uid, email } = result.user;

      const token = await result.user.getIdToken();
      localStorage.setItem("token", token);

      const response = await axios.get(`http://localhost:5000/api/users?uid=${uid}`);
      if (response.data.data.length === 0) {
        await axios.post('http://localhost:5000/api/users', { uid, email });
        addAlert('✅ Google Sign-In exitoso y usuario guardado en MongoDB');
      } else {
        addAlert('✅ Sesión iniciada exitosamente');
      }

      setTimeout(() => {
        navigate('/habits');
      }, 1600);
    } catch (err) {
      console.error(err);
      addAlert('❌ Error con Google Sign-In');
    }
  };

  const Toast = ({ id, message }) => {
    const isSuccess = message.startsWith('✅');

    return (
      <motion.div
        initial={{ x: 100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 100, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`mb-3 p-4 rounded-lg shadow-xl text-sm font-medium w-72
        ${isSuccess
            ? 'bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100'
            : 'bg-red-100 text-red-800 dark:bg-red-800 dark:text-red-100'}
        `}
      >
        <div className="flex justify-between items-start gap-2">
          <p className="flex-1">{message}</p>
          {!isSuccess && (
            <button
              onClick={() =>
                setAlertMessages((prev) => prev.filter((msg) => msg.id !== id))
              }
              className="ml-2 text-lg font-bold leading-none"
            >
              ×
            </button>
          )}
        </div>
      </motion.div>
    );
  };

  return (
    <>
      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2">
        <AnimatePresence>
          {alertMessages.map((alert) => (
            <Toast key={alert.id} id={alert.id} message={alert.message} />
          ))}
        </AnimatePresence>
      </div>

      <motion.section
        className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded-2xl shadow-xl p-8 w-full max-w-lg max-h-[90vh] text-center overflow-y-auto scrollbar-hide mx-auto mt-10"
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -50 }}
        transition={{ type: 'spring', stiffness: 500, damping: 35 }}
      >
        <img
          src="/2025.jpeg"
          alt="Decorativo Habitos"
          className="w-[140px] h-auto mb-4 mx-auto"
        />

        <h2 className="mb-4 font-bold text-xl">{t('login')}</h2>

        <form className="flex flex-col gap-4 text-left" onSubmit={handleLogin}>
          <input
            type="email"
            placeholder={t('email')}
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-emerald-600"
          />

          <input
            type="password"
            placeholder={t('password')}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-10 py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-900 text-gray-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-emerald-600"
          />

          <div className="flex justify-between items-center text-sm text-gray-700 dark:text-gray-300 gap-4 flex-wrap">
            <label className="flex items-center gap-1">
              <input type="checkbox" />
              {t('showPassword')}
            </label>
            <a href="#" className="text-blue-600 dark:text-blue-400 underline">{t('forgotPassword')}</a>
          </div>

          <button type="submit" className="bg-emerald-700 text-white rounded-lg py-3 font-semibold hover:bg-emerald-800">
            {t('login')}
          </button>
        </form>

        <p className="my-4 text-xs text-gray-500 dark:text-gray-400 text-center">{t('orSignInWith')}</p>

        <div className="flex flex-col gap-3 mt-3">
          <button onClick={handleGoogleLogin} className="flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 w-full">
            <img src="https://cdn-icons-png.flaticon.com/512/281/281764.png" alt="Google" className="w-5 h-5" />
            {t('signInWithGoogle')}
          </button>
          <button className="flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 rounded-lg py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 w-full">
            <img src="https://cdn-icons-png.flaticon.com/512/733/733547.png" alt="Facebook" className="w-5 h-5" />
            {t('signInWithFacebook')}
          </button>
        </div>

        <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
          {t('noAccount')}{' '}
          <a href="#" className="text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-500"
            onClick={(e) => {
              e.preventDefault();
              switchModal();
            }}>
            {t('register')}
          </a>
        </p>
      </motion.section>
    </>
  );
}
