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

// Дети текущего пользователя — для выбора «для кого занятие»
export const fetchMyChildren = createAsyncThunk(
  'booking/fetchMyChildren',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/users/me/children');
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось загрузить детей');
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
  async ({ serviceId, workingDayId, scheduledAt, childId, notes }, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/bookings', {
        service_id: serviceId,
        working_day_id: workingDayId,
        scheduled_at: scheduledAt,
        child_id: childId ?? null,
        notes: notes || null,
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

// ───── Админские действия ─────

// Все брони всех пользователей (админский GET /bookings)
export const fetchAdminBookings = createAsyncThunk(
  'booking/fetchAdminBookings',
  async (filters = {}, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/bookings', { params: filters });
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось загрузить заявки');
    }
  },
);

// Подтвердить бронь — через смену статуса
export const confirmBooking = createAsyncThunk(
  'booking/confirmBooking',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, {
        status: 'confirmed',
      });
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось подтвердить бронь');
    }
  },
);

// Перенести бронь админом (в пределах того же дня)
export const rescheduleBooking = createAsyncThunk(
  'booking/rescheduleBooking',
  async ({ bookingId, scheduledAt, reason }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/reschedule`, {
        scheduled_at: scheduledAt,
        reason,
      });
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось перенести бронь');
    }
  },
);

// Отменить бронь с пометкой (админ) — через смену статуса
export const cancelBookingAdmin = createAsyncThunk(
  'booking/cancelBookingAdmin',
  async ({ bookingId, reason }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, {
        status: 'cancelled',
        reason,
      });
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось отменить бронь');
    }
  },
);

// Все рабочие дни (для сетки слотов админа)
export const fetchAdminWorkingDays = createAsyncThunk(
  'booking/fetchAdminWorkingDays',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/workingdays');
      return data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.detail ?? 'Не удалось загрузить рабочие дни');
    }
  },
);

export const completeBooking = createAsyncThunk(
  'booking/completeBooking',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/bookings/${bookingId}/status`, {
        status: 'completed',
      });
      return data;
    } catch (e) {
      return rejectWithValue(
        e?.response?.data?.detail ?? 'Не удалось отметить занятие как состоявшееся',
      );
    }
  },
);