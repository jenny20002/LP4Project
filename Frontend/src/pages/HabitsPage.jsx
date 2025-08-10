import React, { useState, useEffect } from 'react';
import Habit from '../components/Habit';
import SearchBar from '../components/SearchBar';
import HabitForm from '../components/HabitForm';
import HabitList from '../components/HabitList';
import Footer from '../components/Footer';
import { motion } from 'framer-motion';
import { auth } from '../firebase';
import axios from 'axios';
import MoodModal from '../components/MoodModal';
import { useTranslation } from 'react-i18next';
import CategoryManager from '../components/CategoryManager';

export default function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [habitToEdit, setHabitToEdit] = useState(null);
  const [showMoodModal, setShowMoodModal] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    fetchHabits({});
     checkMood();
  }, []);

  const fetchHabits = async (filters) => {
    const user = auth.currentUser;
    if (!user) return;
    const token = await user.getIdToken();

    const params = new URLSearchParams();
    if (filters.search) params.append('search', filters.search);
    if (filters.categories && filters.categories.length > 0) {
  filters.categories.forEach(cat => params.append('categories', cat));
}
    if (filters.frequency) params.append('frequency', filters.frequency);

    const res = await axios.get(
      `http://localhost:5000/api/habits?${params.toString()}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    setHabits(res.data);
  };


  // Verificar si ya se registró el estado de ánimo hoy
  const checkMood = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await axios.get("http://localhost:5000/api/moods", {
        headers: { Authorization: `Bearer ${token}` }
      });
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const already = res.data.data.some(mood => {
        const moodDate = new Date(mood.date);
        moodDate.setHours(0, 0, 0, 0);
        return moodDate.getTime() === today.getTime();
      });
      setShowMoodModal(!already);
    } catch {
      setShowMoodModal(true); // Si hay error, igual mostramos
    }
  };

  const handleAddHabit = (habit) => {
    setHabits([...habits, habit]);
  };

  const handleUpdateHabit = (updatedHabit) => {
    setHabits(habits.map((h) => (h._id === updatedHabit._id ? updatedHabit : h)));
  };

  const handleDeleteHabit = async (habit) => {
    const user = auth.currentUser;
    const token = await user.getIdToken();

    await axios.delete(`http://localhost:5000/api/habits/${habit._id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    setHabits(habits.filter((h) => h._id !== habit._id));
  };

  return (
    <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 min-h-screen flex flex-col">
      <MoodModal
      open={showMoodModal}
      onClose={() => {}} // puedes dejarlo vacío si quieres forzar el registro diario
      onSuccess={() => setShowMoodModal(false)}
    />
      <Habit />
      <motion.div
        className="px-6 py-10 max-w-[900px] mx-auto flex-grow"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -50 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
      >
        <h1 className="text-[28px] font-bold mb-5 text-indigo-600 dark:text-indigo-400">
          {t('yourHabits')}
        </h1>

        <SearchBar onSearch={fetchHabits} onClear={() => fetchHabits({})} />


        <CategoryManager onSelect={(cat) => fetchHabits({ category: cat })} />
        
        <HabitForm
          onAddHabit={handleAddHabit}
          onUpdateHabit={handleUpdateHabit}
          habitToEdit={habitToEdit}
          setHabitToEdit={setHabitToEdit}
        />

        <HabitList
          habits={habits}
          onEditHabit={setHabitToEdit}
          onDeleteHabit={handleDeleteHabit}
        />
      </motion.div>
          
      <Footer />
    </div>
  );
}