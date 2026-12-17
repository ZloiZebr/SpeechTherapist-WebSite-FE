// src/components/MyServices/MyServices.jsx
import styles from './MyServices.module.css';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchMyServices,
  fetchServiceCatalog,
  fetchMyBookings,
  deleteUserService,
  cancelBooking,
  selectMyServices,
  selectMyServicesStatus,
  selectMyServicesError,
  selectServiceCatalog,
  selectMyBookings,
  selectMyBookingsStatus,
  selectDeleteStatus,
  selectDeleteError,
  selectCancelStatus,
  selectCancelError,
} from '@/store/slices/booking';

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

const STATUS_LABELS = {
  pending: 'Ожидает подтверждения',
  confirmed: 'Подтверждено',
};

const CANCEL_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 часа до начала занятия

const MyServices = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const myServices = useSelector(selectMyServices);
  const status = useSelector(selectMyServicesStatus);
  const error = useSelector(selectMyServicesError);
  const catalog = useSelector(selectServiceCatalog);
  const myBookings = useSelector(selectMyBookings);
  const bookingsStatus = useSelector(selectMyBookingsStatus);
  const deleteStatus = useSelector(selectDeleteStatus);
  const deleteError = useSelector(selectDeleteError);
  const cancelStatus = useSelector(selectCancelStatus);
  const cancelError = useSelector(selectCancelError);

  useEffect(() => {
    dispatch(fetchMyServices());
    dispatch(fetchServiceCatalog());
    dispatch(fetchMyBookings());
  }, [dispatch]);

  const getServiceInfo = (serviceId) => catalog.find((s) => s.id === serviceId);

  // активные брони: ожидают подтверждения или подтверждены, по возрастанию даты
  const activeBookings = myBookings
    .filter((b) => b.status === 'pending' || b.status === 'confirmed')
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));

  const handleDeleteService = (userServiceId) => {
    if (
      window.confirm(
        'Удалить услугу? Бронирования по ней будут удалены, занятия вернутся в каталог',
      )
    ) {
      dispatch(deleteUserService(userServiceId))
        .unwrap()
        .then(() => {
          // после удаления перезапрашиваем услуги и брони
          dispatch(fetchMyServices());
          dispatch(fetchMyBookings());
        });
    }
  };

  const handleCancelBooking = (bookingId) => {
    if (
      window.confirm('Отменить бронирование? Занятие вернётся на баланс услуги')
    ) {
      dispatch(cancelBooking(bookingId))
        .unwrap()
        .then(() => {
          // остаток занятий меняется на бэкенде — перезапрашиваем данные
          dispatch(fetchMyServices());
          dispatch(fetchMyBookings());
        });
    }
  };

  return (
    <div className={styles.block}>
      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}
      {deleteStatus === 'failed' && (
        <p className={styles.noteError}>{deleteError}</p>
      )}
      {cancelStatus === 'failed' && (
        <p className={styles.noteError}>{cancelError}</p>
      )}

      {status === 'succeeded' && (
        <>
          {/* ── Блок 1: оформленные услуги ── */}
          <h2 className={styles.sectionTitle}>Мои услуги</h2>

          {myServices.length === 0 && (
            <p className={styles.note}>
              У вас пока нет оформленных услуг —{' '}
              <button
                type="button"
                className={styles.linkButton}
                onClick={() => navigate('/services')}
              >
                перейдите в каталог услуг
              </button>
            </p>
          )}

          {myServices.length > 0 && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Услуга</th>
                  <th>Оформлена</th>
                  <th>Стоимость</th>
                  <th>Осталось занятий</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {myServices.map((us) => {
                  const serviceInfo = getServiceInfo(us.service_id);
                  const exhausted = us.remaining_quantity === 0;
                  // брони этой услуги (activeBookings уже отсортированы по дате)
                  const serviceBookings = activeBookings.filter(
                    (b) => b.user_service_id === us.id,
                  );
                  const hasActiveBookings = serviceBookings.length > 0;
                  const nextBooking = serviceBookings[0];

                  return (
                    <tr key={us.id}>
                      <td className={styles.nameCell}>
                        {serviceInfo
                          ? serviceInfo.name
                          : `Услуга №${us.service_id}`}
                      </td>
                      <td className={styles.centerCell}>
                        {new Date(us.purchased_at).toLocaleDateString('ru-RU')}
                      </td>
                      <td className={styles.centerCell}>
                        {formatPrice(us.fixed_price)}
                      </td>
                      <td className={styles.centerCell}>
                        {us.remaining_quantity} из {us.total_quantity}
                      </td>
                      <td className={styles.actionCell}>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            className={
                              hasActiveBookings
                                ? styles.bookedButton
                                : styles.bookButton
                            }
                            disabled={exhausted}
                            title={
                              exhausted
                                ? 'Занятия по абонементу закончились'
                                : undefined
                            }
                            onClick={() => navigate(`/booking/${us.service_id}`)}
                          >
                            {hasActiveBookings
                              ? `Забронировано на ${formatDateTime(nextBooking.scheduled_at)}`
                              : 'Забронировать'}
                          </button>
                          {!hasActiveBookings && (
                            <button
                              type="button"
                              className={styles.deleteButton}
                              disabled={deleteStatus === 'loading'}
                              onClick={() => handleDeleteService(us.id)}
                            >
                              Удалить
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          {/* ── Разделитель ── */}
          <hr className={styles.divider} />

          {/* ── Блок 2: забронированные занятия ── */}
          <h2 className={styles.sectionTitle}>Забронированные занятия</h2>

          {bookingsStatus === 'loading' && (
            <p className={styles.note}>Загрузка броней...</p>
          )}
          {bookingsStatus === 'failed' && (
            <p className={styles.noteError}>
              Не удалось загрузить забронированные занятия
            </p>
          )}

          {bookingsStatus !== 'loading' && activeBookings.length === 0 && (
            <p className={styles.note}>Забронированных занятий пока нет</p>
          )}

          {activeBookings.length > 0 && (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Услуга</th>
                  <th>Дата и время</th>
                  <th>Статус</th>
                  <th>Комментарий</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {activeBookings.map((booking) => {
                  const userService = myServices.find(
                    (us) => us.id === booking.user_service_id,
                  );
                  const serviceInfo = userService
                    ? getServiceInfo(userService.service_id)
                    : null;

                  // отмена — не позднее чем за 24 часа до занятия
                  const canCancel =
                    new Date(booking.scheduled_at).getTime() >
                    Date.now() + CANCEL_WINDOW_MS;
                  // перенос — только пока бронь не подтверждена админом
                  const canReschedule = booking.status === 'pending';

                  return (
                    <tr key={booking.id}>
                      <td className={styles.nameCell}>
                        {serviceInfo
                          ? serviceInfo.name
                          : `Услуга №${booking.user_service_id}`}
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
                          <button
                            type="button"
                            className={styles.rescheduleButton}
                            disabled={!canReschedule}
                            title={
                              canReschedule
                                ? undefined
                                : 'Подтверждённое занятие можно перенести только через администратора'
                            }
                            onClick={() =>
                              navigate(
                                `/booking/${userService?.service_id}?reschedule=${booking.id}`,
                              )
                            }
                          >
                            Изменить
                          </button>
                          <button
                            type="button"
                            className={styles.deleteButton}
                            disabled={!canCancel || cancelStatus === 'loading'}
                            title={
                              canCancel
                                ? undefined
                                : 'Отменить можно не позднее чем за 24 часа до занятия'
                            }
                            onClick={() => handleCancelBooking(booking.id)}
                          >
                            Отменить
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </>
      )}
    </div>
  );
};

export default MyServices;
