import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchUsers,
  blockUser,
  unblockUser,
  setUserRole,
  selectAdminUsers,
  selectAdminUsersStatus,
  selectAdminUsersError,
} from '@/store/slices/adminUsers';
import styles from './AdminUsers.module.css';

const pluralYears = (n) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'год';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года';
  return 'лет';
};

const AdminUsers = () => {
  const dispatch = useDispatch();
  const users = useSelector(selectAdminUsers);
  const status = useSelector(selectAdminUsersStatus);
  const error = useSelector(selectAdminUsersError);

  // { title, message, confirmLabel, onConfirm }
  const [confirm, setConfirm] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    dispatch(fetchUsers());
  }, [dispatch]);

  const askConfirm = (title, message, confirmLabel, onConfirm) => {
    setActionError(null);
    setConfirm({ title, message, confirmLabel, onConfirm });
  };

  const handleConfirm = async () => {
    try {
      await confirm.onConfirm();
      setConfirm(null);
    } catch (e) {
      // thunk бросил ошибку (throw new Error(detail)) — показываем её в модалке
      setActionError(e.message || 'Произошла ошибка');
    }
  };

  const handleBlock = (user) =>
    askConfirm(
      'Блокировка пользователя',
      `Заблокировать ${user.name} ${user.surname} (${user.email})? Он больше не сможет войти в аккаунт.`,
      'Заблокировать',
      () => dispatch(blockUser(user.id)),
    );

  const handleUnblock = (user) =>
    askConfirm(
      'Разблокировка пользователя',
      `Разблокировать ${user.name} ${user.surname} (${user.email})?`,
      'Разблокировать',
      () => dispatch(unblockUser(user.id)),
    );

  const handlePromote = (user) =>
    askConfirm(
      'Назначение администратором',
      `Назначить ${user.name} ${user.surname} (${user.email}) администратором? Он получит доступ к панели управления.`,
      'Назначить админом',
      () => dispatch(setUserRole({ userId: user.id, role: 'admin' })),
    );

  const handleDemote = (user) =>
    askConfirm(
      'Снятие прав администратора',
      `Снять роль администратора с ${user.name} ${user.surname} (${user.email})?`,
      'Снять админа',
      () => dispatch(setUserRole({ userId: user.id, role: 'client' })),
    );

  return (
    <div className={styles.section}>
      <h2 className={styles.sectionTitle}>Управление пользователями</h2>

      {status === 'loading' && <p className={styles.note}>Загрузка…</p>}
      {status === 'failed' && <p className={styles.error}>{error}</p>}

      {status === 'succeeded' && users.length === 0 && (
        <p className={styles.note}>Пользователей пока нет.</p>
      )}

      {status === 'succeeded' && users.length > 0 && (
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Email</th>
              <th>ФИО</th>
              <th>Дети</th>
              <th>Статус</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className={user.is_active ? '' : styles.blockedRow}>
                <td>{user.email}</td>
                <td>{`${user.surname} ${user.name}`}</td>
                <td>
                  {user.children.length === 0
                    ? '—'
                    : user.children.map((child) => (
                        <div key={child.id}>
                          {`${child.surname} ${child.name}. (${child.age} ${pluralYears(child.age)})`}
                        </div>
                      ))}
                </td>
                <td>
                  {user.role === 'admin' ? 'Администратор' : 'Пользователь'}
                  {!user.is_active && <span className={styles.blockedTag}>заблокирован</span>}
                </td>
                <td>
                  <div className={styles.actions}>
                    {user.role === 'admin' ? (
                      <button
                        type="button"
                        className={styles.button}
                        onClick={() => handleDemote(user)}
                      >
                        Снять админа
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.button}
                        onClick={() => handlePromote(user)}
                      >
                        Назначить админом
                      </button>
                    )}
                    {!user.is_active ? (
                      <button
                        type="button"
                        className={styles.button}
                        onClick={() => handleUnblock(user)}
                      >
                        Разблокировать
                      </button>
                    ) : (
                      <button
                        type="button"
                        className={styles.buttonDanger}
                        onClick={() => handleBlock(user)}
                      >
                        Заблокировать
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {confirm && (
        <div className={styles.overlay} role="presentation" onClick={() => setConfirm(null)}>
          <div
            className={styles.modal}
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className={styles.modalTitle}>{confirm.title}</h3>
            <p className={styles.modalMessage}>{confirm.message}</p>
            {actionError && <p className={styles.error}>{actionError}</p>}
            <div className={styles.modalActions}>
              <button type="button" className={styles.button} onClick={() => setConfirm(null)}>
                Отмена
              </button>
              <button type="button" className={styles.buttonDanger} onClick={handleConfirm}>
                {confirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
