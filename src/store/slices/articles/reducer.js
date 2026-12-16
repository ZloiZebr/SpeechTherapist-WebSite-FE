// src/store/slices/articles/reducer.js
import { createSlice } from '@reduxjs/toolkit';
import { ARTICLE_CLEARED } from './actions';
import {
  fetchArticles,
  fetchArticle,
  likeArticle,
  unlikeArticle,
  addComment,
  fetchComments,
  likeComment,
  unlikeComment,
  dislikeComment,
  undoDislikeComment,
} from './thunks';

const initialState = {
  articles: [],
  currentArticle: null,
  comments: [],
  status: 'idle',
  currentStatus: 'idle',
  commentsStatus: 'idle',
  error: null,
};

// Обновляет реакцию комментария в списке.
// У голосов-тhunk'ов первым аргументом идёт commentId,
// поэтому достаём его из action.meta.arg (в payload его нет).
const applyCommentReaction = (state, action) => {
  const commentId = action.meta.arg;
  const comment = state.comments.find((c) => c.id === commentId);
  if (comment) {
    comment.likes_count = action.payload.likes_count;
    comment.dislikes_count = action.payload.dislikes_count;
    comment.is_liked_by_me = action.payload.is_liked_by_me;
    comment.is_disliked_by_me = action.payload.is_disliked_by_me;
  }
};

const articlesSlice = createSlice({
  name: 'articles',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Список статей
      .addCase(fetchArticles.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.articles = action.payload.articles; // из PaginatedArticles
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Ошибка загрузки статей';
      })

      // Одна статья
      .addCase(fetchArticle.pending, (state) => {
        state.currentStatus = 'loading';
      })
      .addCase(fetchArticle.fulfilled, (state, action) => {
        state.currentStatus = 'succeeded';
        state.currentArticle = action.payload;
      })
      .addCase(fetchArticle.rejected, (state, action) => {
        state.currentStatus = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Ошибка загрузки статьи';
      })

      // Лайк / снятие лайка статьи — обновляем текущую статью
      .addCase(likeArticle.fulfilled, (state, action) => {
        if (state.currentArticle) {
          state.currentArticle.likes_count = action.payload.likes_count;
          state.currentArticle.is_liked_by_me = true;
        }
      })
      .addCase(unlikeArticle.fulfilled, (state, action) => {
        if (state.currentArticle) {
          state.currentArticle.likes_count = action.payload.likes_count;
          state.currentArticle.is_liked_by_me = false;
        }
      })

      // Комментарии
      .addCase(fetchComments.pending, (state) => {
        state.commentsStatus = 'loading';
      })
      .addCase(fetchComments.fulfilled, (state, action) => {
        state.commentsStatus = 'succeeded';
        state.comments = action.payload;
      })
      .addCase(fetchComments.rejected, (state, action) => {
        state.commentsStatus = 'failed';
        state.error = action.payload ?? action.error.message ?? 'Ошибка загрузки комментариев';
      })
      .addCase(addComment.fulfilled, (state, action) => {
        // комментарий ушёл на модерацию — добавим его в список,
        // автор увидит свой скрытый комментарий (бэкенд это разрешает)
        state.comments.push(action.payload);
      })

      // Голоса за комментарии
      .addCase(likeComment.fulfilled, applyCommentReaction)
      .addCase(unlikeComment.fulfilled, applyCommentReaction)
      .addCase(dislikeComment.fulfilled, applyCommentReaction)
      .addCase(undoDislikeComment.fulfilled, applyCommentReaction)

      // Сброс при уходе со страницы статьи
      .addCase(ARTICLE_CLEARED, (state) => {
        state.currentArticle = null;
        state.currentStatus = 'idle';
        state.comments = [];
        state.commentsStatus = 'idle';
      });
  },
});

export default articlesSlice.reducer;
