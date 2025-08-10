// src/components/Hero.jsx
import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { auth } from '../firebase'
import { useTranslation } from 'react-i18next'

export default function Hero({ onLoginClick, onRegisterClick }) {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const { t } = useTranslation()

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser)
    })
    return () => unsubscribe()
  }, [])

  const handleStartClick = () => {
    if (user) {
      navigate('/habits')
    } else {
      onLoginClick?.()
    }
  }

  const handleRegisterClick = () => {
    onRegisterClick?.()
  }

  return (
    <motion.section
      className="relative w-screen h-screen overflow-hidden flex items-center justify-center"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
    >
      {/* 🎥 Fondo de video en toda la pantalla */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover z-0 brightness-90"
      >
        <source src="/videos/hero-background.mp4" type="video/mp4" />
        Tu navegador no soporta video HTML5.
      </video>

      {/* Overlay oscuro */}
      <div className="absolute inset-0 bg-black/30 z-10 pointer-events-none" />

      {/* Contenido centrado */}
      <div className="relative z-20 w-full max-w-7xl mx-auto px-6 py-16 flex flex-col md:flex-row items-center justify-between gap-10">
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-[2.5rem] md:text-[3rem] font-extrabold leading-snug text-white mb-4" style={{ whiteSpace: 'pre-line' }}>
            {t('heroTitle')}
          </h1>
          <p className="text-gray-200 text-lg mb-8 max-w-md mx-auto md:mx-0">
            {t('heroSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <button
              onClick={handleStartClick}
              className="bg-emerald-600 text-white rounded-lg px-6 py-3 font-semibold text-[0.95rem] hover:bg-emerald-700 transition-colors"
            >
              {t('heroStartBtn')}
            </button>

            <button
              onClick={handleRegisterClick}
              className="bg-white border border-emerald-600 text-emerald-600 rounded-lg px-6 py-3 font-semibold text-[0.95rem] hover:bg-gray-100 transition-colors"
            >
              {t('heroRegisterBtn')}
            </button>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
