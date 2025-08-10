import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { auth } from '../firebase'
import { signOut, onAuthStateChanged } from 'firebase/auth'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function Navbar({ onLoginClick }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { t } = useTranslation()

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [])

  const handleAuthAction = async () => {
    if (user) {
      await signOut(auth)
      navigate('/') // Redirige al inicio después de cerrar sesión
    } else {
      if (onLoginClick) {
        onLoginClick() // Muestra el LoginModal desde LandingPage
      } else {
        console.warn('onLoginClick no está definido')
      }
    }
  }

  return (
    <motion.header
      className="sticky top-0 z-50 bg-white dark:bg-gray-900 text-gray-800 dark:text-white flex justify-between items-center px-8 py-4 shadow-md"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 font-bold text-lg">
        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3" width="20" height="20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span>Habit Wise</span>
      </div>

      {/* Botón de login/logout */}
      <div className="flex items-center gap-4">
        {loading ? (
          <button disabled className="bg-gray-400 text-white px-4 py-2 rounded-md">
            Cargando...
          </button>
        ) : (
          <button
            onClick={handleAuthAction}
            className={`px-4 py-2 rounded-md font-semibold transition ${
              user ? 'bg-red-600 hover:bg-red-700' : 'bg-emerald-700 hover:bg-emerald-800'
            } text-white`}
          >
            {user ? t('logout') : t('login')}
          </button>
        )}
      </div>
    </motion.header>
  )
}
