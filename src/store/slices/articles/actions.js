// src/store/slices/articles/actions.js

// Сброс данных текущей статьи — используется при переходе между статьями
export const ARTICLE_CLEARED = 'articles/ARTICLE_CLEARED';

export const articleCleared = () => ({
  type: ARTICLE_CLEARED,
});
