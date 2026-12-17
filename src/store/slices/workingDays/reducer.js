// src/store/slices/workingDays/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import {
  fetchWorkingDays,
  createWorkingDays,
  updateWorkingDay,
  deactivateWorkingDay,
  activateWorkingDay,
  deleteWorkingDay,
} from './thunks';

const sortByDateDesc = (days) =>
  [...days].sort((a, b) => b.date.localeCompare(a.date));

const workingDaysSlice = createSlice({
  name: 'workingDays',
  initialState: {
    days: [],
    status: 'idle', // idle | loading | succeeded | failed
    error: null,

    createStatus: 'idle',
    createActionError: null,

    dayActionError: null, // ошибки правки / активации / деактивации / удаления
  },
  reducers: {
    clearDayActionError(state) {
      state.dayActionError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWorkingDays.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWorkingDays.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.days = sortByDateDesc(action.payload);
      })
      .addCase(fetchWorkingDays.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(createWorkingDays.pending, (state) => {
        state.createStatus = 'loading';
        state.createActionError = null;
      })
      .addCase(createWorkingDays.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.days = sortByDateDesc([...state.days, ...action.payload]);
      })
      .addCase(createWorkingDays.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createActionError = action.payload;
      })

      .addCase(updateWorkingDay.pending, (state) => {
        state.dayActionError = null;
      })
      .addCase(updateWorkingDay.fulfilled, (state, action) => {
        state.days = state.days.map((day) => (day.id === action.payload.id ? action.payload : day));
      })
      .addCase(updateWorkingDay.rejected, (state, action) => {
        state.dayActionError = action.payload;
      })

      .addCase(deactivateWorkingDay.fulfilled, (state, action) => {
        state.days = state.days.map((day) =>
          day.id === action.payload.dayId ? { ...day, is_active: false } : day,
        );
      })
      .addCase(deactivateWorkingDay.rejected, (state, action) => {
        state.dayActionError = action.payload;
      })

      .addCase(activateWorkingDay.fulfilled, (state, action) => {
        state.days = state.days.map((day) =>
          day.id === action.payload.dayId ? { ...day, is_active: true } : day,
        );
      })
      .addCase(activateWorkingDay.rejected, (state, action) => {
        state.dayActionError = action.payload;
      })

      .addCase(deleteWorkingDay.pending, (state) => {
        state.dayActionError = null;
      })
      .addCase(deleteWorkingDay.fulfilled, (state, action) => {
        state.days = state.days.filter((day) => day.id !== action.payload.dayId);
      })
      .addCase(deleteWorkingDay.rejected, (state, action) => {
        state.dayActionError = action.payload;
      });
  },
});

export const { clearDayActionError } = workingDaysSlice.actions;

export default workingDaysSlice.reducer;
