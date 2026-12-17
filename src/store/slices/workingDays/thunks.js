// src/store/slices/workingDays/thunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// Список рабочих дней (админ), с фильтром is_active
export const fetchWorkingDays = createAsyncThunk(
  'workingDays/fetchWorkingDays',
  async (isActive, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/workingdays/', {
        params: isActive === undefined ? {} : { is_active: isActive },
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось загрузить рабочие дни');
    }
  },
);

// Назначение нескольких рабочих дней с одинаковым расписанием (админ)
export const createWorkingDays = createAsyncThunk(
  'workingDays/createWorkingDays',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/workingdays', payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось назначить дни');
    }
  },
);

// Правка часов/перерыва конкретного дня (админ)
export const updateWorkingDay = createAsyncThunk(
  'workingDays/updateWorkingDay',
  async ({ dayId, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/workingdays/${dayId}`, payload);
      return data;
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось сохранить изменения');
    }
  },
);

// Деактивация (админ) — день остаётся в истории
export const deactivateWorkingDay = createAsyncThunk(
  'workingDays/deactivateWorkingDay',
  async (dayId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/workingdays/${dayId}/deactivate`);
      return { dayId, detail: data.detail };
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось деактивировать день');
    }
  },
);

// Активация (админ)
export const activateWorkingDay = createAsyncThunk(
  'workingDays/activateWorkingDay',
  async (dayId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/workingdays/${dayId}/activate`);
      return { dayId, detail: data.detail };
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось активировать день');
    }
  },
);

// Удаление — только будущий день без броней (админ)
export const deleteWorkingDay = createAsyncThunk(
  'workingDays/deleteWorkingDay',
  async (dayId, { rejectWithValue }) => {
    try {
      const { data } = await api.delete(`/workingdays/${dayId}`);
      return { dayId, detail: data.detail };
    } catch (err) {
      return rejectWithValue(err.detail ?? err.response?.data?.detail ?? 'Не удалось удалить день');
    }
  },
);
