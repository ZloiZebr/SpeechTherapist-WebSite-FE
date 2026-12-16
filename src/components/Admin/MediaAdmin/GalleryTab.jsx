// components/Admin/MediaAdmin/GalleryTab.jsx
import styles from './MediaAdmin.module.css';
import { useEffect, useState } from 'react';
import { api } from '@/api/client';

const GalleryTab = () => {
  const [kind, setKind] = useState('photo'); // 'photo' | 'video'
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('idle'); // idle | loading | uploading | failed

  const section = kind === 'photo' ? 'gallery_photo' : 'gallery_video';

  const loadItems = async () => {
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
    loadItems();
    // перезагружаем список при переключении типа
  }, [section]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('section', section);
    formData.append('file', file);
    if (title.trim()) formData.append('title', title.trim());

    try {
      setStatus('uploading');
      await api.post('/media', formData);
      setFile(null);
      setTitle('');
      // сбрасываем value инпута, чтобы можно было выбрать тот же файл повторно
      e.target.reset();
      await loadItems();
    } catch {
      setStatus('failed');
    }
  };

  const handleDelete = async (itemId) => {
    try {
      await api.delete(`/media/${itemId}`);
      setItems((prev) => prev.filter((item) => item.id !== itemId));
    } catch {
      setStatus('failed');
    }
  };

  return (
    <div>
      <p className={styles.typeLabel}>Выберите тип файлов для добавления:</p>

      <div className={styles.subtabs}>
        <button
          type="button"
          className={kind === 'photo' ? styles.subtabActive : styles.subtab}
          onClick={() => setKind('photo')}
        >
          Фото
        </button>
        <button
          type="button"
          className={kind === 'video' ? styles.subtabActive : styles.subtab}
          onClick={() => setKind('video')}
        >
          Видео
        </button>
      </div>

      <form onSubmit={handleUpload} className={styles.uploadForm}>
        <input
          type="file"
          accept={kind === 'photo' ? 'image/jpeg,image/png,image/webp' : 'video/mp4,video/webm'}
          onChange={(e) => setFile(e.target.files[0] || null)}
          className={styles.fileInput}
        />
        <input
          type="text"
          placeholder="Название (необязательно)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={styles.titleInput}
        />
        <button type="submit" className={styles.uploadButton} disabled={!file || status === 'uploading'}>
          {status === 'uploading' ? 'Загрузка...' : 'Загрузить'}
        </button>
      </form>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && (
        <p className={styles.noteError}>Не удалось выполнить операцию с медиа</p>
      )}
      {status !== 'loading' && items.length === 0 && (
        <p className={styles.note}>Пока ничего не загружено</p>
      )}

      <div className={kind === 'photo' ? styles.photoGrid : styles.videoList}>
        {items.map((item) => (
          <div key={item.id} className={styles.mediaCard}>
            {item.media_type === 'photo' ? (
              <img src={item.url} alt={item.title || 'Фото'} className={styles.mediaPreview} />
            ) : (
              <video src={item.url} controls className={styles.mediaPreview} />
            )}
            {item.title && <p className={styles.mediaTitle}>{item.title}</p>}
            <button
              type="button"
              className={styles.deleteButton}
              onClick={() => handleDelete(item.id)}
            >
              Удалить
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default GalleryTab;
