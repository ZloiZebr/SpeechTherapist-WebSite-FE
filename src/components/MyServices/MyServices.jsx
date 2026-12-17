// src/components/MyServices/MyServices.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchServices } from '@/store/slices/services/thunks';
import { selectServices, selectServicesStatus } from '@/store/slices/services/selectors';
import styles from './MyServices.module.css';

const MyServices = () => {
  const dispatch = useDispatch();
  const services = useSelector(selectServices) || [];
  const status = useSelector(selectServicesStatus);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchServices());
    }
  }, [dispatch, status]);

  return (
    <section className={styles.card}>
      <h2 className={styles.title}>Мои услуги</h2>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>Не удалось загрузить услуги</p>}
      {status === 'succeeded' && services.length === 0 && (
        <p className={styles.note}>Пока ничего не добавлено</p>
      )}

      <ul className={styles.list}>
        {services.map((service) => (
          <li key={service.id} className={styles.item}>
            <span className={styles.name}>{service.title}</span>
            <span className={styles.price}>{service.price} ₽</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default MyServices;
