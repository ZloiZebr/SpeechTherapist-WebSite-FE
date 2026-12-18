// src/components/AdminBookings/AdminBookings.jsx
import styles from './AdminBookings.module.css';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminBookings,
  confirmBooking,
  rescheduleBooking,
  cancelBookingAdmin,
  fetchAdminWorkingDays,
  selectAdminBookings,
  selectAdminBookingsStatus,
  selectAdminBookingsError,
  selectAdminWorkingDays,
} from '@/store/slices/booking';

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

// ключ дня в локальном времени: yyyy-mm-dd
const dateKeyOf = (iso) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
};

const minutesFromTime = (t) => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

const timeFromMinutes = (min) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

const STATUS_LABELS = {
  pending: 'Ожидает подтверждения',
  confirmed: 'Подтверждено',
};

const SLOT_STEP_MIN = 30; // шаг сетки слотов

// слоты рабочего дня: свободные и занятые (по активным броням этой даты)
const buildSlots = (dateKey, workingDay, dayBookings) => {
  if (!dateKey) return [];
  if (workingDay && workingDay.is_working === false) return [];

  const start = minutesFromTime(workingDay?.start_time || '09:00');
  const end = minutesFromTime(workingDay?.end_time || '18:00');

  const slots = [];
  for (let t = start; t + SLOT_STEP_MIN <= end; t += SLOT_STEP_MIN) {
    const slotStart = t;
    const slotEnd = t + SLOT_STEP_MIN;

    // бронь занимает слот, если пересекается с ним по времени
    const busyBooking = dayBookings.find((b) => {
      const d = new Date(b.scheduled_at);
      const bStart = d.getHours() * 60 + d.getMinutes();
      const bEnd = bStart + Number(b.duration_minutes || 60);
      return bStart < slotEnd && bEnd > slotStart;
    });

    slots.push({ time: timeFromMinutes(t), busyBooking });
  }
  return slots;
};

const AdminBookings = () => {
  const dispatch = useDispatch();

  const bookings = useSelector(selectAdminBookings);
  const status = useSelector(selectAdminBookingsStatus);
  const error = useSelector(selectAdminBookingsError);
  const workingDays = useSelector(selectAdminWorkingDays);

  const [selectedId, setSelectedId] = useState(null);
  const [chosenDate, setChosenDate] = useState(''); // yyyy-mm-dd

  useEffect(() => {
    dispatch(fetchAdminBookings());
    dispatch(fetchAdminWorkingDays());
  }, [dispatch]);

  // подпись занятого слота: ребёнок и/или комментарий родителя
  const busyLabel = (b) => {
    const parts = [];
    if (b.child_name) parts.push(b.child_name);
    if (b.notes) parts.push(`комментарий: ${b.notes}`);
    return parts.length ? ` — ${parts.join(', ')}` : '';
  };

  // заявки: сначала ожидающие, потом подтверждённые, внутри групп — по дате
  const sortedBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.status === 'pending' || b.status === 'confirmed')
        .sort((a, b) => {
          if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
          return new Date(a.scheduled_at) - new Date(b.scheduled_at);
        }),
    [bookings],
  );

  const selectedBooking = bookings.find((b) => b.id === selectedId) || null;

  const bookingDateKey = selectedBooking
    ? dateKeyOf(selectedBooking.scheduled_at)
    : '';
  const viewDate = chosenDate || bookingDateKey;
  const sameDay = viewDate === bookingDateKey;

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

  const workingDay = useMemo(
    () => workingDays.find((wd) => wd.date === viewDate),
    [workingDays, viewDate],
  );

  const slots = useMemo(
    () => buildSlots(viewDate, workingDay, dayBookings),
    [viewDate, workingDay, dayBookings],
  );

  const refetch = () => dispatch(fetchAdminBookings());

  const handleSelect = (booking) => {
    if (selectedId === booking.id) {
      setSelectedId(null);
      setChosenDate('');
      return;
    }
    setSelectedId(booking.id);
    setChosenDate(dateKeyOf(booking.scheduled_at));
  };

  const handleConfirm = (booking) => {
    if (
      window.confirm(
        `Подтвердить бронь ${booking.user_name || 'пользователя'} на ${formatDateTime(
          booking.scheduled_at,
        )}?`,
      )
    ) {
      dispatch(confirmBooking(booking.id))
        .unwrap()
        .then(refetch)
        .catch((err) => window.alert(err || 'Не удалось подтвердить бронь'));
    }
  };

  const handleCancel = (booking) => {
    const reason = window.prompt('Причина отмены (пометка):');
    if (reason === null) return;
    if (!reason.trim()) {
      window.alert('Укажите причину отмены');
      return;
    }
    dispatch(cancelBookingAdmin({ bookingId: booking.id, reason }))
      .unwrap()
      .then(refetch)
      .catch((err) => window.alert(err || 'Не удалось отменить бронь'));
  };

  const handleSlotClick = (slot) => {
    if (!selectedBooking || slot.busyBooking) return;

    if (sameDay) {
      const reason = window.prompt('Причина переноса (пометка):');
      if (reason === null) return;
      if (!reason.trim()) {
        window.alert('Укажите причину переноса');
        return;
      }
      dispatch(
        rescheduleBooking({
          bookingId: selectedBooking.id,
          scheduledAt: `${viewDate}T${slot.time}:00`,
          reason,
        }),
      )
        .unwrap()
        .then(() => {
          refetch();
          setSelectedId(null);
          setChosenDate('');
        })
        .catch((err) => window.alert(err || 'Не удалось перенести бронь'));
      return;
    }

    // другой день — перенести нельзя, только отмена с пометкой
    if (
      window.confirm(
        'Перенос на другой день невозможен — бронь будет отменена с пометкой. Продолжить?',
      )
    ) {
      handleCancel(selectedBooking);
    }
  };

  return (
    <div className={styles.block}>
      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}

      {status === 'succeeded' && (
        <>
          {/* ── Панель слотов: открывается при клике на заявку ── */}
          {selectedBooking && (
            <div className={styles.slotPanel}>
              <div className={styles.slotPanelHeader}>
                <h3 className={styles.slotPanelTitle}>
                  Расписание на {formatDateHuman(viewDate)}
                </h3>
                <label className={styles.dateLabel}>
                  Дата:{' '}
                  <input
                    type="date"
                    className={styles.dateInput}
                    value={viewDate}
                    onChange={(e) => setChosenDate(e.target.value || bookingDateKey)}
                  />
                </label>
                <button
                  type="button"
                  className={styles.closePanelButton}
                  onClick={() => {
                    setSelectedId(null);
                    setChosenDate('');
                  }}
                >
                  Закрыть
                </button>
              </div>

              {!sameDay && (
                <p className={styles.warningNote}>
                  Перенос на другой день невозможен — при выборе свободного слота
                  бронь будет отменена с пометкой.
                </p>
              )}

              {workingDay && workingDay.is_working === false && (
                <p className={styles.noteError}>
                  Эта дата — выходной день, перенести занятие нельзя.
                </p>
              )}

              {!workingDay && (
                <p className={styles.note}>
                  Рабочий день на эту дату не задан — показаны часы по умолчанию
                  (09:00–18:00).
                </p>
              )}

              {slots.length > 0 && (
                <div className={styles.slotsGrid}>
                  {slots.map((slot) =>
                    slot.busyBooking ? (
                      <div
                        key={slot.time}
                        className={`${styles.slotChip} ${styles.slotBusy}`}
                        title={`${slot.busyBooking.user_name || 'Пользователь'}${busyLabel(slot.busyBooking)}: ${formatDateTime(slot.busyBooking.scheduled_at)}`}
                      >
                        <span className={styles.slotTime}>{slot.time}</span>
                        <span className={styles.slotInfo}>
                          {slot.busyBooking.user_name || 'Пользователь'}
                          {busyLabel(slot.busyBooking)}
                        </span>
                      </div>
                    ) : (
                      <button
                        key={slot.time}
                        type="button"
                        className={`${styles.slotChip} ${styles.slotFree}`}
                        onClick={() => handleSlotClick(slot)}
                      >
                        <span className={styles.slotTime}>{slot.time}</span>
                        <span className={styles.slotInfo}>свободно</span>
                      </button>
                    ),
                  )}
                </div>
              )}

              {slots.length === 0 && workingDay && workingDay.is_working !== false && (
                <p className={styles.note}>Нет доступного времени на эту дату</p>
              )}
            </div>
          )}

          {/* ── Список заявок ── */}
          <h2 className={styles.sectionTitle}>Заявки на бронирование</h2>

          {sortedBookings.length === 0 && (
            <p className={styles.note}>Активных заявок пока нет</p>
          )}

          {sortedBookings.length > 0 && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Пользователь</th>
                  <th>Ребёнок</th>
                  <th>Услуга</th>
                  <th>Дата и время</th>
                  <th>Статус</th>
                  <th>Примечание</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sortedBookings.map((booking) => (
                  <tr
                    key={booking.id}
                    className={
                      selectedId === booking.id ? styles.selectedRow : ''
                    }
                  >
                    <td className={styles.nameCell}>
                      {booking.user_name || 'Пользователь'}
                    </td>
                    <td className={styles.centerCell}>
                      {booking.child_name || '—'}
                    </td>
                    <td className={styles.centerCell}>
                      {booking.service_name || 'Услуга'}
                    </td>
                    <td className={styles.centerCell}>
                      {formatDateTime(booking.scheduled_at)}
                    </td>
                    <td className={styles.centerCell}>
                      <span
                        className={`${styles.statusBadge} ${
                          booking.status === 'confirmed'
                            ? styles.statusConfirmed
                            : styles.statusPending
                        }`}
                      >
                        {STATUS_LABELS[booking.status]}
                      </span>
                    </td>
                    <td className={styles.notesCell}>
                      {booking.notes || '—'}
                    </td>
                    <td className={styles.actionCell}>
                      <div className={styles.actionGroup}>
                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            className={styles.confirmButton}
                            onClick={() => handleConfirm(booking)}
                          >
                            Подтвердить
                          </button>
                        )}
                        <button
                          type="button"
                          className={styles.rescheduleButton}
                          onClick={() => handleSelect(booking)}
                        >
                          {selectedId === booking.id ? 'К слотам' : 'Перенести'}
                        </button>
                        <button
                          type="button"
                          className={styles.cancelButton}
                          onClick={() => handleCancel(booking)}
                        >
                          Отменить
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
};

export default AdminBookings;
