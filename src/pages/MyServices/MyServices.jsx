// src/components/MyServices/MyServices.jsx
import styles from './MyServices.module.css';
import { useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchMyServices,
  fetchServiceCatalog,
  fetchMyChildren,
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
  const children = useSelector(selectMyChildren);

  useEffect(() => {
    dispatch(fetchMyServices());
    dispatch(fetchServiceCatalog());
    dispatch(fetchMyBookings());
    dispatch(fetchMyChildren());
  }, [dispatch]);

  // справочник детей по id: { id: child }
  const childrenById = useMemo(
    () => Object.fromEntries(children.map((c) => [c.id, c])),
    [children],
  );

  const getServiceInfo = (serviceId) => catalog.find((s) => s.id === serviceId);

  // активные брони: ожидают подтверждения или подтверждены, по возрастанию даты
  const activeBookings = myBookings
    .filter((b) => b.status === 'pending' || b.status === 'confirmed')
    .sort((a, b) => new Date(a.scheduled_at) - new Date(b.scheduled_at));

  // отменённые — от свежих к старым
  const cancelledBookings = myBookings
    .filter((b) => b.status === 'cancelled')
    .sort((a, b) => new Date(b.scheduled_at) - new Date(a.scheduled_at));

  // сумма к оплате: только подтверждённые брони, по фиксированной цене покупки
  const amountDue = activeBookings
    .filter((b) => b.status === 'confirmed')
    .reduce((total, b) => {
      const userService = myServices.find((us) => us.id === b.user_service_id);
      return total + (userService ? Number(userService.fixed_price) : 0);
    }, 0);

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
        })
        .catch((err) => window.alert(err || 'Не удалось отменить бронирование'));
    }
  };

  // имя ребёнка для брони: по child_id из справочника детей
  const childNameOf = (booking) => {
    if (booking.child_id) {
      const child = childrenById[booking.child_id];
      return child ? childLabel(child) : null;
    }
    return null;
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
                            onClick={() =>
                              navigate(`/booking/${us.service_id}`)
                            }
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
            <>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Ребёнок</th>
                    <th>Дата и время</th>
                    <th>Статус</th>
                    <th>Комментарий</th>
                    <th>К оплате</th>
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
                    const childName = childNameOf(booking);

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
                          {childName || '—'}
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
                        <td className={styles.amountCell}>
                          {booking.status === 'confirmed' && userService
                            ? formatPrice(userService.fixed_price)
                            : '—'}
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

              {/* ── Итог к оплате по подтверждённым броням ── */}
              <p className={styles.amountTotal}>
                Итого к оплате: <span>{formatPrice(amountDue)}</span>
              </p>
            </>
          )}

          {/* ── Блок 3: отменённые занятия (в том числе отменённые админом) ── */}
          {cancelledBookings.length > 0 && (
            <>
              <hr className={styles.divider} />
              <h2 className={styles.sectionTitle}>Отменённые занятия</h2>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Ребёнок</th>
                    <th>Дата и время</th>
                    <th>Примечание</th>
                  </tr>
                </thead>
                <tbody>
                  {cancelledBookings.map((booking) => {
                    const userService = myServices.find(
                      (us) => us.id === booking.user_service_id,
                    );
                    const serviceInfo = userService
                      ? getServiceInfo(userService.service_id)
                      : null;
                    return (
                      <tr key={booking.id}>
                        <td className={styles.nameCell}>
                          {serviceInfo
                            ? serviceInfo.name
                            : `Услуга №${booking.user_service_id}`}
                        </td>
                        <td className={styles.centerCell}>
                          {childNameOf(booking) || '—'}
                        </td>
                        <td className={styles.centerCell}>
                          {formatDateTime(booking.scheduled_at)}
                        </td>
                        <td className={styles.notesCell}>
                          {booking.notes || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default MyServices;
  