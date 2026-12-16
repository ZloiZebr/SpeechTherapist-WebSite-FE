import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@/api/client';
import styles from './ArticleCreate.module.css';

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Транслитерация для автогенерации slug из заголовка
const TRANSLIT = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh',
  з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c',
  ч: 'ch', ш: 'sh', щ: 'sch', ъ: '', ы: 'y', ь: '', э: 'e',
  ю: 'yu', я: 'ya',
};

const slugify = (text) =>
  text
    .toLowerCase()
    .split('')
    .map((ch) => TRANSLIT[ch] ?? ch)
    .join('')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const EMPTY_FORM = {
  title: '',
  slug: '',
  slugEdited: false,
  summary: '',
  content: '',
  cover_image_url: '',
  is_published: false,
};

const ArticleCreate = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState('idle'); // idle | saving | succeeded | failed
  const [errorMessage, setErrorMessage] = useState('');

  const [drafts, setDrafts] = useState([]);
  const [draftsStatus, setDraftsStatus] = useState('idle'); // idle | loading | failed | succeeded
  const [publishingSlug, setPublishingSlug] = useState(null);
  const [deletingSlug, setDeletingSlug] = useState(null);

  const loadDrafts = useCallback(async () => {
    setDraftsStatus('loading');
    try {
      const response = await api.get('/articles', {
        params: { is_published: false, page: 1, size: 50 },
      });
      setDrafts(response.data.articles ?? []);
      setDraftsStatus('succeeded');
    } catch {
      setDraftsStatus('failed');
    }
  }, []);

  useEffect(() => {
    loadDrafts();
  }, [loadDrafts]);

  const handleChange = (field) => (event) => {
    const value =
      field === 'is_published' ? event.target.checked : event.target.value;
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !prev.slugEdited) {
        next.slug = slugify(value);
      }
      if (field === 'slug') {
        next.slugEdited = true;
      }
      return next;
    });
  };

  const handlePublish = async (slug) => {
    setPublishingSlug(slug);
    try {
      await api.patch(`/articles/${slug}`, { is_published: true });
      await loadDrafts(); // опубликованная статья уйдёт из черновиков
    } catch {
      setErrorMessage('Не удалось опубликовать черновик. Попробуйте ещё раз.');
    } finally {
      setPublishingSlug(null);
    }
  };

  const handleDelete = async (slug) => {
    if (!window.confirm(`Удалить черновик «${slug}» без возможности восстановления?`)) {
      return;
    }
    setDeletingSlug(slug);
    try {
      await api.delete(`/articles/${slug}`);
      setDrafts((prev) => prev.filter((draft) => draft.slug !== slug));
    } catch {
      setErrorMessage('Не удалось удалить черновик. Попробуйте ещё раз.');
    } finally {
      setDeletingSlug(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage('');

    if (!SLUG_PATTERN.test(form.slug)) {
      setErrorMessage(
        'URL может содержать только латинские буквы, цифры и дефис между словами',
      );
      return;
    }

    try {
      setStatus('saving');
      const payload = {
        slug: form.slug,
        title: form.title,
        summary: form.summary.trim() || null,
        content: form.content,
        cover_image_url: form.cover_image_url.trim() || null,
        is_published: form.is_published,
      };
      await api.post('/articles', payload);
      setStatus('succeeded');
      loadDrafts(); // обновляем список черновиков на всякий случай
    } catch (error) {
      setStatus('failed');
      const detail = error?.response?.data?.detail;
      setErrorMessage(
        typeof detail === 'string'
          ? detail
          : 'Не удалось сохранить статью. Проверьте поля и попробуйте ещё раз.',
      );
    }
  };

  if (status === 'succeeded') {
    return (
      <div className={styles.section}>
        <h2 className={styles.title}>Новая статья</h2>
        <p className={styles.ok}>
          Статья {form.is_published ? 'опубликована' : 'сохранена как черновик'} ✓
        </p>
        <div className={styles.actions}>
          <Link
            to={`/articles/${form.slug}`}
            className={styles.linkButton}
            onClick={() => setStatus('idle')}
          >
            Открыть статью
          </Link>
          <button
            type="button"
            className={styles.againButton}
            onClick={() => {
              setForm(EMPTY_FORM);
              setStatus('idle');
            }}
          >
            Написать ещё
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.section}>
      <h2 className={styles.title}>Новая статья</h2>

      {errorMessage && <p className={styles.err}>{errorMessage}</p>}

      <form className={styles.form} onSubmit={handleSubmit}>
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
          URL (slug) *
          <input
            className={styles.input}
            value={form.slug}
            onChange={handleChange('slug')}
            maxLength={255}
            placeholder="avto-generatsiya-iz-zagolovka"
            required
          />
          <span className={styles.hint}>
            Латиница, цифры и дефис. Пример: kak-razvivat-rech-u-malysha
          </span>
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
          <span className={styles.hint}>{form.summary.length} / 500</span>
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
          Ссылка на обложку (необязательно)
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
          <span>Опубликовать сразу (иначе сохранить как черновик)</span>
        </label>

        <button
          type="submit"
          className={styles.submit}
          disabled={status === 'saving'}
        >
          {status === 'saving' ? 'Сохраняю...' : 'Сохранить статью'}
        </button>
      </form>

      <h2 className={styles.title}>Черновики</h2>

      {draftsStatus === 'loading' && (
        <p className={styles.draftsNote}>Загружаю черновики...</p>
      )}
      {draftsStatus === 'failed' && (
        <p className={styles.err}>Не удалось загрузить черновики</p>
      )}
      {draftsStatus === 'succeeded' && drafts.length === 0 && (
        <p className={styles.draftsNote}>Черновиков пока нет</p>
      )}

      {drafts.length > 0 && (
        <ul className={styles.draftsList}>
          {drafts.map((draft) => (
            <li key={draft.slug} className={styles.draftItem}>
              <div className={styles.draftInfo}>
                <Link to={`/articles/${draft.slug}`} className={styles.draftTitle}>
                  {draft.title}
                </Link>
                <span className={styles.draftMeta}>черновик</span>
              </div>
              <div className={styles.draftActions}>
                <button
                  type="button"
                  className={styles.publishButton}
                  disabled={publishingSlug === draft.slug || deletingSlug === draft.slug}
                  onClick={() => handlePublish(draft.slug)}
                >
                  {publishingSlug === draft.slug ? 'Публикую...' : 'Опубликовать'}
                </button>
                <button
                  type="button"
                  className={styles.deleteButton}
                  disabled={publishingSlug === draft.slug || deletingSlug === draft.slug}
                  onClick={() => handleDelete(draft.slug)}
                >
                  {deletingSlug === draft.slug ? 'Удаляю...' : 'Удалить'}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default ArticleCreate;
