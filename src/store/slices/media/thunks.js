import { createAsyncThunk } from '@reduxjs/toolkit'

import { api } from '@/api/client'

export const fetchMedia = createAsyncThunk(
  'media/fetchMedia',
  async (section) => {
    const { data } = await api.get('/media/', { params: { section } })
    return { section, items: data }
  },
)
