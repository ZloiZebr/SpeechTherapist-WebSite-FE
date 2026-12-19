// src/pages/ReviewsPage/ReviewsPage.jsx
import styles from './ReviewsPage.module.css';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchReviews,
  fetchCanCreate,
  fetchRatingSummary,
  createReview,
  likeReview,
  unlikeReview,
  dislikeReview,
  undoDislikeReview,
  selectReviews,
  selectReviewsStatus,
  selectReviewsError,
  selectCanCreate,
  selectCreateStatus,
  selectCreateError,
  selectRatingSummary,
  selectRatingSummaryStatus,
} from '@/store/slices/reviews';
import { selectIsAuthenticated } from '@/store/slices/auth';

const FIRST_PAGE_SIZE = 5;

// цветочки сакуры вместо звёзд: заполненные — по оценке, остальные приглушены
const SakuraRating = ({ value, muted }) => (
  <span className={`${styles.rating} ${muted ? styles.ratingMuted : ''}`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <span key={i} className={i <= value ? styles.flowerActive : styles.flower}>
        🌸
      </span>
    ))}
  </span>
);

// «5,0» или «4,7» — с запятой, как принято в русской типографике
const formatAverage = (value) =>
  value.toLocaleString('ru-RU', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

const formatDate = (iso) =>
  new Date(iso).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

const ReviewCard = ({ review, onLike, onDislike }) => (
  <article
    className={`${styles.item} ${review.is_approved ? '' : styles.pendingItem}`}
  >
    <SakuraRating value={review.rating} />

    <p className={styles.content}>{review.content}</p>

    <div className={styles.meta}>
      <span className={styles.author}>{review.author_name}</span>
      <span className={styles.date}>{formatDate(review.created_at)}</span>
    </div>

    {review.is_approved ? (
      <div className={styles.reactions}>
        <button
          type="button"
          className={styles.reactionButton}
          onClick={() => onLike(review)}
          title="Нравится"
        >
          👍
        </button>
        <span className={styles.count}>{review.likes_count}</span>

        <button
          type="button"
          className={styles.reactionButton}
          onClick={() => onDislike(review)}
          title="Не нравится"
        >
          👎
        </button>
        <span className={styles.count}>{review.dislikes_count}</span>
      </div>
    ) : (
      <div className={styles.pendingBlock}>
        <p className={styles.pending}>Отзыв на модерации</p>
        {review.rejection_reason && (
          <p className={styles.rejectionReason}>
            Причина отклонения: {review.rejection_reason}
          </p>
        )}
      </div>
    )}
  </article>
);

const ReviewsPage = () => {
  const dispatch = useDispatch();
  const reviews = useSelector(selectReviews);
  const status = useSelector(selectReviewsStatus);
  const error = useSelector(selectReviewsError);
  const canCreate = useSelector(selectCanCreate);
  const createStatus = useSelector(selectCreateStatus);
  const createError = useSelector(selectCreateError);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const ratingSummary = useSelector(selectRatingSummary);
  const ratingSummaryStatus = useSelector(selectRatingSummaryStatus);

  const [showAll, setShowAll] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [content, setContent] = useState('');

  useEffect(() => {
    dispatch(fetchReviews());
    dispatch(fetchRatingSummary());
    if (isAuthenticated) dispatch(fetchCanCreate());
  }, [dispatch, isAuthenticated]);

  const visible = showAll ? reviews : reviews.slice(0, FIRST_PAGE_SIZE);
  const hasMore = reviews.length > FIRST_PAGE_SIZE;

  const handleLike = (review) => {
    if (!isAuthenticated) return;
    dispatch(
      review.is_liked_by_me ? unlikeReview(review.id) : likeReview(review.id),
    );
  };

  const handleDislike = (review) => {
    if (!isAuthenticated) return;
    dispatch(
      review.is_disliked_by_me
        ? undoDislikeReview(review.id)
        : dislikeReview(review.id),
    );
  };

  const handleSubmit = () => {
    if (!rating || !content.trim()) return;
    dispatch(createReview({ rating, content: content.trim() })).then((action) => {
      if (action.meta.requestStatus === 'fulfilled') {
        setRating(0);
        setContent('');
        setFormOpen(false);
        // новый отзыв пока на модерации — средний рейтинг не меняется,
        // но перезапрос не помешает, если отзыв одобрили параллельно
        dispatch(fetchRatingSummary());
      }
    });
  };

  return (
    <div className={styles.page}>
      <h1 className={styles.pageTitle}>Отзывы</h1>

      {/* Рейтинг специалиста — среднее по одобренным отзывам */}
      {ratingSummaryStatus === 'succeeded' && (
        <div className={styles.ratingSummary}>
          <span className={styles.ratingSummaryLabel}>Рейтинг специалиста:</span>
          <span className={styles.ratingSummaryFlowers}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={
                  ratingSummary.average_rating !== null &&
                  i <= Math.round(ratingSummary.average_rating)
                    ? styles.flowerActive
                    : styles.flower
                }
              >
                🌸
              </span>
            ))}
          </span>
          <span className={styles.ratingSummaryValue}>
            {ratingSummary.average_rating !== null
              ? formatAverage(ratingSummary.average_rating)
              : '—'}
          </span>
          {ratingSummary.reviews_count > 0 && (
            <span className={styles.ratingSummaryCount}>
              ({ratingSummary.reviews_count}
              {' '}
              {ratingSummary.reviews_count % 10 === 1 &&
              ratingSummary.reviews_count % 100 !== 11
                ? 'отзыв'
                : [2, 3, 4].includes(ratingSummary.reviews_count % 10) &&
                    ![12, 13, 14].includes(ratingSummary.reviews_count % 100)
                  ? 'отзыва'
                  : 'отзывов'})
            </span>
          )}
        </div>
      )}

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}

      {status === 'succeeded' && reviews.length === 0 && (
        <p className={styles.note}>Пока нет отзывов — станьте первым!</p>
      )}

      {status === 'succeeded' && reviews.length > 0 && (
        <>
          {visible.map((review) => (
            <ReviewCard
              key={review.id}
              review={review}
              onLike={handleLike}
              onDislike={handleDislike}
            />
          ))}

          {hasMore && (
            <button
              type="button"
              className={styles.toggleButton}
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? 'Свернуть отзывы' : 'Показать все'}
            </button>
          )}
        </>
      )}

      {/* Кнопка «Оставить отзыв» — только для авторизованных */}
      {isAuthenticated && (
        <div className={styles.leaveBlock}>
          <button
            type="button"
            className={styles.leaveButton}
            onClick={() => setFormOpen(!formOpen)}
          >
            {formOpen ? 'Скрыть форму' : 'Оставить отзыв'}
          </button>

          {!canCreate && !formOpen && (
            <p className={styles.hint}>
              Отзыв можно оставить после посещённого занятия (один отзыв на
              пользователя)
            </p>
          )}

          {formOpen && (
            <div className={styles.form}>
              <div className={styles.ratingPicker}>
                <span className={styles.ratingLabel}>Оценка:</span>
                {[1, 2, 3, 4, 5].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className={`${styles.flowerPicker} ${v <= rating ? styles.flowerPicked : ''}`}
                    onClick={() => setRating(v)}
                    title={`${v} из 5`}
                  >
                    🌸
                  </button>
                ))}
              </div>

              <textarea
                className={styles.textarea}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Ваш отзыв (до 3000 символов)"
                maxLength={3000}
                rows={4}
              />

              <div className={styles.formActions}>
                <button
                  type="button"
                  className={styles.submitButton}
                  disabled={
                    !rating || !content.trim() || createStatus === 'loading'
                  }
                  onClick={handleSubmit}
                >
                  {createStatus === 'loading' ? 'Отправляю...' : 'Отправить на модерацию'}
                </button>
              </div>

              {createError && <p className={styles.noteError}>{createError}</p>}
              {createStatus === 'succeeded' && (
                <p className={styles.hint}>
                  Отзыв отправлен на модерацию — пока он виден только вам (серым)
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReviewsPage;
