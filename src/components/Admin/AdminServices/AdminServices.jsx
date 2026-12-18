// src/components/Admin/AdminServices/AdminServices.jsx
import styles from './AdminServices.module.css';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deactivateAdminService,
  selectAdminServices,
  selectAdminStatus,
  selectAdminError,
  selectServiceFormStatus,
  selectServiceFormError,
  selectDeactivateStatus,
  selectDeactivateError,
} from '@/store/slices/services';

const formatPrice = (price) => `${Number(price).toLocaleString('ru-RU')} ₽`;

const formatDuration = (minutes) => {
  if (minutes < 60) return `${minutes} мин`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} ч ${rest} мин` : `${hours} ч`;
};

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  duration_minutes: '',
  quantity: 1,
  is_active: true,
};

const AdminServices = () => {
  const dispatch = useDispatch();

  const services = useSelector(selectAdminServices);
  const status = useSelector(selectAdminStatus);
  const error = useSelector(selectAdminError);
  const formStatus = useSelector(selectServiceFormStatus);
  const formError = useSelector(selectServiceFormError);
  const deactivateStatus = useSelector(selectDeactivateStatus);
  const deactivateError = useSelector(selectDeactivateError);

  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchAdminServices());
    }
  }, [dispatch, status]);

  const handleChange = (field) => (e) => {
    const value =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  const handleEdit = (service) => {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description,
      price: String(service.price),
      duration_minutes: String(service.duration_minutes),
      quantity: service.quantity,
      is_active: service.is_active,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      duration_minutes: Number(form.duration_minutes),
      quantity: Number(form.quantity),
      is_active: form.is_active,
    };
    if (editingId) {
      dispatch(updateAdminService({ serviceId: editingId, ...payload }))
        .unwrap()
        .then(resetForm);
    } else {
      dispatch(createAdminService(payload))
        .unwrap()
        .then(resetForm);
    }
  };

  const handleDeactivate = (service) => {
    if (
      window.confirm(
        `Деактивировать услугу «${service.name}»? Она исчезнет из каталога, но останется у уже оформивших её клиентов.`,
      )
    ) {
      dispatch(deactivateAdminService(service.id));
    }
  };

  const handleActivate = (service) => {
    dispatch(
      updateAdminService({
        serviceId: service.id,
        name: service.name,
        description: service.description,
        price: Number(service.price),
        duration_minutes: Number(service.duration_minutes),
        quantity: Number(service.quantity),
        is_active: true,
      }),
    );
  };

  // активные сверху, деактивированные бледным — внизу
  const activeServices = services.filter((s) => s.is_active);
  const inactiveServices = services.filter((s) => !s.is_active);
  const sorted = [...activeServices, ...inactiveServices];

  const busy = formStatus === 'loading';

  return (
    <div className={styles.block}>
      <h2 className={styles.title}>Управление услугами</h2>

      {status === 'loading' && <p className={styles.note}>Загрузка услуг...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}
      {deactivateStatus === 'failed' && (
        <p className={styles.noteError}>{deactivateError}</p>
      )}

      {status === 'succeeded' && (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Услуга</th>
                <th>Описание</th>
                <th>Стоимость</th>
                <th>Длительность</th>
                <th>Занятий</th>
                <th />
                <th />
              </tr>
            </thead>
            <tbody>
              {sorted.map((service) => (
                <tr
                  key={service.id}
                  className={service.is_active ? '' : styles.inactiveRow}
                >
                  <td className={styles.nameCell}>{service.name}</td>
                  <td className={styles.descCell}>{service.description}</td>
                  <td className={styles.centerCell}>
                    {formatPrice(service.price)}
                  </td>
                  <td className={styles.centerCell}>
                    {formatDuration(service.duration_minutes)}
                  </td>
                  <td className={styles.centerCell}>{service.quantity}</td>
                  <td className={styles.buttonCell}>
                    <button
                      type="button"
                      className={styles.editButton}
                      disabled={deactivateStatus === 'loading'}
                      onClick={() => handleEdit(service)}
                    >
                      Редактировать
                    </button>
                  </td>
                  <td className={styles.buttonCell}>
                    {service.is_active ? (
                      <button
                        type="button"
                        className={styles.deactivateButton}
                        disabled={deactivateStatus === 'loading'}
                        onClick={() => handleDeactivate(service)}
                      >
                        Деактивировать
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.activateButton}
                        disabled={deactivateStatus === 'loading'}
                        onClick={() => handleActivate(service)}
                      >
                        Активировать
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Отдельный блок: создание / редактирование услуги ── */}
      <div className={styles.formBlock}>
        <h3 className={styles.formTitle}>
          {editingId
            ? `Редактирование услуги №${editingId}`
            : 'Новая услуга'}
        </h3>
        {formStatus === 'failed' && (
          <p className={styles.noteError}>{formError}</p>
        )}
        {formStatus === 'succeeded' && !editingId && (
          <p className={styles.noteSuccess}>Услуга создана</p>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          <label className={styles.field}>
            <span className={styles.label}>Название</span>
            <input
              className={styles.input}
              value={form.name}
              onChange={handleChange('name')}
              minLength={3}
              maxLength={100}
              required
            />
          </label>

          <label className={styles.field}>
            <span className={styles.label}>Описание</span>
            <textarea
              className={styles.textarea}
              value={form.description}
              onChange={handleChange('description')}
              maxLength={500}
              required
            />
          </label>

          <div className={styles.rowThree}>
            <label className={styles.field}>
              <span className={styles.label}>Стоимость, ₽</span>
              <input
                className={styles.input}
                type="number"
                min="1"
                step="0.01"
                value={form.price}
                onChange={handleChange('price')}
                required
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Длительность, мин</span>
              <input
                className={styles.input}
                type="number"
                min="1"
                value={form.duration_minutes}
                onChange={handleChange('duration_minutes')}
                required
              />
            </label>

            <label className={styles.field}>
              <span className={styles.label}>Занятий в абонементе</span>
              <input
                className={styles.input}
                type="number"
                min="1"
                value={form.quantity}
                onChange={handleChange('quantity')}
                required
              />
            </label>
          </div>

          <label className={styles.checkboxRow}>
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={handleChange('is_active')}
            />
            <span>Услуга доступна в каталоге</span>
          </label>

          <div className={styles.formActions}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={busy}
            >
              {busy
                ? 'Сохраняю...'
                : editingId
                  ? 'Сохранить изменения'
                  : 'Создать услугу'}
            </button>
            <button
              type="button"
              className={styles.ghostButton}
              onClick={resetForm}
            >
              Отменить
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminServices;
