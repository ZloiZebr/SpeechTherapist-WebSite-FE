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

// ==================== Управление услугами (админ) ====================

export const fetchAdminServices = createAsyncThunk(
  'services/fetchAdminServices',
  async (_, { rejectWithValue }) => {
    try {
      // без фильтра is_active — возвращаются и активные, и деактивированные
      const { data } = await api.get('/services/base');
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось загрузить услуги',
      );
    }
  },
);

export const createAdminService = createAsyncThunk(
  'services/createAdminService',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/services/base', payload);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось создать услугу',
      );
    }
  },
);

export const updateAdminService = createAsyncThunk(
  'services/updateAdminService',
  async ({ serviceId, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.put(`/services/base/${serviceId}`, payload);
      return data;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось сохранить изменения',
      );
    }
  },
);

export const deactivateAdminService = createAsyncThunk(
  'services/deactivateAdminService',
  async (serviceId, { rejectWithValue }) => {
    try {
      await api.delete(`/services/base/${serviceId}`);
      return serviceId;
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.detail ?? 'Не удалось деактивировать услугу',
      );
    }
  },
);

