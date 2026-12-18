// index.js
export { default } from './reducer';
export { resetAdminFeedbackError } from './reducer';
export {
  fetchAdminFeedback,
  answerFeedback,
  deleteAdminFeedback,
} from './thunks';
export * from './selectors';
