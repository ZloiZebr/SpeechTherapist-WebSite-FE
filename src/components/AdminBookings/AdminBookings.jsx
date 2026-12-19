// src/components/AdminBookings/AdminBookings.jsx
import styles from './AdminBookings.module.css';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminBookings,
  confirmBooking,
  rescheduleBooking,
  cancelBookingAdmin,
  completeBooking,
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

// время занятия уже наступило?
const isPast = (iso) => new Date(iso).getTime() <= Date.now();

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

const SLOT_STEP_MIN = 10; // шаг свободных слотов

/*
  Сетка дня: свободное время нарезается по 10 минут,
  занятые брони — цельные блоки «занятие + перерыв».
  Перерыв не добавляется, если занятие заканчивается ровно в конце
  рабочего дня (последний слот без перерыва — как на бэкенде).
  Возвращает сегменты: { time, start, end, busyBooking, isBreakTail }.
*/
const buildSlots = (dateKey, workingDay, dayBookings) => {
  if (!dateKey) return [];
  if (workingDay && workingDay.is_working === false) return [];

  const start = minutesFromTime(workingDay?.start_time || '09:00');
  const end = minutesFromTime(workingDay?.end_time || '18:00');
  const breakMin = Number(workingDay?.break_minutes || 0);

  // интервалы занятости: занятие + перерыв после, но не дальше конца дня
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
    const iv = intervals.find((i) => i.start < t + SLOT_STEP_MIN && i.end > t);
    if (iv) {
      // один цельный сегмент: занятие (+ перерыв), обрезанный днём
      segments.push({
        time: timeFromMinutes(iv.start),
        start: iv.start,
        end: iv.end,
        busyBooking: iv.booking,
        // «хвост» — это перерыв, если он остался после конца занятия
        isBreakTail: iv.end > iv.lessonEnd,
      });
      t = iv.end;
    } else {
      segments.push({
        time: timeFromMinutes(t),
        start: t,
        end: t + SLOT_STEP_MIN,
        busyBooking: null,
      });
      t += SLOT_STEP_MIN;
    }
  }
  return segments;
};

const AdminBookings = () => {
  const dispatch = useDispatch();

  const bookings = useSelector(selectAdminBookings);
  const status = useSelector(selectAdminBookingsStatus);
  const error = useSelector(selectAdminBookingsError);
  const workingDays = useSelector(selectAdminWorkingDays);

  const [selectedId, setSelectedId] = useState(null);
  const [chosenDate, setChosenDate] = useState(''); // yyyy-mm-dd

  // { title, message, confirmLabel, inputLabel?, inputValue, onConfirm(inputValue) }
  const [confirm, setConfirm] = useState(null);
  const [actionError, setActionError] = useState(null);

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

  // ── Модальное окно подтверждения ──

  const askConfirm = (title, message, confirmLabel, onConfirm) => {
    setActionError(null);
    setConfirm({ title, message, confirmLabel, onConfirm });
  };

  const askWithReason = (title, message, confirmLabel, onConfirm) => {
    setActionError(null);
    setConfirm({
      title,
      message,
      confirmLabel,
      inputLabel: 'Причина (пометка):',
      inputValue: '',
      onConfirm,
    });
  };

  const handleConfirmAction = async () => {
    try {
      await confirm.onConfirm(confirm.inputValue);
      setConfirm(null);
    } catch (e) {
      setActionError(e.message || 'Произошла ошибка');
    }
  };

  // ── Действия с заявками ──

  const handleConfirmBooking = (booking) =>
    askConfirm(
      'Подтверждение брони',
      `Подтвердить бронь ${booking.user_name || 'пользователя'} на ${formatDateTime(booking.scheduled_at)}?`,
      'Подтвердить',
      async () => {
        await dispatch(confirmBooking(booking.id)).unwrap();
        refetch();
      },
    );

  const handleComplete = (booking) =>
    askConfirm(
      'Завершение занятия',
      `Отметить занятие с ${booking.user_name || 'пользователем'} (${formatDateTime(booking.scheduled_at)}) как состоявшееся?`,
      'Занятие состоялось',
      async () => {
        await dispatch(completeBooking(booking.id)).unwrap();
        refetch();
      },
    );

  const handleCancel = (booking) =>
    askWithReason(
      'Отмена брони',
      `Отменить бронь ${booking.user_name || 'пользователя'} на ${formatDateTime(booking.scheduled_at)}?`,
      'Отменить бронь',
      async (reason) => {
        if (!reason.trim()) {
          throw new Error('Укажите причину отмены');
        }
        await dispatch(cancelBookingAdmin({ bookingId: booking.id, reason })).unwrap();
        refetch();
      },
    );

  const handleSelect = (booking) => {
    if (selectedId === booking.id) {
      setSelectedId(null);
      setChosenDate('');
      return;
    }
    setSelectedId(booking.id);
    setChosenDate(dateKeyOf(booking.scheduled_at));
  };

  // помещается ли занятие выбранной брони в слот (занятие + перерыв,
  // кроме случая, когда оно заканчивается ровно в конце дня)
  const slotFits = (slot) => {
    if (!selectedBooking) return true;
    const dayEnd = minutesFromTime(workingDay?.end_time || '18:00');
    const breakMin = Number(workingDay?.break_minutes || 0);
    const duration = Number(selectedBooking.duration_minutes || 60);
    const needed = slot.start + duration + (slot.start + duration < dayEnd ? breakMin : 0);
    return needed <= dayEnd;
  };

  const handleSlotClick = (slot) => {
    if (!selectedBooking || slot.busyBooking) return;

    if (sameDay) {
      askWithReason(
        'Перенос брони',
        `Перенести бронь ${selectedBooking.user_name || 'пользователя'} на ${formatDateHuman(viewDate)}, ${slot.time}?`,
        'Перенести',
        async (reason) => {
          if (!reason.trim()) {
            throw new Error('Укажите причину переноса');
          }
          await dispatch(
            rescheduleBooking({
              bookingId: selectedBooking.id,
              scheduledAt: `${viewDate}T${slot.time}:00`,
              reason,
            }),
          ).unwrap();
          refetch();
          setSelectedId(null);
          setChosenDate('');
        },
      );
      return;
    }

    // другой день — перенести нельзя, только отмена с пометкой
    askConfirm(
      'Отмена с пометкой',
      'Перенос на другой день невозможен — бронь будет отменена с пометкой. Продолжить?',
      'Отменить бронь',
      async () => {
        // открываем модалку отмены прямо из подтверждения
        handleCancel(selectedBooking);
      },
    );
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
                  {slots.map((slot) => {
                    if (slot.busyBooking) {
                      // занятый блок растягивается на длину «занятие + перерыв» в клетках по 10 минут
                      const span = Math.max(
                        1,
                        Math.ceil((slot.end - slot.start) / SLOT_STEP_MIN),
                      );
                      const breakNote = slot.isBreakTail ? ' (с перерывом)' : '';
                      return (
                        <div
                          key={`busy-${slot.busyBooking.id}`}
                          className={`${styles.slotChip} ${styles.slotBusy}`}
                          style={{ gridColumn: `span ${span}` }}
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

                    const fits = slotFits(slot);
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        className={`${styles.slotChip} ${styles.slotFree} ${
                          fits ? '' : styles.slotTight
                        }`}
                        disabled={!fits}
                        title={
                          fits
                            ? undefined
                            : 'Занятие с перерывом не помещается до конца рабочего дня'
                        }
                        onClick={() => handleSlotClick(slot)}
                      >
                        <span className={styles.slotTime}>{slot.time}</span>
                        <span className={styles.slotInfo}>свободно</span>
                      </button>
                    );
                  })}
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
                            onClick={() => handleConfirmBooking(booking)}
                          >
                            Подтвердить
                          </button>
                        )}
                        {booking.status === 'confirmed' &&
                          isPast(booking.scheduled_at) && (
                            <button
                              type="button"
                              className={styles.completeButton}
                              onClick={() => handleComplete(booking)}
                            >
                              Занятие состоялось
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

      {/* ── Модальное окно подтверждения ── */}
      {confirm && (
        <div className={styles.overlay} role="presentation" onClick={() => setConfirm(null)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>{confirm.title}</h3>
            <p className={styles.modalMessage}>{confirm.message}</p>
            {confirm.inputLabel && (
              <label className={styles.modalInputLabel}>
                {confirm.inputLabel}
                <input
                  type="text"
                  className={styles.modalInput}
                  value={confirm.inputValue}
                  autoFocus
                  onChange={(e) =>
                    setConfirm({ ...confirm, inputValue: e.target.value })
                  }
                />
              </label>
            )}
            {actionError && <p className={styles.modalError}>{actionError}</p>}
            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.modalButton}
                onClick={() => setConfirm(null)}
              >
                Отмена
              </button>
              <button
                type="button"
                className={styles.modalButtonDanger}
                onClick={handleConfirmAction}
              >
                {confirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminBookings;
