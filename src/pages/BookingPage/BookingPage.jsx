// src/pages/BookingPage/BookingPage.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  fetchServiceCatalog,
  fetchAvailableDays,
  fetchAvailability,
  createBooking,
  updateBooking,
  resetBookingFlow,
  selectServiceCatalog,
  selectAvailableDays,
  selectDaysStatus,
  selectDaysError,
  selectAvailability,
  selectAvailabilityStatus,
  selectAvailabilityError,
  selectCreateStatus,
  selectCreateError,
  selectCreatedBooking,
  selectUpdateStatus,
  selectUpdateError,
  selectMyChildren,
  selectMyChildrenStatus,
} from '@/store/slices/booking';
import ChildBooking from '@/components/ChildBooking';
import styles from './BookingPage.module.css';

const BookingPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { serviceId } = useParams();
  const [searchParams] = useSearchParams();

  // режим переноса: /booking/:serviceId?reschedule=<bookingId>
  const rescheduleId = searchParams.get('reschedule');
  const isReschedule = Boolean(rescheduleId);

  const catalog = useSelector(selectServiceCatalog);
  const days = useSelector(selectAvailableDays);
  const daysStatus = useSelector(selectDaysStatus);
  const daysError = useSelector(selectDaysError);
  const availability = useSelector(selectAvailability);
  const availabilityStatus = useSelector(selectAvailabilityStatus);
  const availabilityError = useSelector(selectAvailabilityError);
  const createStatus = useSelector(selectCreateStatus);
  const createError = useSelector(selectCreateError);
  const createdBooking = useSelector(selectCreatedBooking);
  const updateStatus = useSelector(selectUpdateStatus);
  const updateError = useSelector(selectUpdateError);
  const children = useSelector(selectMyChildren);
  const childrenStatus = useSelector(selectMyChildrenStatus);

  const [selectedDayId, setSelectedDayId] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  // для кого занятие: выбранный ребёнок или комментарий в примечании
  const [childBooking, setChildBooking] = useState({ childId: null, notes: '' });

  useEffect(() => {
    dispatch(fetchServiceCatalog());
    dispatch(fetchAvailableDays());
    return () => {
      dispatch(resetBookingFlow());
    };
  }, [dispatch]);

  const service = catalog.find((s) => s.id === Number(serviceId));

  const handleDayClick = (dayId) => {
    setSelectedDayId(dayId);
    setSelectedTime(null);
    dispatch(fetchAvailability({ workingDayId: dayId, serviceId: Number(serviceId) }));
  };

  // ребёнок обязателен только если детей двое и больше (тогда нужно выбрать одного)
  const childRequired = childrenStatus === 'succeeded' && children.length >= 2;
  const canSubmitChild = !childRequired || childBooking.childId !== null;

  const handleBook = () => {
    const day = days.find((d) => d.id === selectedDayId);
    if (!day || !selectedTime) return;

    if (isReschedule) {
      dispatch(
        updateBooking({
          bookingId: Number(rescheduleId),
          scheduledAt: `${day.date}T${selectedTime.slice(0, 8)}`,
        }),
      );
    } else {
      dispatch(
        createBooking({
          serviceId: Number(serviceId),
          workingDayId: selectedDayId,
          // наивное локальное время — бэкенд сам пометит зоной проекта
          scheduledAt: `${day.date}T${selectedTime.slice(0, 8)}`,
          childId: childBooking.childId,
          notes: childBooking.notes.trim() || null,
        }),
      );
    }
  };

  const busy = createStatus === 'loading' || updateStatus === 'loading';

  if (!isReschedule && createdBooking) {
    return (
      <section className={styles.card}>
        <h2 className={styles.title}>Бронирование создано</h2>
        <p className={styles.note}>
          Занятие назначено на {createdBooking.scheduled_at.slice(0, 10)} в{' '}
          {createdBooking.scheduled_at.slice(11, 16)}. Статус: ожидает подтверждения.
        </p>
        <div className={styles.row}>
          <button type="button" className={styles.primaryButton} onClick={() => navigate('/')}>
            На главную
          </button>
          <button
            type="button"
            className={styles.ghostButton}
            onClick={() => navigate('/my-services')}
          >
            К моим услугам
          </button>
        </div>
      </section>
    );
  }

  if (isReschedule && updateStatus === 'succeeded') {
    return (
      <section className={styles.card}>
        <h2 className={styles.title}>Занятие перенесено</h2>
        <p className={styles.note}>
          Бронь снова в статусе «Ожидает подтверждения». Новое время уже в вашем списке услуг.
        </p>
        <div className={styles.row}>
          <button
            type="button"
            className={styles.primaryButton}
            onClick={() => navigate('/my-services')}
          >
            К моим услугам
          </button>
        </div>
      </section>
    );
  }

  return (
    <div className={styles.page}>
      <section className={styles.card}>
        <h1 className={styles.title}>
          {isReschedule
            ? 'Перенос занятия'
            : service
              ? `Бронирование: ${service.name}`
              : 'Бронирование услуги'}
        </h1>
        {isReschedule && (
          <p className={styles.note}>
            Выберите новый день и время — после переноса бронь снова ждёт подтверждения
            администратора.
          </p>
        )}

        {/* Шаг 1: выбор дня */}
        <h2 className={styles.subtitle}>1. Выберите день</h2>
        {daysStatus === 'loading' && <p className={styles.note}>Загрузка дней...</p>}
        {daysError && <p className={styles.noteError}>{daysError}</p>}
        {daysStatus === 'succeeded' && days.length === 0 && (
          <p className={styles.note}>Свободных дней пока нет — загляните позже</p>
        )}
        <div className={styles.daysList}>
          {days.map((day) => (
            <button
              key={day.id}
              type="button"
              className={`${styles.dayButton} ${selectedDayId === day.id ? styles.dayButtonActive : ''}`}
              onClick={() => handleDayClick(day.id)}
            >
              {day.date}
            </button>
          ))}
        </div>

        {/* Шаг 2: выбор времени */}
        {selectedDayId !== null && (
          <>
            <h2 className={styles.subtitle}>2. Выберите время</h2>
            {availabilityStatus === 'loading' && <p className={styles.note}>Загрузка времени...</p>}
            {availabilityError && <p className={styles.noteError}>{availabilityError}</p>}
            {availabilityStatus === 'succeeded' && availability.available_starts.length === 0 && (
              <p className={styles.note}>На этот день свободных слотов не осталось</p>
            )}
            {availabilityStatus === 'succeeded' && availability.available_starts.length > 0 && (
              <div className={styles.slotsList}>
                {availability.available_starts.map((time) => {
                  const label = time.slice(0, 5);
                  return (
                    <button
                      key={time}
                      type="button"
                      className={`${styles.slotButton} ${selectedTime === time ? styles.slotButtonActive : ''}`}
                      onClick={() => setSelectedTime(time)}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* Шаг 3: для кого занятие — не показываем в режиме переноса */}
        {!isReschedule && (
          <>
            <h2 className={styles.subtitle}>3. Для кого занятие</h2>
            <ChildBooking value={childBooking} onChange={setChildBooking} />
          </>
        )}

        {(createError || updateError) && (
          <p className={styles.noteError}>{isReschedule ? updateError : createError}</p>
        )}

        {/* Шаг 4: подтверждение */}
        <div className={styles.row}>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={selectedDayId === null || !selectedTime || busy || !canSubmitChild}
            onClick={handleBook}
          >
            {busy
              ? 'Сохраняю...'
              : isReschedule
                ? 'Перенести'
                : 'Забронировать'}
          </button>
          <button type="button" className={styles.ghostButton} onClick={() => navigate(-1)}>
            Назад
          </button>
        </div>
      </section>
    </div>
  );
};

export default BookingPage;
