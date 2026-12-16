// pages/GalleryPage/GalleryPage.jsx
import styles from './GalleryPage.module.css';
import { useEffect, useState } from 'react';
import { api } from '@/api/client';

const TABS = [
  { id: 'gallery_photo', label: 'Фото' },
  { id: 'gallery_video', label: 'Видео' },
];

const GalleryPage = () => {
  const [tab, setTab] = useState('gallery_photo');
  const [items, setItems] = useState([]);
  const [status, setStatus] = useState('idle'); // idle | loading | failed
  const [zoomed, setZoomed] = useState(null);  // url фото в полноэкранном просмотре

  const loadItems = async (section) => {
    try {
      setStatus('loading');
      const { data } = await api.get('/media', { params: { section } });
      setItems(data);
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };

  useEffect(() => {
    loadItems(tab);
    // при переключении вкладки закрываем просмотр, если был открыт
    setZoomed(null);
  }, [tab]);

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Галерея</h1>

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

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && (
        <p className={styles.noteError}>Не удалось загрузить галерею</p>
      )}
      {status === 'idle' && items.length === 0 && (
        <p className={styles.note}>Здесь пока пусто — загляните позже</p>
      )}

      {status === 'idle' && items.length > 0 && (
        <div className={tab === 'gallery_photo' ? styles.photoGrid : styles.videoGrid}>
          {items.map((item) => (
            <figure key={item.id} className={styles.card}>
              {item.media_type === 'photo' ? (
                <img
                  src={item.url}
                  alt={item.title || 'Фотография'}
                  className={styles.preview}
                  onClick={() => setZoomed(item.url)}
                />
              ) : (
                <video src={item.url} controls preload="metadata" className={styles.preview} />
              )}
              {item.title && <figcaption className={styles.caption}>{item.title}</figcaption>}
            </figure>
          ))}
        </div>
      )}

      {zoomed && (
        <div className={styles.lightbox} onClick={() => setZoomed(null)}>
          <img src={zoomed} alt="Просмотр фотографии" className={styles.lightboxImage} />
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
