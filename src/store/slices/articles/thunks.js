import { createAsyncThunk } from '@reduxjs/toolkit'
import { api } from '@/api/client'

export const fetchArticles = createAsyncThunk(
  'articles/fetchArticles',
  async () => {
    const { data } = await api.get('/articles')
    return data
  },
)
