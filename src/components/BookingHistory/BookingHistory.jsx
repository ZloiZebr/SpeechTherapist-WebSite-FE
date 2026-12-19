// src/components/BookingHistory/BookingHistory.jsx
import styles from './BookingHistory.module.css';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyServices,
  fetchServiceCatalog,
  fetchMyChildren,
  fetchMyBookings,
  selectMyServices,
  selectMyServicesStatus,
  selectMyServicesError,
  selectServiceCatalog,
  selectMyBookings,
  selectMyBookingsStatus,
  selectMyChildren,
} from '@/store/slices/booking';
import { childLabel } from '@/components/ChildBooking';

const formatPrice = (price) => `${Number(price).toLocaleString('ru-RU')} ₽`;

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

const ADMIN_CANCEL_PREFIX = 'Отменено администратором:';

const BookingHistory = () => {
  const dispatch = useDispatch();

  const myServices = useSelector(selectMyServices);
  const status = useSelector(selectMyServicesStatus);
  const error = useSelector(selectMyServicesError);
  const catalog = useSelector(selectServiceCatalog);
  const myBookings = useSelector(selectMyBookings);
  const bookingsStatus = useSelector(selectMyBookingsStatus);
  const children = useSelector(selectMyChildren);

  useEffect(() => {
    dispatch(fetchMyServices());
    dispatch(fetchServiceCatalog());
    dispatch(fetchMyBookings());
    dispatch(fetchMyChildren());
  }, [dispatch]);

  const childrenById = useMemo(
    () => Object.fromEntries(children.map((c) => [c.id, c])),
    [children],
  );

  const getServiceInfo = (serviceId) => catalog.find((s) => s.id === serviceId);

  const childNameOf = (booking) => {
    if (booking.child_id) {
      const child = childrenById[booking.child_id];
      return child ? childLabel(child) : null;
    }
    return null;
  };

  const serviceNameOf = (booking) => {
    const userService = myServices.find((us) => us.id === booking.user_service_id);
    const serviceInfo = userService ? getServiceInfo(userService.service_id) : null;
    return serviceInfo ? serviceInfo.name : `Услуга №${booking.user_service_id}`;
  };

  const priceOf = (booking) => {
    const userService = myServices.find((us) => us.id === booking.user_service_id);
    return userService ? formatPrice(userService.fixed_price) : '—';
  };

  // кто отменил: админская отмена пишет причину с префиксом в notes
  const cancelledByOf = (booking) =>
    booking.notes?.startsWith(ADMIN_CANCEL_PREFIX) ? 'admin' : 'self';

  const confirmedBookings = myBookings
    .filter((b) => b.status === 'confirmed')
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));

  const cancelledBookings = myBookings
    .filter((b) => b.status === 'cancelled')
    .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at));

  const completedBookings = myBookings
    .filter((b) => b.status === 'completed')
    .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at));

  return (
    <div className={styles.block}>
      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}

      {status === 'succeeded' && (
        <>
          {/* ── Раздел 1: Бронирование ── */}
          <h2 className={styles.sectionTitle}>История посещений и спланированных занятий</h2>

          {bookingsStatus === 'loading' && (
            <p className={styles.note}>Загрузка истории...</p>
          )}
          {bookingsStatus === 'failed' && (
            <p className={styles.noteError}>
              Не удалось загрузить историю бронирований
            </p>
          )}

          {bookingsStatus !== 'loading' &&
            confirmedBookings.length === 0 &&
            cancelledBookings.length === 0 && (
              <p className={styles.note}>История бронирований пока пуста</p>
            )}

          {confirmedBookings.length > 0 && (
            <>
              <h3 className={styles.subTitle}>Запланированные подтверждённые занятия</h3>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Ребёнок</th>
                    <th>Дата и время</th>
                    <th>Статус</th>
                    <th>Комментарий</th>
                    <th>Стоимость</th>
                  </tr>
                </thead>
                <tbody>
                  {confirmedBookings.map((booking) => (
                    <tr key={booking.id}>
                      <td className={styles.nameCell}>{serviceNameOf(booking)}</td>
                      <td className={styles.centerCell}>
                        {childNameOf(booking) || '—'}
                      </td>
                      <td className={styles.centerCell}>
                        {formatDateTime(booking.scheduled_at)}
                      </td>
                      <td className={styles.centerCell}>
                        <span
                          className={`${styles.statusBadge} ${styles.statusConfirmed}`}
                        >
                          Подтверждено
                        </span>
                      </td>
                      <td className={styles.notesCell}>
                        {booking.notes || '—'}
                      </td>
                      <td className={styles.centerCell}>{priceOf(booking)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {cancelledBookings.length > 0 && (
            <>
              <h3 className={styles.subTitle}>Отменённые занятия</h3>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Ребёнок</th>
                    <th>Дата и время</th>
                    <th>Кем отменено</th>
                    <th>Примечание</th>
                  </tr>
                </thead>
                <tbody>
                  {cancelledBookings.map((booking) => {
                    const byAdmin = cancelledByOf(booking) === 'admin';
                    return (
                      <tr key={booking.id}>
                        <td className={styles.nameCell}>{serviceNameOf(booking)}</td>
                        <td className={styles.centerCell}>
                          {childNameOf(booking) || '—'}
                        </td>
                        <td className={styles.centerCell}>
                          {formatDateTime(booking.scheduled_at)}
                        </td>
                        <td className={styles.centerCell}>
                          <span
                            className={`${styles.statusBadge} ${
                              byAdmin ? styles.statusCancelledAdmin : styles.statusCancelledSelf
                            }`}
                          >
                            {byAdmin ? 'Администратором' : 'Вами'}
                          </span>
                        </td>
                        <td className={styles.notesCell}>
                          {/* у админской отмены отрезаем служебный префикс */}
                          {byAdmin
                            ? booking.notes.slice(ADMIN_CANCEL_PREFIX.length).trim() || '—'
                            : booking.notes || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}

          {/* ── Раздел 2: Состоявшиеся занятия ── */}
          <hr className={styles.divider} />
          <h2 className={styles.sectionTitle}>Состоявшиеся занятия</h2>

          {bookingsStatus !== 'loading' && completedBookings.length === 0 && (
            <p className={styles.note}>Состоявшихся занятий пока нет</p>
          )}

          {completedBookings.length > 0 && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Услуга</th>
                  <th>Ребёнок</th>
                  <th>Дата и время</th>
                  <th>Стоимость</th>
                  <th>Примечание</th>
                </tr>
              </thead>
              <tbody>
                {completedBookings.map((booking) => (
                  <tr key={booking.id}>
                    <td className={styles.nameCell}>{serviceNameOf(booking)}</td>
                    <td className={styles.centerCell}>
                      {childNameOf(booking) || '—'}
                    </td>
                    <td className={styles.centerCell}>
                      {formatDateTime(booking.scheduled_at)}
                    </td>
                    <td className={styles.centerCell}>{priceOf(booking)}</td>
                    <td className={styles.notesCell}>{booking.notes || '—'}</td>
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

export default BookingHistory;
