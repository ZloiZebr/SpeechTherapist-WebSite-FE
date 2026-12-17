// src/store/slices/profile/thunks.js
import { createAsyncThunk } from '@reduxjs/toolkit';
import { api } from '@/api/client';

export const updateProfile = createAsyncThunk(
  'profile/updateProfile',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.patch('/users/me', payload);
      return data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || 'Не удалось сохранить изменения',
      );
    }
  },
);

export const changePassword = createAsyncThunk(
  'profile/changePassword',
  async (payload, { rejectWithValue }) => {
    try {
      await api.post('/users/me/password', payload);
      return true;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.detail || 'Не удалось сменить пароль. Проверьте текущий пароль',
      );
    }
  },
);

export const fetchChildren = createAsyncThunk(
  'profile/fetchChildren',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await api.get('/users/me/children');
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Не удалось загрузить список детей');
    }
  },
);

export const addChild = createAsyncThunk(
  'profile/addChild',
  async (payload, { rejectWithValue }) => {
    try {
      const { data } = await api.post('/users/me/children', payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Не удалось добавить ребёнка');
    }
  },
);

export const updateChild = createAsyncThunk(
  'profile/updateChild',
  async ({ childId, ...payload }, { rejectWithValue }) => {
    try {
      const { data } = await api.patch(`/users/me/children/${childId}`, payload);
      return data;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Не удалось сохранить изменения');
    }
  },
);

export const deleteChild = createAsyncThunk(
  'profile/deleteChild',
  async (childId, { rejectWithValue }) => {
    try {
      await api.delete(`/users/me/children/${childId}`);
      return childId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Не удалось удалить запись');
    }
  },
);
