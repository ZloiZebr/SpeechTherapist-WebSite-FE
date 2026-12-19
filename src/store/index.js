import { configureStore } from '@reduxjs/toolkit'

import authReducer from '@/store/slices/auth'
import feedbackReducer from '@/store/slices/feedback'
import articlesReducer from '@/store/slices/articles'
import { mediaReducer } from '@/store/slices/media'
import services from '@/store/slices/services'
import { profileReducer } from '@/store/slices/profile';
import { workingDaysReducer } from '@/store/slices/workingDays';
import { bookingReducer } from '@/store/slices/booking';
import feedbackAdminReducer from '@/store/slices/feedbackAdmin';
import adminUsersReducer from '@/store/slices/adminUsers';
import { reviewsReducer } from '@/store/slices/reviews';
import { statsReducer } from './slices/stats';

export default configureStore({
  reducer: {
    auth: authReducer,
    feedback: feedbackReducer,
    media: mediaReducer,
    articles: articlesReducer,
    profile: profileReducer,
    workingDays: workingDaysReducer,
    booking: bookingReducer,
    feedbackAdmin: feedbackAdminReducer,
    adminUsers: adminUsersReducer,
    reviews: reviewsReducer,
    stats: statsReducer,
    services,
  },
})
