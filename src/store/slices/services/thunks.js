// src/store/slices/services/thunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// ---------- Список активных базовых услуг ----------
export const fetchServices = createAsyncThunk(
  'services/fetchServices',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/services/base', {
        params: { is_active: true },
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Ошибка загрузки услуг');
    }
  },
);

// ---------- Получение услуги текущим пользователем ----------
export const purchaseService = createAsyncThunk(
  'services/purchaseService',
  async ({ userId, serviceId, date }, { rejectWithValue }) => {
    try {
      const response = await api.post('/services/user', {
        user_id: userId,
        service_id: serviceId,
        date,
      });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Ошибка оформления услуги');
    }
  },
);