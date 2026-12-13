import { configureStore } from '@reduxjs/toolkit'
import authReducer from '@/store/slices/auth'
import feedbackReducer from '@/store/slices/feedback' 

export default configureStore({
    reducer: {
        auth: authReducer,
        feedback: feedbackReducer,
    },
})