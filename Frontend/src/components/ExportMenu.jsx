// src/components/ExportMenu.jsx
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';
import { auth } from '../firebase';
import { toast } from 'react-toastify';

export default function ExportMenu() {
  const [exporting, setExporting] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const { t, i18n } = useTranslation();

  const handleExport = async (format) => {
    try {
      setExporting(true);
      const user = auth.currentUser;
      const token = await user.getIdToken();

      const response = await fetch(`http://localhost:5000/api/export?format=${format}`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Error al exportar');

      const blob = await response.blob();
      const filename = response.headers.get('Content-Disposition')?.split('filename="')[1]?.replace('"', '') || `export.${format}`;

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();

      toast.success(`✅ Exportación en formato ${format.toUpperCase()} completada`);
    } catch (err) {
      console.error('❌ Error exportando datos:', err);
      toast.error('Error al exportar historial');
    } finally {
      setExporting(false);
      setShowOptions(false);
    }
  };

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-cyan-600">📘</span>
        <span className="text-sm">{t('exportHistory')}</span>
      </div>
      <div className="relative inline-block text-left">
        <button
          className="border border-gray-500 text-sm px-2 py-1 rounded"
          disabled={exporting}
          onClick={() => setShowOptions(!showOptions)}
        >
           {exporting ? t('exporting') : t('exportDropdown')}
        </button>
        {showOptions && (
          <div className="absolute right-0 mt-1 w-24 bg-white dark:bg-gray-800 rounded shadow z-50">
            <button onClick={() => handleExport('json')} className="block w-full px-3 py-1 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">{t('json')}</button>
            <button onClick={() => handleExport('csv')} className="block w-full px-3 py-1 text-sm hover:bg-gray-100 dark:hover:bg-gray-700">{t('csv')}</button>
          </div>
        )}
      </div>
    </div>
  );
}
