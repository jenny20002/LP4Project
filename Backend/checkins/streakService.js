
import { differenceInCalendarDays, isSameDay } from 'date-fns';

export function calculateStreaks(dates) {
  if (!dates.length) return { current: 0, best: 0 };

  const sorted = [...dates].sort((a, b) => b - a);
  let current = 1;
  let best = 1;
  let temp = 1;

  for (let i = 1; i < sorted.length; i++) {
    const diff = differenceInCalendarDays(sorted[i - 1], sorted[i]);
    if (diff === 1) {
      temp++;
      if (i === 1) current = temp;
    } else if (diff > 1) {
      temp = 1;
    }
    if (temp > best) best = temp;
  }

  const today = new Date();
  if (!isSameDay(today, sorted[0])) current = 0;

  return { current, best };
}