// src/store/slices/profile/selectors.js
export const selectProfileStatus = (state) => state.profile.profileStatus;
export const selectProfileError = (state) => state.profile.profileError;

export const selectPasswordStatus = (state) => state.profile.passwordStatus;
export const selectPasswordError = (state) => state.profile.passwordError;
export const selectPasswordSuccess = (state) => state.profile.passwordSuccess;

export const selectChildren = (state) => state.profile.children;
export const selectChildrenStatus = (state) => state.profile.childrenStatus;
export const selectChildrenError = (state) => state.profile.childrenError;
export const selectChildActionError = (state) => state.profile.childActionError;
