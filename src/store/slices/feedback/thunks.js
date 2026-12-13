import { createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '@/api/client'

export const sendFeedback = createAsyncThunk(
  'feedback/sendFeedback',
  async (payload) => {
    const { data } = await api.post('/feedback', payload)
    return data
  },
)
