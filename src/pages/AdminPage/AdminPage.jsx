import styles from './AdminPage.module.css';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '@/store/slices/auth';
import CommentsModeration from '@/components/CommentsModeration';
import MediaAdmin from '@/components/Admin/MediaAdmin/MediaAdmin';
import ArticleCreate from './ArticleCreate/ArticleCreate';
import AdminWorkingDays from '@/components/AdminWorkingDays';
import AdminServices from '@/components/Admin/AdminServices';
import AdminBookings from '@/components/AdminBookings';
import AdminFeedback from '@/components/AdminFeedback';
import AdminUsers from '@/components/AdminUsers/AdminUsers';
import ProfileData from '@/components/ProfileData'
import AdminSchedule from '@/components/AdminSchedule';
import ReviewsModeration from '@/components/ReviewsModeration/ReviewsModeration';


// порядок кнопок в ассайде
const SECTIONS = [
  { id: 'questions', label: 'Вопросы пользователей' },
  { id: 'moderation', label: 'Модерация' },
  { id: 'booking', label: 'Бронирование' },
  { id: 'workingDays', label: 'Управление рабочими днями' },
  { id: 'media', label: 'Добавление медиа' },
  { id: 'services', label: 'Управление услугами' },
  { id: 'articles', label: 'Создание статей' },
  { id: 'users', label: 'Управление пользователями' },
  { id: 'stats', label: 'Статистика' },
  { id: 'shedule', label: 'Мое расписание' },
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
          {activeSection === 'questions' && <AdminFeedback />}
          {activeSection === 'booking' && <AdminBookings />}
          {activeSection === 'workingDays' && <AdminWorkingDays />}
          {activeSection === 'moderation' && (
            <>
              <CommentsModeration />
              <ReviewsModeration />
            </>
          )}
          {activeSection === 'media' && <MediaAdmin />}
          {activeSection === 'services' && <AdminServices />}
          {activeSection === 'articles' && <ArticleCreate />}
          {activeSection === 'users' && <AdminUsers />}
          {activeSection === 'stats' && (
            <p className={styles.placeholder}>Раздел «Статистика» — в разработке</p>
          )}
          {activeSection === 'shedule' && <AdminSchedule />}
          {activeSection === 'profile' && <ProfileData />}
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
