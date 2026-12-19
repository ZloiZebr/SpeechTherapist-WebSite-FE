import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, selectAuthStatus, selectAuthError } from '@/store/slices/auth';

import styles from './Register.module.css';

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectAuthStatus);
  const error = useSelector(selectAuthError);

  const [form, setForm] = useState({ email: '', name: '', surname: '', password: '' });
  const [validationErrors, setValidationErrors] = useState({});
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const setField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const validateForm = () => {
    const errors = {};
    if (!form.name) errors.name = 'Введите имя';
    if (!form.surname) errors.surname = 'Введите фамилию';
    if (!form.email || !/\S+@\S+\.\S+/.test(form.email)) errors.email = 'Введите корректный email';
    if (!form.password || form.password.length < 8) errors.password = 'Пароль должен быть минимум 8 символов';
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validateForm();

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    try {
      await dispatch(register({
        email: form.email,
        password: form.password,
        name: form.name,
        surname: form.surname,
      })).unwrap();
      setShowSuccessModal(true); // вместо мгновенного редиректа — показываем модалку
    } catch (error) {
      console.error('Ошибка регистрации:', error);
      setValidationErrors({ general: error.message });
    }
  };

  const handleCloseModal = () => {
    setShowSuccessModal(false);
    navigate('/'); // после регистрации пользователь уже авторизован
  };

  return (
    <section className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1>Регистрация</h1>

        <label>
          Имя
          <input
            value={form.name}
            onChange={setField('name')}
            required
          />
          {validationErrors.name && <span className={styles.error}>{validationErrors.name}</span>}
        </label>

        <label>
          Фамилия
          <input
            value={form.surname}
            onChange={setField('surname')}
            required
          />
          {validationErrors.surname && <span className={styles.error}>{validationErrors.surname}</span>}
        </label>

        <label>
          Email
          <input
            type="email"
            value={form.email}
            onChange={setField('email')}
            required
          />
          {validationErrors.email && <span className={styles.error}>{validationErrors.email}</span>}
        </label>

        <label>
          Пароль (минимум 8 символов)
          <input
            type="password"
            minLength={8}
            value={form.password}
            onChange={setField('password')}
            required
          />
          {validationErrors.password && <span className={styles.error}>{validationErrors.password}</span>}
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Создаём...' : 'Зарегистрироваться'}
        </button>

        <p className={styles.hint}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>

      {showSuccessModal && (
        <div className={styles.modalOverlay} onClick={handleCloseModal}>
          <div
            className={styles.modal}
            onClick={(e) => e.stopPropagation()} // клик внутри не закрывает окно
            role="dialog"
            aria-modal="true"
          >
            <h2 className={styles.modalTitle}>Регистрация успешна!</h2>
            <p className={styles.modalText}>
              Теперь вы можете войти в личный кабинет.
            </p>
            <button
              type="button"
              className={styles.modalButton}
              onClick={handleCloseModal}
            >
              Продолжить
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default Register;
