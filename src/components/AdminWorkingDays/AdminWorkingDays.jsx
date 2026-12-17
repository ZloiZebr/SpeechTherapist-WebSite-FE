// src/components/AdminWorkingDays/AdminWorkingDays.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchWorkingDays,
  createWorkingDays,
  updateWorkingDay,
  deactivateWorkingDay,
  activateWorkingDay,
  deleteWorkingDay,
  clearDayActionError,
  selectWorkingDays,
  selectWorkingDaysStatus,
  selectCreateStatus,
  selectCreateActionError,
  selectDayActionError,
} from '@/store/slices/workingDays';
import styles from './AdminWorkingDays.module.css';

// день прошёл: дата раньше сегодня или сегодня, но рабочее время уже закончилось
const isDayPast = (day) => {
  const now = new Date();
  const [year, month, dayOfMonth] = day.date.split('-').map(Number);
  const [endHours, endMinutes] = day.end_time.split(':').map(Number);

  if (year !== now.getFullYear()) return year < now.getFullYear();
  if (month !== now.getMonth() + 1) return month < now.getMonth() + 1;
  if (dayOfMonth !== now.getDate()) return dayOfMonth < now.getDate();

  return endHours * 60 + endMinutes < now.getHours() * 60 + now.getMinutes();
};

const AdminWorkingDays = () => {
  const dispatch = useDispatch();
  const days = useSelector(selectWorkingDays);
  const status = useSelector(selectWorkingDaysStatus);
  const createStatus = useSelector(selectCreateStatus);
  const createError = useSelector(selectCreateActionError);
  const actionError = useSelector(selectDayActionError);

  // форма назначения: выбранные даты + расписание
  const [dates, setDates] = useState([]);
  const [dateInput, setDateInput] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [breakMinutes, setBreakMinutes] = useState(15);

  // правка: id дня, который редактируем
  const [editingId, setEditingId] = useState(null);
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');
  const [editBreak, setEditBreak] = useState(15);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchWorkingDays());
    }
  }, [dispatch, status]);

  useEffect(() => {
    return () => {
      dispatch(clearDayActionError());
    };
  }, [dispatch]);

  const addDate = () => {
    if (!dateInput) return;
    if (dates.includes(dateInput)) return;
    setDates((prev) => [...prev, dateInput].sort());
    setDateInput('');
  };

  const removeDate = (value) => setDates((prev) => prev.filter((d) => d !== value));

  const handleCreate = () => {
    if (dates.length === 0) return;
    dispatch(
      createWorkingDays({
        dates,
        start_time: startTime,
        end_time: endTime,
        break_minutes: Number(breakMinutes),
      }),
    );
  };

  const startEdit = (day) => {
    setEditingId(day.id);
    setEditStart(day.start_time.slice(0, 5));
    setEditEnd(day.end_time.slice(0, 5));
    setEditBreak(day.break_minutes);
  };

  const handleSaveEdit = () => {
    dispatch(
      updateWorkingDay({
        dayId: editingId,
        start_time: editStart,
        end_time: editEnd,
        break_minutes: Number(editBreak),
      }),
    );
    setEditingId(null);
  };

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Рабочие дни</h2>

      {/* Форма назначения */}
      <div className={styles.createBlock}>
        <div className={styles.row}>
          <input
            type="date"
            className={styles.input}
            value={dateInput}
            min={new Date().toISOString().slice(0, 10)}
            onChange={(e) => setDateInput(e.target.value)}
          />
          <button type="button" className={styles.ghostButton} onClick={addDate}>
            Добавить дату
          </button>
        </div>

        {dates.length > 0 && (
          <div className={styles.datesList}>
            {dates.map((d) => (
              <button
                key={d}
                type="button"
                className={styles.dateChip}
                onClick={() => removeDate(d)}
                title="Убрать дату"
              >
                {d} ✕
              </button>
            ))}
          </div>
        )}

        <div className={styles.row}>
          <label className={styles.field}>
            <span>Начало</span>
            <input
              type="time"
              className={styles.input}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </label>
          <label className={styles.field}>
            <span>Конец</span>
            <input
              type="time"
              className={styles.input}
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </label>
          <label className={styles.field}>
            <span>Перерыв, мин</span>
            <input
              type="number"
              min="0"
              max="120"
              className={styles.input}
              value={breakMinutes}
              onChange={(e) => setBreakMinutes(e.target.value)}
            />
          </label>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={dates.length === 0 || createStatus === 'loading'}
            onClick={handleCreate}
          >
            {createStatus === 'loading' ? 'Назначаю...' : 'Назначить'}
          </button>
        </div>

        {createError && <p className={styles.error}>{createError}</p>}
      </div>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.error}>Не удалось загрузить рабочие дни</p>}
      {actionError && <p className={styles.error}>{actionError}</p>}

      {status === 'succeeded' && days.length === 0 && (
        <p className={styles.note}>Рабочие дни ещё не назначены</p>
      )}

      <ul className={styles.list}>
        {days.map((day) => (
          <li
            key={day.id}
            className={`${styles.item} ${isDayPast(day) ? styles.past : day.is_active ? '' : styles.inactive}`}
          >
            {editingId === day.id ? (
              <>
                <span className={styles.name}>{day.date}</span>
                <label className={styles.field}>
                  <input
                    type="time"
                    className={styles.input}
                    value={editStart}
                    onChange={(e) => setEditStart(e.target.value)}
                  />
                </label>
                <label className={styles.field}>
                  <input
                    type="time"
                    className={styles.input}
                    value={editEnd}
                    onChange={(e) => setEditEnd(e.target.value)}
                  />
                </label>
                <label className={styles.field}>
                  <input
                    type="number"
                    min="0"
                    max="120"
                    className={styles.input}
                    value={editBreak}
                    onChange={(e) => setEditBreak(e.target.value)}
                  />
                </label>
                <button type="button" className={styles.primaryButton} onClick={handleSaveEdit}>
                  Сохранить
                </button>
                <button
                  type="button"
                  className={styles.ghostButton}
                  onClick={() => setEditingId(null)}
                >
                  Отмена
                </button>
              </>
            ) : (
              <>
                <span className={styles.name}>{day.date}</span>
                <span className={styles.hours}>
                  {day.start_time.slice(0, 5)}–{day.end_time.slice(0, 5)}
                </span>
                <span className={styles.break}>перерыв {day.break_minutes} мин</span>
                {isDayPast(day) ? (
                  <span className={styles.badgePast}>рабочий день прошёл</span>
                ) : (
                  <span className={day.is_active ? styles.badgeActive : styles.badgeInactive}>
                    {day.is_active ? 'активен' : 'неактивен'}
                  </span>
                )}
                <div className={styles.actions}>
                  <button type="button" className={styles.ghostButton} onClick={() => startEdit(day)}>
                    Изменить
                  </button>
                  {day.is_active ? (
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => dispatch(deactivateWorkingDay(day.id))}
                    >
                      Деактивировать
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => dispatch(activateWorkingDay(day.id))}
                    >
                      Активировать
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.dangerButton}
                    onClick={() => dispatch(deleteWorkingDay(day.id))}
                  >
                    Удалить
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default AdminWorkingDays;
