import { configureStore } from '@reduxjs/toolkit'

import authReducer from '@/store/slices/auth'
import feedbackReducer from '@/store/slices/feedback'
import { mediaReducer } from '@/store/slices/media'

export default configureStore({
  reducer: {
    auth: authReducer,
    feedback: feedbackReducer,
    media: mediaReducer,
  },
})
