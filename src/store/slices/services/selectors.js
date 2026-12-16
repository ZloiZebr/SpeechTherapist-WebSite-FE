// src/store/slices/services/selectors.js
export const selectServices = (state) => state.services.services;
export const selectServicesStatus = (state) => state.services.status;
export const selectServicesError = (state) => state.services.error;

export const selectPurchaseStatus = (state) => state.services.purchaseStatus;
export const selectPurchaseError = (state) => state.services.purchaseError;
export const selectLastPurchasedServiceId = (state) => state.services.lastPurchasedServiceId;
