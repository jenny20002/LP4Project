import React, { useState, useEffect } from 'react';
import Select from "react-select";
import axios from 'axios';
import { auth } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Clock, CalendarDays, Mail, BellRing } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export default function HabitForm({ onAddHabit, onUpdateHabit, habitToEdit, setHabitToEdit }) {
  const [showModal, setShowModal] = useState(false);

  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);

  const [name, setName] = useState('');
  const [frequency, setFrequency] = useState('');
  const [category, setCategory] = useState('');
  const [reminderTime, setReminderTime] = useState('');
  const [reminderChannel, setReminderChannel] = useState([]);
  const [reminderDays, setReminderDays] = useState([]);
  const [goal, setGoal] = useState('');         // <---- NEW
  const [goalUnit, setGoalUnit] = useState(''); // <---- NEW

  const [toast, setToast] = useState(null);
  const { t } = useTranslation();

  const weekdays = [
    t('monday', 'Monday'), t('tuesday', 'Tuesday'), t('wednesday', 'Wednesday'),
    t('thursday', 'Thursday'), t('friday', 'Friday'), t('saturday', 'Saturday'), t('sunday', 'Sunday')
  ];

  useEffect(() => {
    fetchCategories();
    if (habitToEdit) {
      setName(habitToEdit.title);
      if (habitToEdit.reason && !habitToEdit.category) {
        setCategory(habitToEdit.reason);
      } else {
        setCategory(habitToEdit.category || '');
      }
      setFrequency(habitToEdit.frequency || '');
      setReminderChannel(habitToEdit.reminderChannel || []);
      setReminderDays(habitToEdit.reminderDays || []);
      if (habitToEdit.reminderTime) {
        const date = new Date(habitToEdit.reminderTime);
        const hh = String(date.getHours()).padStart(2, '0');
        const mm = String(date.getMinutes()).padStart(2, '0');
        setReminderTime(`${hh}:${mm}`);
      } else {
        setReminderTime('');
      }
      setSelectedCategories(habitToEdit.categories || []);
      setGoal(habitToEdit.goal || '');          // <--- Para editar meta
      setGoalUnit(habitToEdit.goalUnit || '');  // <--- Para editar unidad
      setShowModal(true);
    }
  }, [habitToEdit]);

  const fetchCategories = async () => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();
    const { data } = await axios.get("http://localhost:5000/api/categories", {
      headers: { Authorization: `Bearer ${token}` }
    });
    setCategories(data);
  };

  const showToast = (message) => {
    const id = Date.now();
    setToast({ id, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleReminderChannel = (channel) => {
    setReminderChannel(prev => prev.includes(channel) ? prev.filter(c => c !== channel) : [...prev, channel]);
  };

  const handleReminderDay = (day) => {
    setReminderDays(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !frequency || selectedCategories.length === 0) {
      showToast(t('fillAllFields'));
      return;
    }
    // Validar objetivo numérico si se puso algo
    if (goal && (!Number(goal) || Number(goal) < 1)) {
      showToast('La meta debe ser un número mayor a cero.');
      return;
    }

    const user = auth.currentUser;
    const token = await user.getIdToken();

    const habitData = {
      title: name,
      frequency,
      categories: selectedCategories,
      goal: goal ? Number(goal) : null,          // <---- Nuevo campo
      goalUnit: goalUnit || '',                  // <---- Nuevo campo
    };

    const sourceSuggestionId = habitToEdit && !habitToEdit.createdAt ? habitToEdit._id : undefined;

    try {
      let savedHabit;
      if (habitToEdit && habitToEdit._id && habitToEdit.createdAt) {
        // Editar hábito existente
        const res = await axios.put(
          `http://localhost:5000/api/habits/${habitToEdit._id}`,
          habitData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        savedHabit = res.data;
        if (onUpdateHabit) onUpdateHabit(savedHabit);
        showToast(t('habitUpdated'));
      } else {
        // Crear nuevo hábito
        const res = await axios.post(
          'http://localhost:5000/api/habits',
          {
            ...habitData,
            sourceSuggestionId,
          },
          { headers: { Authorization: `Bearer ${token}` } }
        );
        savedHabit = res.data;
        if (onAddHabit) onAddHabit(savedHabit);
        showToast(t('habitSaved'));
      }

      // Guardar recordatorio si se configuró
      if (reminderTime || reminderChannel.length > 0) {
        const now = new Date();
        const [hours, minutes] = reminderTime.split(':');
        now.setHours(parseInt(hours));
        now.setMinutes(parseInt(minutes));
        now.setSeconds(0);
        now.setMilliseconds(0);

        const fullReminderTime = now.toISOString();

        const reminderPayload = {
          reminderTime: fullReminderTime,
          reminderChannel,
          reminderDays: frequency === 'Semanal' ? reminderDays : [],
        };

        await axios.put(
          `http://localhost:5000/habits/${savedHabit._id}/reminder`,
          reminderPayload,
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      // 🧼 Limpiar estado
      setName('');
      setFrequency('');
      setCategory('');
      setSelectedCategories([]);
      setReminderTime('');
      setReminderChannel([]);
      setReminderDays([]);
      setGoal('');           // <--- Limpiar goal
      setGoalUnit('');       // <--- Limpiar unidad
      setShowModal(false);
      setHabitToEdit(null);
    } catch (err) {
      console.error(err.response?.data || err.message);
      showToast(t('errorSaving'));
    }
  };

  return (
    <>
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end space-y-2">
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              initial={{ x: 100, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 100, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              className="mb-3 p-4 rounded-lg shadow-xl text-sm font-medium w-72 bg-white dark:bg-gray-800 text-gray-800 dark:text-white"
            >
              {toast.message}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={() => setShowModal(true)}
        className="mb-5 px-3 py-2 bg-indigo-600 text-white rounded cursor-pointer"
      >
        {t('createHabit')}
      </button>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[1000]">
          <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white p-8 rounded-lg w-full max-w-md">
            <h2 className="mb-5 text-xl font-bold">
              {habitToEdit ? t('editHabit') : t('newHabit')}
            </h2>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder={t('habitTitle')}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded"
              />
              <select
                value={frequency}
                onChange={(e) => setFrequency(e.target.value)}
                className="w-full mb-3 px-3 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded"
              >
                <option value="" disabled>{t('selectFrequency')}</option>
                <option value="Diario">{t('daily')}</option>
                <option value="Semanal">{t('weekly')}</option>
              </select>

              {/* --- SELECT MULTI DE CATEGORIAS (react-select) --- */}
              <div className="mb-5">
                <label className="block text-sm font-medium mb-1 text-gray-900 dark:text-gray-100">
                  {t('categories')}
                </label>
                <Select
                  isMulti
                  options={categories.map((cat) => ({
                    value: cat.name,
                    label: (
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        ></span>
                        {cat.name}
                      </div>
                    ),
                    color: cat.color,
                  }))}
                  value={selectedCategories.map((catName) => {
                    const cat = categories.find((c) => c.name === catName);
                    return (
                      cat
                        ? {
                          value: cat.name,
                          label: (
                            <div className="flex items-center gap-2">
                              <span
                                className="inline-block w-3 h-3 rounded-full"
                                style={{ backgroundColor: cat.color }}
                              ></span>
                              {cat.name}
                            </div>
                          ),
                          color: cat.color,
                        }
                        : null
                    );
                  }).filter(Boolean)}
                  onChange={(selected) =>
                    setSelectedCategories(selected ? selected.map((opt) => opt.value) : [])
                  }
                  className="react-select-container"
                  classNamePrefix="react-select"
                  placeholder={t('selectCategory')}
                  noOptionsMessage={() => t('noCategories')}
                  theme={(theme) => ({
                    ...theme,
                    borderRadius: 6,
                    colors: {
                      ...theme.colors,
                      primary25: "#ede9fe",
                      primary: "#6366f1",
                      neutral0: "#fff",
                      neutral80: "#1e293b"
                    },
                  })}
                />
              </div>
              {/* --------------------------------------------------- */}

              {/* --- OBJETIVO CUANTITATIVO (HU-19) --- */}
              <div className="flex gap-2 mb-5">
                <input
                  type="number"
                  min={1}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="Meta numérica (ej. 2000)"
                  value={goal}
                  onChange={e => setGoal(e.target.value)}
                />
                <input
                  type="text"
                  maxLength={20}
                  className="w-28 px-3 py-2 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  placeholder="Unidad (ml, pasos, etc.)"
                  value={goalUnit}
                  onChange={e => setGoalUnit(e.target.value)}
                />
              </div>
              {/* ------------------------------------- */}

              <div className="border border-gray-300 dark:border-gray-600 rounded p-4 mb-4">
                <div className="flex items-center gap-2 font-semibold mb-2">
                  <Bell className="text-yellow-500" size={18} /> {t('reminder')}
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <Clock className="text-blue-500" size={16} />
                  <label className="text-sm">{t('hour')}</label>
                  <input
                    type="time"
                    value={reminderTime}
                    onChange={(e) => setReminderTime(e.target.value)}
                    className="ml-auto px-2 py-1 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded"
                  />
                </div>
                {frequency === 'Semanal' && (
                  <>
                    <div className="flex items-center gap-2 mb-2">
                      <CalendarDays className="text-green-600" size={16} />
                      <label className="text-sm">{t('dayWeekly')}</label>
                    </div>
                    <div className="grid grid-cols-4 gap-2 mb-3">
                      {weekdays.map(day => (
                        <label key={day} className="text-sm flex items-center gap-1">
                          <input
                            type="checkbox"
                            checked={reminderDays.includes(day)}
                            onChange={() => handleReminderDay(day)}
                          />
                          {day.slice(0, 3)}
                        </label>
                      ))}
                    </div>
                  </>
                )}
                <div className="flex flex-col gap-1">
                  <label className="flex items-center gap-2 text-sm">
                    <Mail className="text-red-500" size={16} />
                    <input
                      type="checkbox"
                      checked={reminderChannel.includes('email')}
                      onChange={() => handleReminderChannel('email')}
                    />
                    {t('emailReminder')}
                  </label>
                  <label className="flex items-center gap-2 text-sm">
                    <BellRing className="text-indigo-600" size={16} />
                    <input
                      type="checkbox"
                      checked={reminderChannel.includes('inapp')}
                      onChange={() => handleReminderChannel('inapp')}
                    />
                    {t('inappReminder')}
                  </label>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setHabitToEdit(null);
                  }}
                  className="mr-2 px-3 py-2 bg-gray-300 dark:bg-gray-700 text-gray-800 dark:text-white rounded cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-3 py-2 bg-indigo-600 text-white rounded cursor-pointer"
                >
                  {t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
