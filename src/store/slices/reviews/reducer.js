import { createSlice } from '@reduxjs/toolkit';
import {
  fetchReviews,
  fetchCanCreate,
  fetchRatingSummary,
  createReview,
  likeReview,
  unlikeReview,
  dislikeReview,
  undoDislikeReview,
} from './thunks';
import { resetReviewCreate } from './actions';

const applyVote = (state, { payload }) => {
  const review = state.items.find((r) => r.id === payload.reviewId);
  if (!review) return;
  review.likes_count = payload.likes_count;
  review.dislikes_count = payload.dislikes_count;
  review.is_liked_by_me = payload.is_liked_by_me;
  review.is_disliked_by_me = payload.is_disliked_by_me;
};

const reviewsSlice = createSlice({
  name: 'reviews',
  initialState: {
    items: [],
    status: 'idle',
    error: null,
    canCreate: false,
    canCreateStatus: 'idle',
    createStatus: 'idle',
    createError: null,
    ratingSummary: null, // { average_rating, reviews_count }
    ratingSummaryStatus: 'idle',
  },
  reducers: {
    [resetReviewCreate](state) {
      state.createStatus = 'idle';
      state.createError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchReviews.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchReviews.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchReviews.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })

      .addCase(fetchCanCreate.pending, (state) => {
        state.canCreateStatus = 'loading';
      })
      .addCase(fetchCanCreate.fulfilled, (state, action) => {
        state.canCreateStatus = 'succeeded';
        state.canCreate = action.payload;
      })
      .addCase(fetchCanCreate.rejected, (state) => {
        state.canCreateStatus = 'failed';
      })

      .addCase(createReview.pending, (state) => {
        state.createStatus = 'loading';
        state.createError = null;
      })
      .addCase(createReview.fulfilled, (state, action) => {
        state.createStatus = 'succeeded';
        state.canCreate = false; // отзыв уже есть — кнопку больше не показываем
        state.items.unshift(action.payload);
      })
      .addCase(createReview.rejected, (state, action) => {
        state.createStatus = 'failed';
        state.createError = action.payload;
      })
      .addCase(fetchRatingSummary.pending, (state) => {
        state.ratingSummaryStatus = 'loading';
      })
      .addCase(fetchRatingSummary.fulfilled, (state, action) => {
        state.ratingSummaryStatus = 'succeeded';
        state.ratingSummary = action.payload;
      })
      .addCase(fetchRatingSummary.rejected, (state) => {
        state.ratingSummaryStatus = 'failed';
      })
      .addCase(likeReview.fulfilled, applyVote)
      .addCase(unlikeReview.fulfilled, applyVote)
      .addCase(dislikeReview.fulfilled, applyVote)
      .addCase(undoDislikeReview.fulfilled, applyVote);
  },
});

export default reviewsSlice.reducer;
