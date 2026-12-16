// ArticleCard.jsx
import styles from './ArticleCard.module.css';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectIsAuthenticated, selectIsAdmin } from '@/store/slices/auth';
import { likeArticle, unlikeArticle, addComment } from '@/store/slices/articles/thunks';
import { Link } from 'react-router-dom';
import CommentsList from '@/components/CommentsList';
import { api } from '@/api/client';

const ArticleCard = ({ article, onEdit, onDeleted }) => {
  const dispatch = useDispatch();
  const [isCommentOpen, setIsCommentOpen] = useState(false);
  const [commentText, setCommentText] = useState('');
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const [isDeleting, setIsDeleting] = useState(false);

  const isLiked = article.is_liked_by_me;

  const handleLike = () => {
    if (!isAuthenticated) return;
    dispatch(isLiked ? unlikeArticle(article.slug) : likeArticle(article.slug));
  };

  const handleSubmitComment = () => {
    if (commentText.trim()) {
      dispatch(addComment({ slug: article.slug, content: commentText }));
      setCommentText('');
      setIsCommentOpen(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`Удалить статью «${article.title}»? Восстановить будет нельзя.`)) {
      return;
    }
    setIsDeleting(true);
    try {
      await api.delete(`/articles/${article.slug}`);
      onDeleted?.(article.slug);
    } catch {
      alert('Не удалось удалить статью');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.card}>
      <div className={styles.contentBlock}>
        <h2 className={styles.title}>
          Тема статьи: <span className={styles.titleText}>{article.title}</span>
        </h2>

        {article.summary && (
          <p className={styles.summary}>
            <span className={styles.label}>Кратко о статье: </span>
            {article.summary}
          </p>
        )}

        <div className={styles.content}>{article.content}</div>
      </div>

      <div className={styles.stats}>
        <button
          type="button"
          className={styles.likeButton}
          onClick={handleLike}
          title={isAuthenticated ? 'Нравится' : 'Войдите, чтобы поставить лайк'}
        >
          {isLiked ? '❤️' : '🤍'}
        </button>
        <span className={styles.likesCount}>{article.likes_count ?? 0}</span>
        <span className={styles.viewsIcon}>👀</span>
        <span className={styles.viewsCount}>{article.views_count ?? 0}</span>
      </div>

      {isAdmin && (
        <div className={styles.adminRow}>
          <button
            type="button"
            className={styles.editButton}
            onClick={() => onEdit?.(article.slug)}
          >
            Редактировать
          </button>
          <button
            type="button"
            className={styles.deleteButton}
            disabled={isDeleting}
            onClick={handleDelete}
          >
            {isDeleting ? 'Удаляю...' : 'Удалить'}
          </button>
        </div>
      )}

      <div className={styles.commentSection}>
        <button
          type="button"
          className={styles.commentButton}
          onClick={() => setIsCommentOpen(!isCommentOpen)}
        >
          Оставить комментарий
        </button>

        {isCommentOpen && (
          <div className={styles.commentForm}>
            {isAuthenticated ? (
              <>
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Ваш комментарий (уйдёт на модерацию)"
                />
                <button type="button" className={styles.sendButton} onClick={handleSubmitComment}>
                  Отправить
                </button>
              </>
            ) : (
              <p className={styles.authNotice}>Чтобы оставить комментарий, войдите на сайт</p>
            )}
          </div>
        )}

      </div>
      <CommentsList slug={article.slug} />
      <div className={styles.navigation}>
        <Link to="/parents" className={styles.navButton}>
          К статьям
        </Link>
        <Link to="/" className={styles.navButton}>
          На главную
        </Link>
      </div>
    </div>
  );
};

export default ArticleCard;
