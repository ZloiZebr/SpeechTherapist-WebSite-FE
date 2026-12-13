import { createSlice } from '@reduxjs/toolkit'
import { sendFeedback } from './thunks'

const initialState = {
  status: 'idle',
  error: null,
}

const feedbackSlice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    resetFeedbackStatus: (state) => {
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendFeedback.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(sendFeedback.fulfilled, (state) => {
        state.status = 'succeeded'
      })
      .addCase(sendFeedback.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message ?? 'Ошибка отправки'
      })
  },
})

export const { resetFeedbackStatus } = feedbackSlice.actions
export default feedbackSlice.reducer