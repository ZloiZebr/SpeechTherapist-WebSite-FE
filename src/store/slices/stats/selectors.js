// src/store/slices/stats/selectors.js
export const selectStats = (state) => state.stats.data;
export const selectStatsStatus = (state) => state.stats.status;
export const selectStatsError = (state) => state.stats.error;
