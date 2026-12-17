import styles from './CommentsList.module.css';
import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectComments, selectCommentsStatus } from '@/store/slices/articles/selectors';
import { selectIsAuthenticated } from '@/store/slices/auth';
import {
  likeComment,
  unlikeComment,
  dislikeComment,
  undoDislikeComment,
} from '@/store/slices/articles/thunks';

const CommentsList = ({ slug }) => {
  const dispatch = useDispatch();
  const [isVisible, setIsVisible] = useState(false);
  const comments = useSelector(selectComments) || [];
  const status = useSelector(selectCommentsStatus);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  const handleLike = (comment) => {
    if (!isAuthenticated) return;
    dispatch(comment.is_liked_by_me ? unlikeComment(comment.id) : likeComment(comment.id));
  };

  const handleDislike = (comment) => {
    if (!isAuthenticated) return;
    dispatch(
      comment.is_disliked_by_me ? undoDislikeComment(comment.id) : dislikeComment(comment.id),
    );
  };

  return (
    <div className={styles.section}>
      <button
        type="button"
        className={styles.toggleButton}
        onClick={() => setIsVisible(!isVisible)}
      >
        {isVisible ? 'Скрыть комментарии' : 'Показать комментарии'}
      </button>

      {isVisible && (
        <div className={styles.list}>
          {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
          {status === 'failed' && <p className={styles.note}>Не удалось загрузить комментарии</p>}
          {status === 'succeeded' && comments.length === 0 && (
            <p className={styles.note}>Пока нет комментариев — станьте первым!</p>
          )}

          {status === 'succeeded' &&
            comments.map((comment) => (
              <div
                key={comment.id}
                className={`${styles.item} ${comment.is_deleted ? styles.deletedItem : comment.is_approved ? '' : styles.pendingItem}`}
              >
                {comment.is_deleted ? (
                  <>
                    <div className={styles.deletedBlock}>
                      Комментарий удалён модератором
                      {comment.deletion_reason && (
                        <p className={styles.deletedReason}>
                          Причина: {comment.deletion_reason}
                        </p>
                      )}
                    </div>
                    <div className={styles.meta}>
                      <span className={styles.author}>{comment.author_name}</span>
                      <span className={styles.date}>
                        {new Date(comment.created_at).toLocaleString('ru-RU', {
                          day: 'numeric',
                          month: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <p className={styles.content}>{comment.content}</p>

                    <div className={styles.meta}>
                      <span className={styles.author}>{comment.author_name}</span>
                      <span className={styles.date}>
                        {new Date(comment.created_at).toLocaleString('ru-RU', {
                          day: 'numeric',
                          month: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {comment.is_approved ? (
                      <div className={styles.reactions}>
                        <button
                          type="button"
                          className={styles.reactionButton}
                          onClick={() => handleLike(comment)}
                        >
                          {comment.is_liked_by_me ? '❤️' : '🤍'}
                        </button>
                        <span className={styles.count}>{comment.likes_count}</span>

                        <button
                          type="button"
                          className={styles.reactionButton}
                          onClick={() => handleDislike(comment)}
                        >
                          👎
                        </button>
                        <span className={styles.count}>{comment.dislikes_count}</span>
                      </div>
                    ) : (
                      <p className={styles.pending}>Комментарий ожидает модерации</p>
                    )}
                  </>
                )}
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default CommentsList;
