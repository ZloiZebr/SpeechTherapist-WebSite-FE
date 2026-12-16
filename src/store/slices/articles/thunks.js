// src/store/slices/articles/thunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// ---------- Список статей ----------
export const fetchArticles = createAsyncThunk(
  'articles/fetchArticles',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/articles');
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка загрузки статей');
    }
  },
);

// ---------- Одна статья ----------
export const fetchArticle = createAsyncThunk(
  'articles/fetchArticle',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.get(`/articles/${slug}`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка загрузки статьи');
    }
  },
);

// ---------- Лайк статьи ----------
export const likeArticle = createAsyncThunk(
  'articles/likeArticle',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.post(`/articles/${slug}/like`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка лайка статьи');
    }
  },
);

// ---------- Снятие лайка статьи ----------
export const unlikeArticle = createAsyncThunk(
  'articles/unlikeArticle',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/articles/${slug}/like`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка снятия лайка');
    }
  },
);

// ---------- Комментарии: список ----------
export const fetchComments = createAsyncThunk(
  'articles/fetchComments',
  async (slug, { rejectWithValue }) => {
    try {
      const response = await api.get(`/articles/${slug}/comments`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка загрузки комментариев');
    }
  },
);

// ---------- Комментарии: добавить ----------
export const addComment = createAsyncThunk(
  'articles/addComment',
  async ({ slug, content }, { rejectWithValue }) => {
    try {
      const response = await api.post(`/articles/${slug}/comments`, { content });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка отправки комментария');
    }
  },
);

// ---------- Голоса за комментарии ----------
// Первым аргументом передаём commentId —
// он попадает в action.meta.arg и используется в reducer.

export const likeComment = createAsyncThunk(
  'articles/likeComment',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/comments/${commentId}/like`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка лайка комментария');
    }
  },
);

export const unlikeComment = createAsyncThunk(
  'articles/unlikeComment',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/comments/${commentId}/like`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка снятия лайка');
    }
  },
);

export const dislikeComment = createAsyncThunk(
  'articles/dislikeComment',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await api.post(`/comments/${commentId}/dislike`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка дизлайка комментария');
    }
  },
);

export const undoDislikeComment = createAsyncThunk(
  'articles/undoDislikeComment',
  async (commentId, { rejectWithValue }) => {
    try {
      const response = await api.delete(`/comments/${commentId}/dislike`);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Ошибка снятия дизлайка');
    }
  },
);
