// src/components/AdminSchedule/slots.js
const minutesFromTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const timeFromMinutes = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

export { minutesFromTime, timeFromMinutes };

// ключ дня в локальном времени: yyyy-mm-dd
export const dateKeyOf = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

// величина слота: по умолчанию 10 минут, выбирается админом в интерфейсе
const DEFAULT_SLOT_STEP_MIN = 10;

export const getSlotStep = () => {
  const saved = Number(localStorage.getItem('slotStep'));
  return [5, 10, 15, 20, 30].includes(saved) ? saved : DEFAULT_SLOT_STEP_MIN;
};

export const setSlotStep = (step) => {
  localStorage.setItem('slotStep', String(step));
};

// варианты для селектора в «Моем расписании»
export const SLOT_STEP_MINUTES = [5, 10, 15, 20, 30];

/*
  Сетка дня: свободное время нарезается с шагом step минут,
  занятые брони — цельные блоки «занятие + перерыв»
  (перерыв не добавляется после занятия, заканчивающегося ровно в конце дня).
  Возвращает сегменты: { time, start, end, busyBooking, isBreakTail }.
*/
export const buildSlots = (
  dateKey,
  workingDay,
  dayBookings,
  step = getSlotStep(),
) => {
  if (!dateKey) return [];
  if (workingDay && workingDay.is_working === false) return [];

  const start = minutesFromTime(workingDay?.start_time || '09:00');
  const end = minutesFromTime(workingDay?.end_time || '18:00');
  const breakMin = Number(workingDay?.break_minutes || 0);

  const intervals = dayBookings.map((b) => {
    const d = new Date(b.scheduled_at);
    const lessonStart = d.getHours() * 60 + d.getMinutes();
    const lessonEnd = lessonStart + Number(b.duration_minutes || 60);
    return {
      booking: b,
      start: lessonStart,
      end: Math.min(lessonEnd + breakMin, end),
      lessonEnd,
    };
  });

  const segments = [];
  let t = start;
  while (t < end) {
    const iv = intervals.find((i) => i.start < t + step && i.end > t);
    if (iv) {
      segments.push({
        time: timeFromMinutes(iv.start),
        start: iv.start,
        end: iv.end,
        busyBooking: iv.booking,
        isBreakTail: iv.end > iv.lessonEnd,
      });
      t = iv.end;
    } else {
      segments.push({
        time: timeFromMinutes(t),
        start: t,
        end: t + step,
        busyBooking: null,
      });
      t += step;
    }
  }
  return segments;
};
