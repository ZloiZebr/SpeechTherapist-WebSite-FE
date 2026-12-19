// src/components/ReviewsModeration/ReviewsModeration.jsx
import styles from './ReviewsModeration.module.css';
import { useEffect, useState } from 'react';
import { api } from '@/api/client';
import RejectReasonModal from '@/components/RejectReasonModal/RejectReasonModal';

const ReviewsModeration = () => {
  const [reviews, setReviews] = useState([]);
  const [status, setStatus] = useState('idle');
  const [rejectId, setRejectId] = useState(null);
  const [actionError, setActionError] = useState(null);

  const loadPending = async () => {
    try {
      setStatus('loading');
      const { data } = await api.get('/reviews/pending');
      setReviews(data);
      setStatus('succeeded');
    } catch {
      setStatus('failed');
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  const handleApprove = async (reviewId) => {
    try {
      await api.patch(`/reviews/${reviewId}/approve`);
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch {
      setStatus('failed');
    }
  };

  // вызывается из модалки с указанной причиной
  const handleReject = async (reason) => {
    try {
      await api.patch(`/reviews/${rejectId}/reject`, { reason });
      setReviews((prev) => prev.filter((r) => r.id !== rejectId));
      setRejectId(null);
    } catch {
      setActionError('Не удалось отклонить отзыв');
    }
  };

  return (
    <div className={styles.section}>
      <h2 className={styles.subtitle}>Отзывы на модерации</h2>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && (
        <p className={styles.noteError}>Не удалось загрузить очередь модерации</p>
      )}
      {status === 'succeeded' && reviews.length === 0 && (
        <p className={styles.note}>Новых отзывов на модерации нет</p>
      )}

      {status === 'succeeded' &&
        reviews.map((review) => (
          <div key={review.id} className={styles.item}>
            <div className={styles.headerRow}>
              <span className={styles.rating}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <span
                    key={i}
                    className={i <= review.rating ? styles.flowerActive : styles.flower}
                  >
                    🌸
                  </span>
                ))}
              </span>
              <span className={styles.author}>{review.author_name || 'Пользователь'}</span>
            </div>

            <p className={styles.content}>{review.content}</p>

            <div className={styles.meta}>
              <span className={styles.date}>
                {new Date(review.created_at).toLocaleString('ru-RU', {
                  day: 'numeric',
                  month: 'numeric',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
              {actionError && <span className={styles.errorNote}>{actionError}</span>}
            </div>

            <div className={styles.actions}>
              <button
                type="button"
                className={styles.approveButton}
                onClick={() => handleApprove(review.id)}
              >
                Одобрить
              </button>
              <button
                type="button"
                className={styles.rejectButton}
                onClick={() => setRejectId(review.id)}
              >
                Отклонить
              </button>
            </div>
          </div>
        ))}

      {rejectId !== null && (
        <RejectReasonModal
          title="Отклонение отзыва"
          onConfirm={handleReject}
          onClose={() => setRejectId(null)}
        />
      )}
    </div>
  );
};

export default ReviewsModeration;
