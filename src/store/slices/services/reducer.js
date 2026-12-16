// src/store/slices/services/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import { fetchServices, purchaseService } from './thunks';

const initialState = {
  services: [],
  status: 'idle',
  error: null,
  purchaseStatus: 'idle',
  purchaseError: null,
  lastPurchasedServiceId: null,
};

const servicesSlice = createSlice({
  name: 'services',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Список услуг
      .addCase(fetchServices.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchServices.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.services = action.payload;
      })
      .addCase(fetchServices.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Ошибка загрузки услуг';
      })

      // Оформление услуги
      .addCase(purchaseService.pending, (state, action) => {
        state.purchaseStatus = 'loading';
        state.purchaseError = null;
      })
      .addCase(purchaseService.fulfilled, (state, action) => {
        state.purchaseStatus = 'succeeded';
        state.lastPurchasedServiceId = action.meta.arg.serviceId;
      })
      .addCase(purchaseService.rejected, (state, action) => {
        state.purchaseStatus = 'failed';
        state.purchaseError = action.payload ?? 'Ошибка оформления услуги';
      });
  },
});

export default servicesSlice.reducer;
