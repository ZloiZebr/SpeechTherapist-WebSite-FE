// src/pages/ArticlePage/ArticlePage.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ArticleCard from '@/components/ArticleCard';
import ArticleEditModal from '@/components/ArticleEditModal/ArticleEditModal';
import Loading from '@/components/Loading';
import FailMessage from '@/components/FailMessage';
import { fetchArticle, fetchComments } from '@/store/slices/articles/thunks';
import { selectCurrentArticleStatus } from '@/store/slices/articles/selectors';
import { articleCleared } from '@/store/slices/articles/actions';
import styles from './ArticlePage.module.css';

const ArticlePage = () => {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const status = useSelector(selectCurrentArticleStatus);
  const article = useSelector((state) => state.articles.currentArticle);

  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (slug) {
      dispatch(articleCleared()); // сброс предыдущей статьи
      dispatch(fetchArticle(slug));
      dispatch(fetchComments(slug));
    }
  }, [dispatch, slug]);

  if (status === 'loading') {
    return <Loading />;
  }

  if (!article) {
    return <FailMessage message="Статья не найдена" />;
  }

  return (
    <div className={styles.page}>
      <ArticleCard
        article={article}
        onEdit={() => setIsEditing(true)}
        onDeleted={() => navigate('/parents')}
      />

      {isEditing && (
        <ArticleEditModal
          slug={article.slug}
          onClose={() => setIsEditing(false)}
          onSaved={() => {
            setIsEditing(false);
            dispatch(fetchArticle(article.slug));
          }}
        />
      )}
    </div>
  );
};

export default ArticlePage;
