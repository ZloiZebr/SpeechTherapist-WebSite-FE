// src/components/ProfileData/PasswordChangeForm.jsx
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '@/store/slices/auth';
import {
  changePassword,
  resetPasswordState,
  selectPasswordStatus,
  selectPasswordError,
  selectPasswordSuccess,
} from '@/store/slices/profile';
import styles from './ProfileData.module.css';

const PasswordChangeForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectPasswordStatus);
  const error = useSelector(selectPasswordError);
  const success = useSelector(selectPasswordSuccess);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');

  const handleSubmit = async () => {
    if (newPassword.length < 8) return;
    if (newPassword !== repeatPassword) return;
    dispatch(changePassword({ old_password: oldPassword, new_password: newPassword }));
  };

  // бэкенд аннулировал все сессии — отправляем на повторный вход
  if (success) {
    setTimeout(async () => {
      await dispatch(logoutUser());
      navigate('/login');
    }, 1500);
  }

  const canSubmit =
    oldPassword && newPassword.length >= 8 && newPassword === repeatPassword && status !== 'loading';

  return (
    <>
      <h3 className={styles.subtitle}>Смена пароля</h3>

      <div className={styles.form}>
        <label className={styles.field}>
          <span className={styles.label}>Текущий пароль</span>
          <input
            type="password"
            className={styles.input}
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Новый пароль</span>
          <input
            type="password"
            className={styles.input}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Минимум 8 символов"
            autoComplete="new-password"
          />
        </label>

        <label className={styles.field}>
          <span className={styles.label}>Повторите новый пароль</span>
          <input
            type="password"
            className={styles.input}
            value={repeatPassword}
            onChange={(e) => setRepeatPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>

        {newPassword && repeatPassword && newPassword !== repeatPassword && (
          <p className={styles.errorMessage}>Новый пароль и повтор не совпадают</p>
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.primaryButton}
            disabled={!canSubmit}
            onClick={handleSubmit}
          >
            {status === 'loading' ? 'Меняю...' : 'Сменить пароль'}
          </button>
        </div>

        {success && <p className={styles.okMessage}>Пароль изменён. Выполняется выход...</p>}
        {status === 'failed' && <p className={styles.errorMessage}>{error}</p>}
      </div>
    </>
  );
};

export default PasswordChangeForm;
