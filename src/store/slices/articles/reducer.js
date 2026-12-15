import { createSlice } from '@reduxjs/toolkit'
import { fetchArticles } from './thunks'

const initialState = {
  articles: [],
  status: 'idle',
  error: null,
}

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchArticles.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.articles = action.payload
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Ошибка загрузки статей'
      })
  },
})

export default articlesSlice.reducer
