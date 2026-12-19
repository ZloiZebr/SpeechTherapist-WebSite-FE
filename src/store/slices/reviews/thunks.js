import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api/client';

const detail = (e, fallback) => e?.response?.data?.detail ?? fallback;

export const fetchReviews = createAsyncThunk(
  'reviews/fetchReviews',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/reviews', { params: { order: 'rating_desc' } });
      return data;
    } catch (e) {
      return rejectWithValue(detail(e, 'Не удалось загрузить отзывы'));
    }
  },
);

export const fetchCanCreate = createAsyncThunk(
  'reviews/fetchCanCreate',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/reviews/can-create');
      return data.can_create;
    } catch (e) {
      return rejectWithValue(detail(e, 'Не удалось проверить возможность отзыва'));
    }
  },
);

export const createReview = createAsyncThunk(
  'reviews/createReview',
  async ({ rating, content }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/reviews', { rating, content });
      return data;
    } catch (e) {
      const code = e?.response?.status;
      const message =
        code === 403
          ? 'Отзыв можно оставить только после посещённого занятия'
          : code === 409
            ? 'Вы уже оставили отзыв'
            : detail(e, 'Не удалось отправить отзыв');
      return rejectWithValue(message);
    }
  },
);

// общий конструктор голосов: ставит / снимает лайк и дизлайк
const voteThunk = (name, method, path) =>
  createAsyncThunk(name, async (reviewId, { rejectWithValue }) => {
    try {
      const { data } = await api[method](`/reviews/${reviewId}/${path}`);
      return { reviewId, ...data };
    } catch (e) {
      return rejectWithValue(detail(e, 'Не удалось учесть голос'));
    }
  });

export const likeReview = voteThunk('reviews/like', 'post', 'like');
export const unlikeReview = voteThunk('reviews/unlike', 'delete', 'like');
export const dislikeReview = voteThunk('reviews/dislike', 'post', 'dislike');
export const undoDislikeReview = voteThunk('reviews/undoDislike', 'delete', 'dislike');

export const fetchRatingSummary = createAsyncThunk(
  'reviews/fetchRatingSummary',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/reviews/rating');
      return data; // { average_rating: 4.7 | null, reviews_count: 12 }
    } catch (e) {
      return rejectWithValue(
        e.response?.data?.detail ?? 'Не удалось загрузить рейтинг',
      );
    }
  },
);