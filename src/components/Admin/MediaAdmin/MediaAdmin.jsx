// components/Admin/MediaAdmin/MediaAdmin.jsx
import styles from './MediaAdmin.module.css';
import { useState } from 'react';
import GalleryTab from './GalleryTab';
import CarouselTab from './CarouselTab';

const TABS = [
  { id: 'gallery', label: 'Галерея' },
  { id: 'carousel', label: 'Карусель' },
];

const MediaAdmin = () => {
  const [tab, setTab] = useState('gallery');

  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>Добавление медиа-файлов</h2>

      <div className={styles.tabs}>
        {TABS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className={tab === id ? styles.tabActive : styles.tab}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'gallery' && <GalleryTab />}
      {tab === 'carousel' && <CarouselTab />}
    </div>
  );
};

export default MediaAdmin;
