// ArticlesList.jsx
import styles from './ArticlesList.module.css';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectArticles, selectArticlesStatus } from '@/store/slices/articles';

const ArticlesList = () => {
  const { articles = [] } = useSelector(selectArticles) || {}; // Добавляем значение по умолчанию
  const status = useSelector(selectArticlesStatus);

  if (status === 'loading') return <div className={styles.loading}>Загрузка...</div>;
  if (status === 'failed') return <div className={styles.error}>Ошибка загрузки</div>;

  return (
    <div className={styles.articlesList}>
      <h3 className={styles.title}>Полезные статьи</h3>
      
      {articles && articles.length > 0 ? (
        <div className={styles.articlesContainer}>
          {articles.map((article) => (
            <div key={article.id} className={styles.articleItem}>
              <Link to={`/articles/${article.slug}`} className={styles.articleLink}>
                <h4 className={styles.articleTitle}>{article.title}</h4>
                <p className={styles.articleSummary}>{article.summary}</p>
              </Link>
              
              <div className={styles.stats}>
                <div className={styles.likeIcon}>
                  ❤️ <span>{article.likes_count}</span>
                </div>
                <div className={styles.viewIcon}>
                  👀 <span>{article.views_count}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className={styles.noArticles}>Нет доступных статей</div>
      )}
    </div>
  );
};

export default ArticlesList;
