// src/pages/ServicesPage/ServicesPage.jsx
import styles from './ServicesPage.module.css';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  fetchServices,
  purchaseService,
  selectServices,
  selectServicesStatus,
  selectServicesError,
  selectPurchaseStatus,
  selectPurchaseError,
  selectLastPurchasedServiceId,
} from '@/store/slices/services';
import { selectIsAuthenticated, selectUserId } from '@/store/slices/auth';

const formatPrice = (price) => `${Number(price).toLocaleString('ru-RU')} ₽`;

const formatDuration = (minutes) => {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
};

const ServicesPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const services = useSelector(selectServices);
  const status = useSelector(selectServicesStatus);
  const error = useSelector(selectServicesError);
  const purchaseStatus = useSelector(selectPurchaseStatus);
  const purchaseError = useSelector(selectPurchaseError);
  const lastPurchasedId = useSelector(selectLastPurchasedServiceId);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userId = useSelector(selectUserId);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchServices());
    }
  }, [dispatch, status]);

  const handlePurchase = (serviceId) => {
    if (!isAuthenticated || !userId) return;
    dispatch(purchaseService({ userId, serviceId }));
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Услуги кабинета</h1>
      <p className={styles.subtitle}>
        Занятия и абонементы. Нажмите «Получить услугу», чтобы оформить её на себя.
      </p>

      <div className={styles.procedureWrap}>
        <Link to="/procedure" className={styles.procedureBtn}>
          Порядок оказания услуг
        </Link>
      </div>

      {status === 'loading' && <p className={styles.note}>Загрузка услуг...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}
      {purchaseStatus === 'failed' && <p className={styles.noteError}>{purchaseError}</p>}

      {status === 'succeeded' && services.length === 0 && (
        <p className={styles.note}>Сейчас услуги не доступны — загляните позже</p>
      )}

      {status === 'succeeded' && services.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Услуга</th>
              <th>Описание</th>
              <th>Стоимость</th>
              <th>Длительность</th>
              <th>Количество занятий</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {services.map((service) => {
              const isPurchased = service.id === lastPurchasedId;
              return (
                <tr key={service.id}>
                  <td className={styles.nameCell}>{service.name}</td>
                  <td className={styles.descCell}>{service.description}</td>
                  <td className={styles.priceCell}>{formatPrice(service.price)}</td>
                  <td className={styles.centerCell}>{formatDuration(service.duration_minutes)}</td>
                  <td className={styles.centerCell}>{service.quantity}</td>
                  <td className={styles.actionCell}>
                    {isAuthenticated ? (
                      isPurchased ? (
                        <div className={styles.purchasedBlock}>
                          <span className={styles.purchasedNote}>Услуга оформлена ✓</span>
                          <button
                            type="button"
                            className={styles.linkButton}
                            onClick={() => navigate('/my-services')}
                          >
                            Мои услуги
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className={styles.purchaseButton}
                          disabled={purchaseStatus === 'loading'}
                          onClick={() => handlePurchase(service.id)}
                        >
                          Получить услугу
                        </button>
                      )
                    ) : (
                      <span className={styles.authNote}>Войдите, чтобы оформить</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default ServicesPage;
