// src/store/slices/services/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import {
  fetchServices,
  purchaseService,
  fetchAdminServices,
  createAdminService,
  updateAdminService,
  deactivateAdminService,
} from './thunks';

const initialState = {
  services: [],
  status: 'idle',
  error: null,
  purchaseStatus: 'idle',
  purchaseError: null,
  lastPurchasedServiceId: null,
  adminServices: [],
  adminStatus: 'idle',
  adminError: null,
  serviceFormStatus: 'idle',   // общий статус для create и update
  serviceFormError: null,
  deactivateStatus: 'idle',
  deactivateError: null,
  editingServiceId: null,      // id услуги в режиме редактирования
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
      .addCase(purchaseService.pending, (state) => {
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
      })

      // загрузка всех услуг (админ)
      .addCase(fetchAdminServices.pending, (state) => {
        state.adminStatus = 'loading';
        state.adminError = null;
      })
      .addCase(fetchAdminServices.fulfilled, (state, action) => {
        state.adminStatus = 'succeeded';
        state.adminServices = action.payload;
      })
      .addCase(fetchAdminServices.rejected, (state, action) => {
        state.adminStatus = 'failed';
        state.adminError = action.payload;
      })

      // создание
      .addCase(createAdminService.pending, (state) => {
        state.serviceFormStatus = 'loading';
        state.serviceFormError = null;
      })
      .addCase(createAdminService.fulfilled, (state, action) => {
        state.serviceFormStatus = 'succeeded';
        state.adminServices.push(action.payload);
      })
      .addCase(createAdminService.rejected, (state, action) => {
        state.serviceFormStatus = 'failed';
        state.serviceFormError = action.payload;
      })

      // редактирование — обновляем запись на месте
      .addCase(updateAdminService.pending, (state) => {
        state.serviceFormStatus = 'loading';
        state.serviceFormError = null;
      })
      .addCase(updateAdminService.fulfilled, (state, action) => {
        state.serviceFormStatus = 'succeeded';
        state.editingServiceId = null;
        const idx = state.adminServices.findIndex(
          (s) => s.id === action.payload.id,
        );
        if (idx !== -1) state.adminServices[idx] = action.payload;
      })
      .addCase(updateAdminService.rejected, (state, action) => {
        state.serviceFormStatus = 'failed';
        state.serviceFormError = action.payload;
      })

      // деактивация — просто помечаем в стейте, без перезапроса
      .addCase(deactivateAdminService.pending, (state) => {
        state.deactivateStatus = 'loading';
        state.deactivateError = null;
      })
      .addCase(deactivateAdminService.fulfilled, (state, action) => {
        state.deactivateStatus = 'succeeded';
        const svc = state.adminServices.find((s) => s.id === action.payload);
        if (svc) svc.is_active = false;
      })
      .addCase(deactivateAdminService.rejected, (state, action) => {
        state.deactivateStatus = 'failed';
        state.deactivateError = action.payload;
      });
  },
});

export default servicesSlice.reducer;
