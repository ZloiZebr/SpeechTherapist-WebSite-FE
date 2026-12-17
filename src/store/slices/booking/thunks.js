
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api';

// Услуги текущего пользователя
export const fetchMyServices = createAsyncThunk(
  'booking/fetchMyServices',
  async (onlyAvailable, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/services/user/me', {
        params: onlyAvailable ? { only_available: true } : {},
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Не удалось загрузить ваши услуги');
    }
  },
);

// Каталог активных базовых услуг — для названий и цен
export const fetchServiceCatalog = createAsyncThunk(
  'booking/fetchServiceCatalog',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/services/base', { params: { is_active: true } });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Не удалось загрузить каталог услуг');
    }
  },
);

// Дни, доступные для записи
export const fetchAvailableDays = createAsyncThunk(
  'booking/fetchAvailableDays',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/workingdays/available');
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Не удалось загрузить доступные дни');
    }
  },
);

// Свободное время в дне под конкретную услугу
export const fetchAvailability = createAsyncThunk(
  'booking/fetchAvailability',
  async ({ workingDayId, serviceId }, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/workingdays/${workingDayId}/availability`, {
        params: { service_id: serviceId },
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Не удалось загрузить свободное время');
    }
  },
);

// Создание брони
export const createBooking = createAsyncThunk(
  'booking/createBooking',
  async ({ serviceId, workingDayId, scheduledAt }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/bookings', {
        service_id: serviceId,
        working_day_id: workingDayId,
        scheduled_at: scheduledAt,
      });
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Не удалось создать бронирование');
    }
  },
);

export const fetchMyBookings = createAsyncThunk(
  'booking/fetchMyBookings',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/bookings/me');
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось загрузить ваши занятия');
    }
  },
);

export const cancelBooking = createAsyncThunk(
  'booking/cancelBooking',
  async (bookingId, { rejectWithValue }) => {
    try {
      await api.delete(`/bookings/${bookingId}`);
      return bookingId;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось отменить бронирование');
    }
  },
);

export const updateBooking = createAsyncThunk(
  'booking/updateBooking',
  async ({ bookingId, scheduledAt }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}`, {
        scheduled_at: scheduledAt,
      });
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось изменить бронирование');
    }
  },
);

// Удаление оформленной услуги пользователя
export const deleteUserService = createAsyncThunk(
  'booking/deleteUserService',
  async (userServiceId, { rejectWithValue }) => {
    try {
      await api.delete(`/services/user/${userServiceId}`);
      return userServiceId;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось удалить услугу');
    }
  },
);