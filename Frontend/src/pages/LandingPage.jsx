// src/pages/LandingPage.jsx
import React, { useState } from 'react';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import LoginModal from '../components/LoginModal';
import RegisterModal from '../components/RegisterModal';
import Footer from '../components/Footer';
import { AnimatePresence, motion } from 'framer-motion';
import LandingBackground from '../components/LandingBackground';
import Features from '../components/Features';
import HowItWorks from '../components/HowItWorks';

export default function LandingPage() {
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const handleSwitchToRegister = () => {
    setShowLogin(false);
    setShowRegister(true);
  };

  const handleSwitchToLogin = () => {
    setShowRegister(false);
    setShowLogin(true);
  };

  const handleLoginClick = () => {
    setShowLogin(true);
    setShowRegister(false);
  };

  const handleCloseModal = () => {
    setShowLogin(false);
    setShowRegister(false);
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <LandingBackground />
      <Navbar onLoginClick={handleLoginClick} />

<div className="w-screen h-screen overflow-hidden">
  <Hero
    onLoginClick={handleLoginClick}
    onRegisterClick={handleSwitchToRegister}
  />
</div>


      <Features />
      <HowItWorks />

      <AnimatePresence>
        {(showLogin || showRegister) && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex justify-center items-center z-[100]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0" onClick={handleCloseModal} />
            <div className="relative z-10">
              {showLogin && <LoginModal switchModal={handleSwitchToRegister} />}
              {showRegister && <RegisterModal switchModal={handleSwitchToLogin} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
