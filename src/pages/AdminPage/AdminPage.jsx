import styles from './AdminPage.module.css';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '@/store/slices/auth';
import CommentsModeration from '@/components/CommentsModeration';
import MediaAdmin from '@/components/Admin/MediaAdmin/MediaAdmin';
import ArticleCreate from './ArticleCreate/ArticleCreate';
import AdminWorkingDays from '@/components/AdminWorkingDays';

// порядок кнопок в ассайде
const SECTIONS = [
  { id: 'questions', label: 'Вопросы пользователей' },
  { id: 'booking', label: 'Бронирование' },
  { id: 'workingDays', label: 'Управление рабочими днями' },
  { id: 'moderation', label: 'Модерация' },
  { id: 'media', label: 'Добавление медиа' },
  { id: 'services', label: 'Управление услугами' },
  { id: 'articles', label: 'Создание статей' },
  { id: 'users', label: 'Управление пользователями' },
  { id: 'stats', label: 'Статистика' },
  { id: 'profile', label: 'Мои данные' },
];

const AdminPage = () => {
  const [activeSection, setActiveSection] = useState('moderation');
  const user = useSelector(selectUser);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Панель администратора</h1>

      <div className={styles.layout}>
        {/* Контент слева */}
        <main className={styles.content}>
          {activeSection === 'questions' && (
            <p className={styles.placeholder}>Раздел «Вопросы пользователей» — в разработке</p>
          )}
          {activeSection === 'booking' && (
            <p className={styles.placeholder}>Раздел «Бронирование» — в разработке</p>
          )}
          {activeSection === 'workingDays' && <AdminWorkingDays />}
          {activeSection === 'moderation' && <CommentsModeration />}
          {activeSection === 'media' && <MediaAdmin />}
          {activeSection === 'services' && (
            <p className={styles.placeholder}>Раздел «Управление услугами» — в разработке</p>
          )}
          {activeSection === 'articles' && <ArticleCreate />}
          {activeSection === 'users' && (
            <p className={styles.placeholder}>Раздел «Управление пользователями» — в разработке</p>
          )}
          {activeSection === 'stats' && (
            <p className={styles.placeholder}>Раздел «Статистика» — в разработке</p>
          )}
          {activeSection === 'profile' && (
            <div className={styles.profileBlock}>
              <h2 className={styles.profileTitle}>Мои данные</h2>
              <p className={styles.profileRow}>
                <span className={styles.profileLabel}>Имя:</span> {user?.name}
              </p>
              <p className={styles.profileRow}>
                <span className={styles.profileLabel}>Фамилия:</span> {user?.surname}
              </p>
              <p className={styles.profileRow}>
                <span className={styles.profileLabel}>Email:</span> {user?.email}
              </p>
            </div>
          )}
        </main>

        {/* Ассайд с навигацией справа */}
        <aside className={styles.aside}>
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              className={`${styles.asideButton} ${activeSection === section.id ? styles.asideButtonActive : ''}`}
              onClick={() => setActiveSection(section.id)}
            >
              {section.label}
            </button>
          ))}
        </aside>
      </div>
    </div>
  );
};

export default AdminPage;
