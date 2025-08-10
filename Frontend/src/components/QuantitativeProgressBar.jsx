// components/QuantitativeProgressBar.jsx
import { useSpring, animated } from '@react-spring/web';
import { motion } from 'framer-motion';

export default function QuantitativeProgressBar({ value, goal, unit, achieved }) {
  const percent = goal ? Math.min(100, Math.round((value / goal) * 100)) : 0;

  // Animación del ancho de la barra
  const barStyles = useSpring({
    width: `${percent}%`,
    config: { tension: 220, friction: 24 },
  });

  // Animación del número del porcentaje
  return (
    <div className="relative w-full min-w-[160px] max-w-[260px]">
      <div className="w-full h-5 bg-gray-200 dark:bg-gray-700 rounded-full shadow-inner overflow-hidden">
        <animated.div
          style={barStyles}
          className={`h-5 rounded-full bg-gradient-to-r from-indigo-400 via-emerald-400 to-emerald-600 shadow-lg transition-all duration-500 flex items-center`}
        >
          {percent > 8 && (
            <motion.span
              key={percent}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: "spring", stiffness: 200, damping: 24 }}
              className="ml-2 text-xs font-semibold text-white"
            >
              {percent}%
            </motion.span>
          )}
        </animated.div>
      </div>
      <div className="absolute right-0 top-0 h-5 flex items-center text-xs font-medium px-2 select-none">
        <span className="text-gray-700 dark:text-gray-200">
          {value} / {goal} {unit}
        </span>
        {achieved && (
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 10 }}
            className="ml-2"
            title="¡Objetivo alcanzado!"
          >
            🎉
          </motion.span>
        )}
      </div>
    </div>
  );
}
