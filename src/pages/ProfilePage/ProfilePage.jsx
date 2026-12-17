// src/pages/ProfilePage/ProfilePage.jsx
import styles from './ProfilePage.module.css';
import { useState } from 'react';
import ProfileData from '@/components/ProfileData';

// порядок кнопок в ассайде
const SECTIONS = [
  { id: 'profile', label: 'Мои данные' },
  { id: 'services', label: 'Мои услуги' },
  { id: 'booking', label: 'Забронировать' },
  { id: 'history', label: 'История' },
];

const ProfilePage = () => {
  const [activeSection, setActiveSection] = useState('profile');

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Личный кабинет</h1>

      <div className={styles.layout}>
        {/* Контент слева */}
        <main className={styles.content}>
          {activeSection === 'profile' && <ProfileData />}
          {activeSection === 'services' && (
            <p className={styles.placeholder}>Раздел «Мои услуги» — в разработке</p>
          )}
          {activeSection === 'booking' && (
            <p className={styles.placeholder}>Раздел «Забронировать» — в разработке</p>
          )}
          {activeSection === 'history' && (
            <p className={styles.placeholder}>Раздел «История» — в разработке</p>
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

export default ProfilePage;
