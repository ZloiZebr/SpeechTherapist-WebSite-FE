// src/store/slices/profile/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import {
  updateProfile,
  changePassword,
  fetchChildren,
  addChild,
  updateChild,
  deleteChild,
} from './thunks';

const byBirthDate = (a, b) => a.birth_date.localeCompare(b.birth_date);

const profileSlice = createSlice({
  name: 'profile',
  initialState: {
    profileStatus: 'idle',
    profileError: null,

    passwordStatus: 'idle',
    passwordError: null,
    passwordSuccess: false,

    children: [],
    childrenStatus: 'idle',
    childrenError: null,
    childActionError: null,
  },
  reducers: {
    resetPasswordState(state) {
      state.passwordStatus = 'idle';
      state.passwordError = null;
      state.passwordSuccess = false;
    },
    clearChildActionError(state) {
      state.childActionError = null;
    },
    resetProfileState(state) {
      state.profileStatus = 'idle';
      state.profileError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(updateProfile.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(updateProfile.fulfilled, (state) => {
        state.profileStatus = 'succeeded';
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.profileStatus = 'failed';
        state.profileError = action.payload;
      })

      .addCase(changePassword.pending, (state) => {
        state.passwordStatus = 'loading';
        state.passwordError = null;
        state.passwordSuccess = false;
      })
      .addCase(changePassword.fulfilled, (state) => {
        state.passwordStatus = 'succeeded';
        state.passwordSuccess = true;
      })
      .addCase(changePassword.rejected, (state, action) => {
        state.passwordStatus = 'failed';
        state.passwordError = action.payload;
      })

      .addCase(fetchChildren.pending, (state) => {
        state.childrenStatus = 'loading';
        state.childrenError = null;
      })
      .addCase(fetchChildren.fulfilled, (state, action) => {
        state.childrenStatus = 'succeeded';
        state.children = [...action.payload].sort(byBirthDate);
      })
      .addCase(fetchChildren.rejected, (state, action) => {
        state.childrenStatus = 'failed';
        state.childrenError = action.payload;
      })

      .addCase(addChild.pending, (state) => {
        state.childActionError = null;
      })
      .addCase(addChild.fulfilled, (state, action) => {
        state.children = [...state.children, action.payload].sort(byBirthDate);
      })
      .addCase(addChild.rejected, (state, action) => {
        state.childActionError = action.payload;
      })

      .addCase(updateChild.fulfilled, (state, action) => {
        state.children = state.children
          .map((child) => (child.id === action.payload.id ? action.payload : child))
          .sort(byBirthDate);
      })
      .addCase(updateChild.rejected, (state, action) => {
        state.childActionError = action.payload;
      })

      .addCase(deleteChild.fulfilled, (state, action) => {
        state.children = state.children.filter((child) => child.id !== action.payload);
      })
      .addCase(deleteChild.rejected, (state, action) => {
        state.childActionError = action.payload;
      });
  },
});

export const { resetPasswordState, clearChildActionError, resetProfileState } = profileSlice.actions;

export default profileSlice.reducer;