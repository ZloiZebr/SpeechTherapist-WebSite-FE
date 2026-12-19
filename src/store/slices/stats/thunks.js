// src/store/slices/stats/thunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// Агрегированная статистика для админ-панели
export const fetchStats = createAsyncThunk(
  'stats/fetchStats',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/stats');
      return data;
    } catch (e) {
      return rejectWithValue(
        e.response?.data?.detail ?? 'Не удалось загрузить статистику',
      );
    }
  },
);
