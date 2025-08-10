import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import axios from 'axios';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import 'react-toastify/dist/ReactToastify.css';

const GoogleCallback = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (!code) {
      toast.error(t('googleNoCode'));
      console.warn('[GoogleCallback] ' + t('googleNoCode'));
      return;
    }

    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (!user) {
        console.log('[GoogleCallback] ' + t('googleWaitingUser'));
        return;
      }
      try {
        const token = await user.getIdToken();
        console.log('[GoogleCallback] ' + t('googleSendingCode'));

        const res = await axios.post(
          'http://localhost:5000/integrations/google/callback',
          { code },
          { headers: { Authorization: `Bearer ${token}` } }
        );

        console.log('[GoogleCallback] ' + t('googleConnected'), res.data);
        toast.success(t('googleConnected'));
        navigate('/habits');
      } catch (error) {
        console.error('[GoogleCallback] ' + t('googleConnectError') + ':', error.response?.data || error.message);
        toast.error(error.response?.data?.error || t('googleConnectError'));
      }
    });

    return () => unsubscribe();
  }, [navigate, t]);

  return (
    <div className="flex flex-col items-center justify-center h-screen text-lg font-semibold text-gray-700">
      <p>{t('googleConnecting')}</p>
    </div>
  );
};

export default GoogleCallback;
