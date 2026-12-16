import { useState, useEffect } from 'react';
import { api } from '@/api/client';
import styles from './ArticleEditModal.module.css';

const ArticleEditModal = ({ slug, onClose, onSaved }) => {
  const [form, setForm] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | idle | saving | failed
  const [errorMessage, setErrorMessage] = useState('');

  // Полная статья грузится при открытии окна — в списке content отсутствует
  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await api.get(`/articles/${slug}`);
        const article = response.data;
        if (!cancelled) {
          setForm({
            title: article.title,
            summary: article.summary ?? '',
            content: article.content,
            cover_image_url: article.cover_image_url ?? '',
            is_published: article.is_published,
          });
          setStatus('idle');
        }
      } catch {
        if (!cancelled) setStatus('failed');
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  // Закрытие по Esc
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleChange = (field) => (event) => {
    const value =
      field === 'is_published' ? event.target.checked : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setErrorMessage('');
    setStatus('saving');
    try {
      await api.patch(`/articles/${slug}`, {
        title: form.title,
        summary: form.summary.trim() || null,
        content: form.content,
        cover_image_url: form.cover_image_url.trim() || null,
        is_published: form.is_published,
      });
      onSaved();
    } catch (error) {
      setStatus('idle');
      const detail = error?.response?.data?.detail;
      setErrorMessage(
        typeof detail === 'string'
          ? detail
          : 'Не удалось сохранить изменения. Попробуйте ещё раз.',
      );
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className={styles.closeButton} onClick={onClose}>
          ×
        </button>

        <h3 className={styles.title}>Редактирование статьи</h3>

        {status === 'loading' && <p className={styles.note}>Загружаю статью...</p>}
        {status === 'failed' && (
          <p className={styles.err}>Не удалось загрузить статью</p>
        )}

        {form && (
          <form className={styles.form} onSubmit={handleSave}>
            {errorMessage && <p className={styles.err}>{errorMessage}</p>}

            <label className={styles.label}>
              Заголовок *
              <input
                className={styles.input}
                value={form.title}
                onChange={handleChange('title')}
                maxLength={255}
                required
              />
            </label>

            <label className={styles.label}>
              Краткое описание (до 500 символов)
              <textarea
                className={`${styles.input} ${styles.textareaShort}`}
                value={form.summary}
                onChange={handleChange('summary')}
                maxLength={500}
                rows={3}
              />
            </label>

            <label className={styles.label}>
              Текст статьи *
              <textarea
                className={`${styles.input} ${styles.textarea}`}
                value={form.content}
                onChange={handleChange('content')}
                required
              />
            </label>

            <label className={styles.label}>
              Ссылка на обложку
              <input
                className={styles.input}
                value={form.cover_image_url}
                onChange={handleChange('cover_image_url')}
                maxLength={500}
                placeholder="https://..."
              />
            </label>

            <label className={styles.checkboxRow}>
              <input
                type="checkbox"
                className={styles.checkbox}
                checked={form.is_published}
                onChange={handleChange('is_published')}
              />
              <span>Опубликована</span>
            </label>

            <div className={styles.actions}>
              <button
                type="submit"
                className={styles.saveButton}
                disabled={status === 'saving'}
              >
                {status === 'saving' ? 'Сохраняю...' : 'Сохранить'}
              </button>
              <button
                type="button"
                className={styles.cancelButton}
                onClick={onClose}
                disabled={status === 'saving'}
              >
                Отмена
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ArticleEditModal;
