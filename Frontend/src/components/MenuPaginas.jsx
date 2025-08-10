import React, { Fragment, useState, useEffect } from 'react'; 
import { motion } from 'framer-motion'; 
import { Link, useNavigate, useLocation } from 'react-router-dom'; 
import { Menu, Transition } from '@headlessui/react'; 
import { auth } from '../firebase'; 
import useTheme from '../hooks/useTheme';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import 'react-toastify/dist/ReactToastify.css';
import AchievementsModal from '../components/AchievementsModal'; // NUEVO
import { Trophy } from 'lucide-react'; // NUEVO
import ExportMenu from '../components/ExportMenu';

export default function MenuPaginas() { 
  const navigate = useNavigate(); 
  const location = useLocation();
  const currentPath = location.pathname;

  const { theme, toggleTheme } = useTheme(); 
  const [showConfig, setShowConfig] = useState(false);
  const { t, i18n } = useTranslation();
  const [isGoogleConnected, setIsGoogleConnected] = useState(false);
  const [changingLang, setChangingLang] = useState(false);
  const [showAchievements, setShowAchievements] = useState(false);
  const [newUnlocked, setNewUnlocked] = useState(false);

  useEffect(() => {
    const checkGoogleConnection = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      console.log('[Habit.jsx] Revisando usuario conectado:', user, token);

      try {
        const res = await axios.get('http://localhost:5000/api/users/me', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setIsGoogleConnected(!!res.data.googleRefreshToken);
      } catch (err) {
        console.error('Error verificando conexión con Google:', err);
      }
    };

    checkGoogleConnection();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('synced') === 'true') {
      toast.success('✅ Sincronización con Google Calendar completada');
      const newUrl = window.location.origin + window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  const handleLogout = async () => { 
    try { 
      await auth.signOut(); 
      navigate('/'); 
    } catch (error) { 
      console.error('Error al cerrar sesión:', error); 
    } 
  };

  const handleConnectGoogle = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const token = await user.getIdToken();
      const res = await axios.get('http://localhost:5000/integrations/google/connect', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      window.location.href = res.data.url;
    } catch (err) {
      console.error('❌ Error al conectar con Google:', err);
      toast.error('Error al iniciar la conexión con Google Calendar');
    }
  };

  // Manejar cambio de idioma y actualizar en backend si logueado
  const handleLangChange = async (e) => {
    const newLang = e.target.value;

    setChangingLang(true);
    i18n.changeLanguage(newLang);
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        await axios.put(
          "http://localhost:5000/api/users/preferences",
          { lang: newLang },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }
    } catch (err) {}
    setChangingLang(false);
  };

  return ( 
    <motion.header
      className="sticky top-0 z-50 bg-white dark:bg-gray-900 text-gray-800 dark:text-white flex justify-between items-center px-6 py-4 shadow-md"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* Menú hamburguesa */}
      <Menu as="div" className="relative inline-block text-left"> 
        <div> 
          <Menu.Button className="inline-flex justify-center w-full text-sm font-medium text-gray-700 dark:text-white"> 
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"> 
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /> 
            </svg> 
          </Menu.Button> 
        </div>

        <Transition
          as={Fragment}
          enter="transition ease-out duration-100"
          enterFrom="transform opacity-0 scale-95"
          enterTo="transform opacity-100 scale-100"
          leave="transition ease-in duration-75"
          leaveFrom="transform opacity-100 scale-100"
          leaveTo="transform opacity-0 scale-95"
        >
          <Menu.Items className="absolute left-0 mt-2 w-72 origin-top-left rounded-md bg-white dark:bg-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-50 divide-y divide-gray-100 dark:divide-gray-700 p-3">

            {/* Inicio */}
            {currentPath !== '/' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm ${active ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7m-9 2v6m0 0h4m-4 0H9" />
                    </svg>
                    {t('home')}
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Mis Hábitos */}
            {currentPath !== '/habits' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/habits"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm ${active ? 'bg-indigo-100 dark:bg-indigo-800' : ''}`}
                  >
                    <svg className="w-5 h-5 text-indigo-500 dark:text-indigo-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M5 13l4 4L19 7" />
                      <rect x="3" y="3" width="18" height="18" rx="2" />
                    </svg>
                    Mis Hábitos
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Dashboard de Progreso */}
            {currentPath !== '/stats' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/stats"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm ${active ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                  >
                    <svg className="w-5 h-5 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h18M3 9h18M3 15h18M3 21h18" />
                    </svg>
                    {t('dashboard')}
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Sugerencias */}
            {currentPath !== '/suggestions' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/suggestions"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm ${active ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
                  >
                    <svg className="w-5 h-5 text-yellow-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M12 2a7 7 0 017 7c0 2.963-2.305 5.017-3.85 6.543A2.995 2.995 0 0012 20m0 0v2m0-2a2.995 2.995 0 01-3.15-4.457C7.305 14.017 5 11.963 5 9a7 7 0 017-7z"/>
                    </svg>
                    {t('suggestions')}
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Leaderboard */}
            {currentPath !== '/leaderboard' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/leaderboard"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm transition ${active ? 'bg-yellow-100 dark:bg-yellow-800' : ''}`}
                  >
                    <svg className="w-5 h-5 text-yellow-500 dark:text-yellow-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M3 3v4a9 9 0 009 9 9 9 0 009-9V3" />
                      <path d="M16 21a4 4 0 01-8 0" />
                    </svg>
                    Leaderboard
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Amigos */}
            {currentPath !== '/friends' && (
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/friends"
                    className={`flex items-center gap-2 px-2 py-2 rounded text-sm transition ${active ? 'bg-emerald-100 dark:bg-emerald-800' : ''}`}
                  >
                    <svg className="w-5 h-5 text-emerald-700 dark:text-emerald-300" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17 20h5v-2a4 4 0 00-3-3.87" />
                      <path d="M9 20H4v-2a4 4 0 013-3.87" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    Amigos
                  </Link>
                )}
              </Menu.Item>
            )}

            {/* Configuración */}
            <div className="mt-3">
              <button
                onClick={() => setShowConfig(!showConfig)}
                className="flex items-center gap-2 px-2 py-2 text-sm rounded w-full hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M11.25 2.25c.621 0 1.127.506 1.127 1.127v.854c.616.145 1.206.376 1.757.687l.604-.604a1.127 1.127 0 111.593 1.594l-.604.603c.311.551.542 1.141.687 1.757h.854a1.127 1.127 0 110 2.254h-.854a7.493 7.493 0 01-.687 1.757l.604.604a1.127 1.127 0 01-1.593 1.593l-.603-.604a7.493 7.493 0 01-1.757.687v.854a1.127 1.127 0 11-2.254 0v-.854a7.493 7.493 0 01-1.757-.687l-.604.604a1.127 1.127 0 11-1.593-1.593l.604-.604a7.493 7.493 0 01-.687-1.757h-.854a1.127 1.127 0 110-2.254h.854a7.493 7.493 0 01.687-1.757l-.604-.603a1.127 1.127 0 111.593-1.594l.604.604a7.493 7.493 0 011.757-.687v-.854c0-.621.506-1.127 1.127-1.127z"
                  />
                </svg>
                {t('settings')}
              </button>
              {showConfig && (
                <div className="p-4 text-sm space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">🌞 {t('theme')}</div>
                    <button onClick={toggleTheme} className="text-blue-500 font-semibold">
                      {theme === 'dark' ? t('light') : t('dark')}
                    </button>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">🌐 {t('language')}</div>
                    <select
                      value={i18n.language}
                      onChange={handleLangChange}
                      className="bg-transparent border rounded px-2 py-1 dark:border-white"
                      disabled={changingLang}
                    >
                      <option value="es">{t('spanish')}</option>
                      <option value="en">{t('english')}</option>
                    </select>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-red-500">📅</span>
                      <span className="text-sm">{t('syncWithGoogle')}</span>
                    </div>
                    {isGoogleConnected ? (
                      <button disabled className="text-xs text-green-600 font-semibold">{t('connected')}</button>
                    ) : (
                      <button onClick={handleConnectGoogle} className="bg-blue-500 text-white text-xs px-3 py-1 rounded">{t('connect')}</button>
                    )}
                  </div>
                  <ExportMenu />
                </div>
              )}
            </div>

            {/* Cerrar sesión */}
            <div className="mt-3">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={handleLogout}
                    className={`flex items-center gap-2 w-full px-2 py-2 text-left rounded text-sm text-red-600 hover:bg-red-100 dark:hover:bg-red-900 ${
                      active ? 'bg-gray-100 dark:bg-gray-700' : ''
                    }`}
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7" />
                    </svg>
                    {t('logout')}
                  </button>
                )}
              </Menu.Item>
            </div>
          </Menu.Items>
        </Transition>
      </Menu>

      {/* Logo centrado */}
      <div className="absolute left-1/2 transform -translate-x-1/2 flex items-center gap-2 font-bold text-lg">
        <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="white" strokeWidth="3" width="20" height="20">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span>Habit Wise</span>
      </div>

      {/* Ícono de copa lado derecho */}
      <div>
        <button
          className="relative p-2 rounded-full hover:bg-yellow-50 dark:hover:bg-yellow-900 transition"
          onClick={() => setShowAchievements(true)}
          title="Ver logros"
        >
          <Trophy className="w-6 h-6 text-emerald-700 dark:text-emerald-400 drop-shadow" />
          {newUnlocked && (
            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full px-1">¡</span>
          )}
        </button>
        {/* Modal de Logros */}
        <AchievementsModal open={showAchievements} onClose={() => setShowAchievements(false)} newUnlocked={newUnlocked} />
      </div>
    </motion.header>
  ); 
}
