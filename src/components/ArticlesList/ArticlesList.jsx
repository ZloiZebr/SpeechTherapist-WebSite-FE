// ArticlesList.jsx
import styles from './ArticlesList.module.css';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectArticles, selectArticlesStatus } from '@/store/slices/articles';
import { selectIsAdmin } from '@/store/slices/auth';
import { fetchArticles } from '@/store/slices/articles/thunks';
import { api } from '@/api/client';
import ArticleEditModal from '@/components/ArticleEditModal/ArticleEditModal';

const ArticlesList = () => {
  const dispatch = useDispatch();
  const articles = useSelector(selectArticles) || [];
  const status = useSelector(selectArticlesStatus);
  const isAdmin = useSelector(selectIsAdmin);

  const [editingSlug, setEditingSlug] = useState(null);
  const [deletingSlug, setDeletingSlug] = useState(null);

  // перезагрузка списка тем же способом, каким он загружается при монтировании
  const refresh = () => dispatch(fetchArticles());

  const handleDelete = async (article) => {
    if (!window.confirm(`Удалить статью «${article.title}»? Восстановить будет нельзя.`)) {
      return;
    }
    setDeletingSlug(article.slug);
    try {
      await api.delete(`/articles/${article.slug}`);
      refresh();
    } catch {
      alert('Не удалось удалить статью');
    } finally {
      setDeletingSlug(null);
    }
  };

  if (status === 'loading') return <div className={styles.loading}>Загрузка...</div>;
  if (status === 'failed') return <div className={styles.error}>Ошибка загрузки</div>;

  return (
    <div className={styles.articlesList}>
      <h3 className={styles.title}>Полезные статьи</h3>

      {articles && articles.length > 0 ? (
        <div className={styles.articlesContainer}>
          {articles.map((article) => (
            <div key={article.id} className={styles.articleItem}>
              <Link to={`/articles/${article.slug}`} className={styles.articleLink}>
                <h4 className={styles.articleTitle}>{article.title}</h4>
                <p className={styles.articleSummary}>{article.summary}</p>
              </Link>

              <div className={styles.stats}>
                <div className={styles.likeIcon}>
                  ❤️ <span>{article.likes_count}</span>
                </div>
                <div className={styles.viewIcon}>
                  👀 <span>{article.views_count}</span>
                </div>
              </div>

              {isAdmin && (
                <div className={styles.adminRow}>
                  <button
                    type="button"
                    className={styles.editButton}
                    onClick={() => setEditingSlug(article.slug)}
                  >
                    Редактировать
                  </button>
                  <button
                    type="button"
                    className={styles.deleteButton}
                    disabled={deletingSlug === article.slug}
                    onClick={() => handleDelete(article)}
                  >
                    {deletingSlug === article.slug ? 'Удаляю...' : 'Удалить'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.noArticles}>Нет доступных статей</div>
      )}

      {editingSlug && (
        <ArticleEditModal
          slug={editingSlug}
          onClose={() => setEditingSlug(null)}
          onSaved={() => {
            setEditingSlug(null);
            refresh();
          }}
        />
      )}
    </div>
  );
};

export default ArticlesList;
