// src/store/slices/articles/selectors.js
export const selectArticles = (state) => state.articles.articles;
export const selectArticlesStatus = (state) => state.articles.status;
export const selectArticlesError = (state) => state.articles.error;

export const selectCurrentArticle = (state) => state.articles.currentArticle;
export const selectCurrentArticleStatus = (state) => state.articles.currentStatus;

export const selectComments = (state) => state.articles.comments;
export const selectCommentsStatus = (state) => state.articles.commentsStatus;
