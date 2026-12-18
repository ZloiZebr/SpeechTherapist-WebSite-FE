import { createSlice } from '@reduxjs/toolkit';
import {
  fetchMyServices,
  fetchServiceCatalog,
  fetchMyChildren,
  fetchAvailableDays,
  fetchAvailability,
  createBooking,
  fetchMyBookings,
  deleteUserService,
  cancelBooking,
  updateBooking,
  fetchAdminBookings,
  confirmBooking,
  rescheduleBooking,
  cancelBookingAdmin,
  fetchAdminWorkingDays,
} from './thunks';

const bookingSlice = createSlice({
  name: 'booking',
  initialState: {
    myServices: [],
    myServicesStatus: 'idle',
    myServicesError: null,

    myBookings: { items: [], status: 'idle', error: null },

    // дети текущего пользователя — для выбора при бронировании
    children: { items: [], status: 'idle', error: null },

    deleteStatus: 'idle',
    deleteError: null,

    cancelStatus: 'idle',
    cancelError: null,

    updateStatus: 'idle',
    updateError: null,

    catalog: [],
    catalogStatus: 'idle',

    availableDays: [],
    daysStatus: 'idle',
    daysError: null,

    // выбранное расписание: ответ availability
    availability: null,
    availabilityStatus: 'idle',
    availabilityError: null,

    createStatus: 'idle',
    createError: null,
    createdBooking: null,

    // ── админка ──
    adminBookings: [],
    adminBookingsStatus: 'idle',
    adminBookingsError: null,
    adminWorkingDays: [],
  },
  reducers: {
    clearBookingError(state) {
      state.createError = null;
    },
    resetBookingFlow(state) {
      state.availability = null;
      state.availabilityStatus = 'idle';
      state.availabilityError = null;
      state.createStatus = 'idle';
      state.createError = null;
      state.createdBooking = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyServices.pending, (state) => {
        state.myServicesStatus = 'loading';
        state.myServicesError = null;
      })
      .addCase(fetchMyServices.fulfilled, (state, action) => {
        state.myServicesStatus = 'succeeded';
        state.myServices = action.payload;
      })
      .addCase(fetchMyServices.rejected, (state, action) => {
        state.myServicesStatus = 'failed';
        state.myServicesError = action.payload;
      })

      .addCase(fetchServiceCatalog.fulfilled, (state, action) => {
        state.catalogStatus = 'succeeded';
        state.catalog = action.payload;
      })
      .addCase(fetchServiceCatalog.rejected, (state) => {
        state.catalogStatus = 'failed';
      })

      .addCase(fetchMyChildren.pending, (state) => {
        state.children.status = 'loading';
        state.children.error = null;
      })
      .addCase(fetchMyChildren.fulfilled, (state, action) => {
        state.children.status = 'succeeded';
        state.children.items = action.payload;
      })
      .addCase(fetchMyChildren.rejected, (state, action) => {
        state.children.status = 'failed';
        state.children.error = action.payload;
      })

      .addCase(fetchAvailableDays.pending, (state) => {
        state.daysStatus = 'loading';
        state.daysError = null;
      })
      .addCase(fetchAvailableDays.fulfilled, (state, action) => {
        state.daysStatus = 'succeeded';
        state.availableDays = action.payload;
      })
      .addCase(fetchAvailableDays.rejected, (state, action) => {
        state.daysStatus = 'failed';
        state.daysError = action.payload;
      })

      .addCase(fetchAvailability.pending, (state) => {
        state.availabilityStatus = 'loading';
        state.availabilityError = null;
      })
      .addCase(fetchAvailability.fulfilled, (state, action) => {
        state.availabilityStatus = 'succeeded';
        state.availability = action.payload;
      })
      .addCase(fetchAvailability.rejected, (state, action) => {
        state.availabilityStatus = 'failed';
        state.availabilityError = action.payload;
      })

      .addCase(createBooking.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createBooking.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.createdBooking = action.payload;
        // остаток занятий по этой услуге уменьшился на бэкенде — обновим локально
        const userService = state.myServices.find(
          (us) => us.service_id === action.meta.arg.serviceId,
        );
        if (userService && userService.remaining_quantity > 0) {
          userService.remaining_quantity -= 1;
        }
      })
      .addCase(createBooking.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload;
      })

      .addCase(fetchMyBookings.pending, (state) => {
        state.myBookings.status = 'loading';
        state.myBookings.error = null;
      })
      .addCase(fetchMyBookings.fulfilled, (state, action) => {
        state.myBookings.status = 'succeeded';
        state.myBookings.items = action.payload;
      })
      .addCase(fetchMyBookings.rejected, (state, action) => {
        state.myBookings.status = 'failed';
        state.myBookings.error = action.payload;
      })

      .addCase(deleteUserService.pending, (state) => {
        state.deleteStatus = 'loading';
        state.deleteError = null;
      })
      .addCase(deleteUserService.fulfilled, (state, action) => {
        state.deleteStatus = 'succeeded';
        // удаляем услугу и её брони из локального состояния
        state.myServices = state.myServices.filter(
          (us) => us.id !== action.payload,
        );
        state.myBookings.items = state.myBookings.items.filter(
          (b) => b.user_service_id !== action.payload,
        );
      })
      .addCase(deleteUserService.rejected, (state, action) => {
        state.deleteStatus = 'failed';
        state.deleteError = action.payload;
      })

      .addCase(cancelBooking.pending, (state) => {
        state.cancelStatus = 'loading';
        state.cancelError = null;
      })
      .addCase(cancelBooking.fulfilled, (state, action) => {
        state.cancelStatus = 'succeeded';
        // бронь пропадает из активных; остаток занятий обновит
        // перезапрос fetchMyServices в компоненте после успешной отмены
        state.myBookings.items = state.myBookings.items.filter(
          (b) => b.id !== action.payload,
        );
      })
      .addCase(cancelBooking.rejected, (state, action) => {
        state.cancelStatus = 'failed';
        state.cancelError = action.payload;
      })

      .addCase(updateBooking.pending, (state) => {
        state.updateStatus = 'loading';
        state.updateError = null;
      })
      .addCase(updateBooking.fulfilled, (state, action) => {
        state.updateStatus = 'succeeded';
        const index = state.myBookings.items.findIndex(
          (b) => b.id === action.payload.id,
        );
        if (index !== -1) state.myBookings.items[index] = action.payload;
      })
      .addCase(updateBooking.rejected, (state, action) => {
        state.updateStatus = 'failed';
        state.updateError = action.payload;
      })

      // ── админка ──
      .addCase(fetchAdminBookings.pending, (state) => {
        state.adminBookingsStatus = 'loading';
        state.adminBookingsError = null;
      })
      .addCase(fetchAdminBookings.fulfilled, (state, action) => {
        state.adminBookingsStatus = 'succeeded';
        state.adminBookings = action.payload;
      })
      .addCase(fetchAdminBookings.rejected, (state, action) => {
        state.adminBookingsStatus = 'failed';
        state.adminBookingsError = action.payload;
      })

      .addCase(confirmBooking.fulfilled, (state, action) => {
        const index = state.adminBookings.findIndex(
          (b) => b.id === action.payload.id,
        );
        if (index !== -1) state.adminBookings[index] = action.payload;
      })

      .addCase(rescheduleBooking.fulfilled, (state, action) => {
        const index = state.adminBookings.findIndex(
          (b) => b.id === action.payload.id,
        );
        if (index !== -1) state.adminBookings[index] = action.payload;
      })

      .addCase(cancelBookingAdmin.fulfilled, (state, action) => {
        const index = state.adminBookings.findIndex(
          (b) => b.id === action.payload.id,
        );
        if (index !== -1) state.adminBookings[index] = action.payload;
      })

      .addCase(fetchAdminWorkingDays.fulfilled, (state, action) => {
        state.adminWorkingDays = action.payload;
      });
  },
});

export const { clearBookingError, resetBookingFlow } = bookingSlice.actions;

export default bookingSlice.reducer;
