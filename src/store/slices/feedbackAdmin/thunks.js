import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// Список вопросов. isAnswered: null — все, false — неотвеченные, true — отвеченные
export const fetchAdminFeedback = createAsyncThunk(
  'feedbackAdmin/fetchAdminFeedback',
  async (isAnswered, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/feedback', {
        params: isAnswered === null ? {} : { is_answered: isAnswered },
      });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось загрузить вопросы',
      );
    }
  },
);

// Ответ на вопрос. resend=true — письмо уйдёт повторно
export const answerFeedback = createAsyncThunk(
  'feedbackAdmin/answerFeedback',
  async ({ feedbackId, answer, resend }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/feedback/${feedbackId}`, {
        answer,
        resend,
      });
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось отправить ответ',
      );
    }
  },
);

export const deleteAdminFeedback = createAsyncThunk(
  'feedbackAdmin/deleteAdminFeedback',
  async (feedbackId, { rejectWithValue }) => {
    try {
      await api.delete(`/feedback/${feedbackId}`);
      return feedbackId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось удалить вопрос',
      );
    }
  },
);
