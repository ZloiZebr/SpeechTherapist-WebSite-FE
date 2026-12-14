import { createAsyncThunk } from '@reduxjs/toolkit'

import { api } from '@/api/client'

export const login = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const body = new URLSearchParams({ username: email, password })
      const { data: tokens } = await api.post('/users/token', body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })

      const { data: user } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      })

      return { tokens, user }
    } catch (e) {
      const message =
        e.response?.data?.detail || 'Не удалось войти. Попробуйте позже.'
      return rejectWithValue(message)
    }
  },
)

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  const refreshToken = localStorage.getItem('refresh_token')
  if (refreshToken) {
    try {
      await api.post('/users/logout', { refresh_token: refreshToken })
    } catch {
      // даже если бэкенд недоступен — выходим локально
    }
  }
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
})

export const register = createAsyncThunk(
  'auth/register',
  async ({ email, password, name, surname }, { rejectWithValue }) => {
    try {
      const { data: user } = await api.post('/users', {
        email,
        password,
        name,
        surname,
      })

      // после успешной регистрации сразу входим
      const body = new URLSearchParams({ username: email, password })
      const { data: tokens } = await api.post('/users/token', body, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      })
      localStorage.setItem('access_token', tokens.access_token)
      localStorage.setItem('refresh_token', tokens.refresh_token)

      const { data: me } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${tokens.access_token}` },
      })
      return me
    } catch (e) {
  console.log('что поймали в catch:', e)
  const message =
    e.response?.data?.detail || 'Не удалось войти. Попробуйте позже.'
  return rejectWithValue(message)
}
  },
)

export const fetchMe = createAsyncThunk(
  'auth/fetchMe',
  async (_, { rejectWithValue }) => {
    const accessToken = localStorage.getItem('access_token')
    if (!accessToken) return rejectWithValue('Не авторизован')

    try {
      const { data: user } = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
      return user
    } catch (e) {
      const message = e.response?.data?.detail || 'Сессия недействительна'
      localStorage.removeItem('access_token')
      localStorage.removeItem('refresh_token')
      return rejectWithValue(message)
    }
  },
)
