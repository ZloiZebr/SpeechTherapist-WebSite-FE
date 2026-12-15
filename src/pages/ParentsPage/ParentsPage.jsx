// src/pages/ParentsPage/ParentsPage.jsx
import ArticlesList from '../../components/ArticlesList/ArticlesList';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchArticles } from '../../store/slices/articles/thunks';
import styles from './ParentsPage.module.css';

const ParentsPage = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchArticles());
  }, [dispatch]);

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Материалы для родителей</h2>
      <ArticlesList />
    </div>
  );
};

export default ParentsPage;
