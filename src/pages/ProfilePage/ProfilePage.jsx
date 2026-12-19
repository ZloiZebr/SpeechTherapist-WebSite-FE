// src/pages/ProfilePage/ProfilePage.jsx
import styles from './ProfilePage.module.css';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProfileData from '@/components/ProfileData';
import BookingHistory from '@/components/BookingHistory/BookingHistory';

// порядок кнопок в ассайде
const SECTIONS = [
  { id: 'profile', label: 'Мои данные' },
  { id: 'history', label: 'История' },
];

const ProfilePage = () => {
  const [activeSection, setActiveSection] = useState('profile');
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Личный кабинет</h1>

      <div className={styles.layout}>
        {/* Контент слева */}
        <main
          className={`${styles.content} ${
            activeSection === 'profile' ? styles.contentProfile : ''
          }`}
        >
          {activeSection === 'profile' && <ProfileData />}
          {activeSection === 'history' && <BookingHistory />}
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
          {/* Отдельная кнопка-ссылка: ведёт на страницу «Мои услуги» */}
          <button
            type="button"
            className={styles.asideButton}
            onClick={() => navigate('/my-services')}
          >
            Мои услуги
          </button>
        </aside>
      </div>
    </div>
  );
};

export default ProfilePage;
