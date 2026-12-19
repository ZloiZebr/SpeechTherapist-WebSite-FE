// src/store/slices/stats/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import { fetchStats } from './thunks';

const statsSlice = createSlice({
  name: 'stats',
  initialState: {
    data: null,
    status: 'idle', // idle | loading | succeeded | failed
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchStats.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.data = action.payload;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export default statsSlice.reducer;
