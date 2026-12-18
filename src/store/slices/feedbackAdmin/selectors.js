// selectors.js
export const selectAdminFeedback = (state) => state.feedbackAdmin.items;
export const selectAdminFeedbackStatus = (state) => state.feedbackAdmin.status;
export const selectAdminFeedbackError = (state) => state.feedbackAdmin.error;
export const selectFeedbackAnswerStatus = (state) =>
  state.feedbackAdmin.answerStatus;
export const selectFeedbackAnswerError = (state) =>
  state.feedbackAdmin.answerError;
