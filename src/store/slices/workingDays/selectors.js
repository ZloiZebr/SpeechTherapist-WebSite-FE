// src/store/slices/workingDays/selectors.js
export const selectWorkingDays = (state) => state.workingDays.days;
export const selectWorkingDaysStatus = (state) => state.workingDays.status;
export const selectWorkingDaysError = (state) => state.workingDays.error;
export const selectCreateStatus = (state) => state.workingDays.createStatus;
export const selectCreateActionError = (state) => state.workingDays.createActionError;
export const selectDayActionError = (state) => state.workingDays.dayActionError;
