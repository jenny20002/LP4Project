import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useTranslation } from 'react-i18next';

export default function RegisterModal({ switchModal }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [alertMessages, setAlertMessages] = useState([]);
  const navigate = useNavigate();
  const { t } = useTranslation();

  const addAlert = (message) => {
    const id = Date.now();
    setAlertMessages((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setAlertMessages((prev) => prev.filter((msg) => msg.id !== id));
    }, 4000);
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (password !== confirm) {
      addAlert(t('passwordsNoMatch'));
      return;
    }

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const { uid, email: userEmail } = userCredential.user;

      // 👇 NUEVO: guardar el token en localStorage
      const token = await userCredential.user.getIdToken();
      localStorage.setItem('token', token);

      await axios.post('http://localhost:5000/api/users', { uid, email: userEmail });

      addAlert(t('registerSuccess'));

      setTimeout(() => {
        navigate('/habits');
      }, 1600);
    } catch (err) {
      addAlert(t('registerError'));
    }
  };

  const Toast = ({ message }) => {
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
        <p>{message}</p>
      </motion.div>
    );
  };

  return (
    <>
      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2">
        <AnimatePresence>
          {alertMessages.map((alert) => (
            <Toast key={alert.id} message={alert.message} />
          ))}
        </AnimatePresence>
      </div>

      <motion.section
        className="bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-2xl shadow-xl p-8 w-full max-w-lg text-center overflow-hidden mx-auto mt-10"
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

        <h2 className="mb-4 font-bold text-xl">{t('registerTitle')}</h2>

        <form className="flex flex-col gap-4 text-left" onSubmit={handleRegister}>
          <input
            type="email"
            placeholder="Correo electrónico"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-10 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-emerald-600"
          />
          <input
            type="password"
            placeholder="Contraseña"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-10 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-emerald-600"
          />
          <input
            type="password"
            placeholder="Confirmar contraseña"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full px-10 py-3 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-sm rounded-lg text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-emerald-600"
          />

          <button
            type="submit"
            className="bg-emerald-700 text-white rounded-lg py-3 font-semibold hover:bg-emerald-800 transition"
          >
            {t('registerBtn')}
          </button>
        </form>

        <p className="mt-4 text-sm text-gray-600 dark:text-gray-300">
           {t('alreadyAccount')}{' '}
          <a
            href="#"
            className="text-blue-600 dark:text-blue-400 underline hover:text-blue-800 dark:hover:text-blue-500"
            onClick={(e) => {
              e.preventDefault();
              switchModal();
            }}
          >
            {t('loginHere')}
          </a>
        </p>
      </motion.section>
    </>
  );
}
