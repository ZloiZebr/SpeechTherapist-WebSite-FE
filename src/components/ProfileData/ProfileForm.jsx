// src/components/ProfileData/ProfileForm.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectUser } from '@/store/slices/auth';
import { updateProfile, selectProfileStatus, selectProfileError } from '@/store/slices/profile';
import styles from './ProfileData.module.css';

const ProfileForm = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const status = useSelector(selectProfileStatus);
  const error = useSelector(selectProfileError);

  const [name, setName] = useState('');
  const [surname, setSurname] = useState('');

  useEffect(() => {
    setName(user?.name ?? '');
    setSurname(user?.surname ?? '');
  }, [user]);

  const handleSubmit = () => {
    if (!name.trim() || !surname.trim()) return;
    dispatch(updateProfile({ name: name.trim(), surname: surname.trim() }));
    // если в auth-слайсе есть экшен обновления пользователя — диспатчьте его здесь,
    // чтобы имя сразу обновилось в других частях интерфейса
  };

  return (
    <div className={styles.form}>
      <label className={styles.field}>
        <span className={styles.label}>Имя</span>
        <input
          className={styles.input}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Имя"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Фамилия</span>
        <input
          className={styles.input}
          value={surname}
          onChange={(e) => setSurname(e.target.value)}
          placeholder="Фамилия"
        />
      </label>

      <label className={styles.field}>
        <span className={styles.label}>Email</span>
        <input className={styles.input} value={user?.email ?? ''} disabled />
      </label>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={status === 'loading'}
          onClick={handleSubmit}
        >
          {status === 'loading' ? 'Сохраняю...' : 'Сохранить'}
        </button>
      </div>

      {status === 'succeeded' && <p className={styles.okMessage}>Изменения сохранены</p>}
      {status === 'failed' && <p className={styles.errorMessage}>{error}</p>}
    </div>
  );
};

export default ProfileForm;
