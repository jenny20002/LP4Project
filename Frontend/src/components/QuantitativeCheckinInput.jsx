// components/QuantitativeCheckinInput.jsx
import { useState } from 'react';
import { motion } from 'framer-motion';

export default function QuantitativeCheckinInput({ goal, unit, onSubmit, lastValue, loading }) {
  const [value, setValue] = useState(lastValue || '');

  return (
    <motion.form
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2"
      onSubmit={e => {
        e.preventDefault();
        if (value !== '' && !isNaN(Number(value))) onSubmit(Number(value));
      }}
    >
      <input
        type="number"
        className="w-20 px-2 py-1 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-xs"
        placeholder={`0 / ${goal}`}
        min={0}
        max={goal}
        step="any"
        value={value}
        onChange={e => setValue(e.target.value)}
        disabled={loading}
      />
      <span className="text-xs text-gray-700 dark:text-gray-300">{unit}</span>
      <button
        type="submit"
        disabled={loading || value === '' || isNaN(Number(value))}
        className={`bg-indigo-600 text-white px-3 py-1 rounded text-xs font-semibold hover:bg-emerald-600 transition-all ${loading ? 'opacity-60 cursor-wait' : ''}`}
      >
        {loading ? '...' : 'Registrar'}
      </button>
    </motion.form>
  );
}
