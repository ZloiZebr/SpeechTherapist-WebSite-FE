// src/store/slices/services/selectors.js
export const selectServices = (state) => state.services.services;
export const selectServicesStatus = (state) => state.services.status;
export const selectServicesError = (state) => state.services.error;

export const selectPurchaseStatus = (state) => state.services.purchaseStatus;
export const selectPurchaseError = (state) => state.services.purchaseError;
export const selectLastPurchasedServiceId = (state) => state.services.lastPurchasedServiceId;
export const selectAdminServices = (state) => state.services.adminServices;
export const selectAdminStatus = (state) => state.services.adminStatus;
export const selectAdminError = (state) => state.services.adminError;
export const selectServiceFormStatus = (state) => state.services.serviceFormStatus;
export const selectServiceFormError = (state) => state.services.serviceFormError;
export const selectDeactivateStatus = (state) => state.services.deactivateStatus;
export const selectDeactivateError = (state) => state.services.deactivateError;
export const selectEditingServiceId = (state) => state.services.editingServiceId;
