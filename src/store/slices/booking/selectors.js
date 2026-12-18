export const selectMyServices = (state) => state.booking.myServices;
export const selectMyServicesStatus = (state) => state.booking.myServicesStatus;
export const selectMyServicesError = (state) => state.booking.myServicesError;
export const selectServiceCatalog = (state) => state.booking.catalog;
export const selectAvailableDays = (state) => state.booking.availableDays;
export const selectDaysStatus = (state) => state.booking.daysStatus;
export const selectDaysError = (state) => state.booking.daysError;
export const selectAvailability = (state) => state.booking.availability;
export const selectAvailabilityStatus = (state) => state.booking.availabilityStatus;
export const selectAvailabilityError = (state) => state.booking.availabilityError;
export const selectCreateStatus = (state) => state.booking.createStatus;
export const selectCreateError = (state) => state.booking.createError;
export const selectCreatedBooking = (state) => state.booking.createdBooking;
export const selectMyBookings = (state) => state.booking.myBookings.items;
export const selectMyBookingsStatus = (state) => state.booking.myBookings.status;
export const selectCancelStatus = (state) => state.booking.cancelStatus;
export const selectCancelError = (state) => state.booking.cancelError;
export const selectUpdateStatus = (state) => state.booking.updateStatus;
export const selectUpdateError = (state) => state.booking.updateError;
export const selectDeleteStatus = (state) => state.booking.deleteStatus;
export const selectDeleteError = (state) => state.booking.deleteError;

// дети текущего пользователя
export const selectMyChildren = (state) => state.booking.children.items;
export const selectMyChildrenStatus = (state) => state.booking.children.status;
export const selectMyChildrenError = (state) => state.booking.children.error;

// ── админка ──
export const selectAdminBookings = (state) => state.booking.adminBookings;
export const selectAdminBookingsStatus = (state) =>
  state.booking.adminBookingsStatus;
export const selectAdminBookingsError = (state) =>
  state.booking.adminBookingsError;
export const selectAdminWorkingDays = (state) =>
  state.booking.adminWorkingDays;
