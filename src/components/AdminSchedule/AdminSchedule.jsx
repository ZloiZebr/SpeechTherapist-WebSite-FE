// src/components/AdminSchedule/AdminSchedule.jsx
import styles from './AdminSchedule.module.css';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminBookings,
  fetchAdminWorkingDays,
  selectAdminBookings,
  selectAdminBookingsStatus,
  selectAdminBookingsError,
  selectAdminWorkingDays,
} from '@/store/slices/booking';
import {
  buildSlots,
  dateKeyOf,
  timeFromMinutes,
  SLOT_STEP_MINUTES,
  getSlotStep,
  setSlotStep,
} from './slots';

const formatDateTime = (iso) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${date} в ${time}`;
};

const formatDateHuman = (dateKey) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

// сегодняшняя дата в локальном времени как yyyy-mm-dd
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

const AdminSchedule = () => {
  const dispatch = useDispatch();

  const bookings = useSelector(selectAdminBookings);
  const status = useSelector(selectAdminBookingsStatus);
  const error = useSelector(selectAdminBookingsError);
  const workingDays = useSelector(selectAdminWorkingDays);

  const [viewDate, setViewDate] = useState(todayKey());
  // шаг слота: сохраняется в localStorage и переиспользуется в панели переноса
  const [slotStep, setSlotStepState] = useState(getSlotStep());

  useEffect(() => {
    dispatch(fetchAdminBookings());
    dispatch(fetchAdminWorkingDays());
  }, [dispatch]);

  const workingDay = useMemo(
    () => workingDays.find((wd) => wd.date === viewDate),
    [workingDays, viewDate],
  );

  // все активные брони на просматриваемую дату — они и «занимают» слоты
  const dayBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          (b.status === 'pending' || b.status === 'confirmed') &&
          dateKeyOf(b.scheduled_at) === viewDate,
      ),
    [bookings, viewDate],
  );

  const slots = useMemo(
    () => buildSlots(viewDate, workingDay, dayBookings, slotStep),
    [viewDate, workingDay, dayBookings, slotStep],
  );

  const busyLabel = (b) => {
    const parts = [];
    if (b.child_name) parts.push(b.child_name);
    if (b.notes) parts.push(`комментарий: ${b.notes}`);
    return parts.length ? ` — ${parts.join(', ')}` : '';
  };

  return (
    <div className={styles.block}>
      <h2 className={styles.sectionTitle}>Мое расписание</h2>

      <div className={styles.dateRow}>
        <label className={styles.dateLabel}>
          Дата:{' '}
          <input
            type="date"
            className={styles.dateInput}
            value={viewDate}
            onChange={(e) => e.target.value && setViewDate(e.target.value)}
          />
        </label>

        <label className={styles.dateLabel}>
          Шаг слота:{' '}
          <select
            className={styles.dateInput}
            value={slotStep}
            onChange={(e) => {
              const step = Number(e.target.value);
              setSlotStep(step); // сохранить в localStorage
              setSlotStepState(step); // перерисовать сетку
            }}
          >
            {SLOT_STEP_MINUTES.map((m) => (
              <option key={m} value={m}>
                {m} мин
              </option>
            ))}
          </select>
        </label>
      </div>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}

      {status === 'succeeded' && (
        <>
          <h3 className={styles.dayTitle}>
            {formatDateHuman(viewDate)}
            {workingDay && workingDay.is_working === false && ' — выходной'}
            {!workingDay && ' — рабочий день не задан'}
          </h3>

          {workingDay && workingDay.is_working !== false && (
            <p className={styles.note}>
              Рабочий день: {workingDay.start_time?.slice(0, 5) || '09:00'}–
              {workingDay.end_time?.slice(0, 5) || '18:00'}
              {Number(workingDay.break_minutes || 0) > 0 &&
                `, перерыв между занятиями ${workingDay.break_minutes} мин`}
            </p>
          )}

          {workingDay && workingDay.is_working === false && (
            <p className={styles.note}>На эту дату занятия не проводятся</p>
          )}

          {!workingDay && (
            <p className={styles.note}>
              Рабочий день не задан — показаны часы по умолчанию (09:00–18:00).
              Задать дни можно в разделе «Управление рабочими днями».
            </p>
          )}

          {/* Сетка слотов: свободные — плитками, занятые — целой строкой */}
          {slots.length > 0 && (
            <div className={styles.slotsGrid}>
              {slots.map((slot) => {
                if (slot.busyBooking) {
                  const breakNote = slot.isBreakTail ? ' (с перерывом)' : '';
                  return (
                    <div
                      key={`busy-${slot.busyBooking.id}`}
                      className={`${styles.slotChip} ${styles.slotBusy}`}
                      title={`${slot.busyBooking.user_name || 'Пользователь'}${busyLabel(slot.busyBooking)}: ${formatDateTime(slot.busyBooking.scheduled_at)}`}
                    >
                      <span className={styles.slotTime}>
                        {timeFromMinutes(slot.start)}–{timeFromMinutes(slot.end)}
                      </span>
                      <span className={styles.slotInfo}>
                        {slot.busyBooking.user_name || 'Пользователь'}
                        {busyLabel(slot.busyBooking)}
                        {breakNote}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={slot.time}
                    className={`${styles.slotChip} ${styles.slotFree}`}
                  >
                    <span className={styles.slotTime}>{slot.time}</span>
                    <span className={styles.slotInfo}>свободно</span>
                  </div>
                );
              })}
            </div>
          )}

          {slots.length === 0 && workingDay && workingDay.is_working !== false && (
            <p className={styles.note}>Нет доступного времени на эту дату</p>
          )}
        </>
      )}
    </div>
  );
};

export default AdminSchedule;
