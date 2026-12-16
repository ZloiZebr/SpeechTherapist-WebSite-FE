// components/Admin/MediaAdmin/CarouselTab.jsx
import styles from './MediaAdmin.module.css';
import { useEffect, useState } from 'react';
import { api } from '@/api/client';

const CarouselTab = () => {
  const [items, setItems] = useState([]);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState('');
  const [status, setStatus] = useState('idle');

  const loadItems = async () => {
    try {
      setStatus('loading');
      const { data } = await api.get('/media', { params: { section: 'carousel' } });
      setItems(data.filter((item) => item.media_type === 'photo'));
      setStatus('idle');
    } catch {
      setStatus('failed');
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    const formData = new FormData();
    formData.append('section', 'carousel');
    formData.append('file', file);
    if (title.trim()) formData.append('title', title.trim());

    try {
      setStatus('uploading');
      await api.post('/media', formData);
      setFile(null);
      setTitle('');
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
      <form onSubmit={handleUpload} className={styles.uploadForm}>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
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
          {status === 'uploading' ? 'Загрузка...' : 'Загрузить фото'}
        </button>
      </form>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && (
        <p className={styles.noteError}>Не удалось выполнить операцию с медиа</p>
      )}
      {status !== 'loading' && items.length === 0 && (
        <p className={styles.note}>В карусели пока нет фотографий</p>
      )}

      <div className={styles.photoGrid}>
        {items.map((item) => (
          <div key={item.id} className={styles.mediaCard}>
            <img src={item.url} alt={item.title || 'Фото карусели'} className={styles.mediaPreview} />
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

export default CarouselTab;
