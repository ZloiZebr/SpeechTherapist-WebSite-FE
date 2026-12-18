import { createSlice } from '@reduxjs/toolkit';
import {
  fetchAdminFeedback,
  answerFeedback,
  deleteAdminFeedback,
} from './thunks';

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  answerStatus: 'idle',
  answerError: null,
};

const feedbackAdminSlice = createSlice({
  name: 'feedbackAdmin',
  initialState,
  reducers: {
    resetAdminFeedbackError: (state) => {
      state.answerError = null;
      state.answerStatus = 'idle';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminFeedback.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchAdminFeedback.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchAdminFeedback.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(answerFeedback.pending, (state) => {
        state.answerStatus = 'loading';
        state.answerError = null;
      })
      .addCase(answerFeedback.fulfilled, (state, action) => {
        state.answerStatus = 'succeeded';
        const idx = state.items.findIndex((f) => f.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
        else state.items.unshift(action.payload);
      })
      .addCase(answerFeedback.rejected, (state, action) => {
        state.answerStatus = 'failed';
        state.answerError = action.payload;
      })

      .addCase(deleteAdminFeedback.fulfilled, (state, action) => {
        state.items = state.items.filter((f) => f.id !== action.payload);
      })
      .addCase(deleteAdminFeedback.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const { resetAdminFeedbackError } = feedbackAdminSlice.actions;
export default feedbackAdminSlice.reducer;
