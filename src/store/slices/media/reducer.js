import { createSlice } from '@reduxjs/toolkit'

import { fetchMedia } from './thunks'

const initialState = {
  bySection: {}, // { carousel: [...], article: [...], gallery_photo: [...], gallery_video: [...] }
  isLoading: false,
}

const mediaSlice = createSlice({
  name: 'media',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMedia.pending, (state) => {
        state.isLoading = true
      })
      .addCase(fetchMedia.fulfilled, (state, action) => {
        state.isLoading = false
        state.bySection[action.payload.section] = action.payload.items
      })
      .addCase(fetchMedia.rejected, (state) => {
        state.isLoading = false
      })
  },
})

export default mediaSlice.reducer
