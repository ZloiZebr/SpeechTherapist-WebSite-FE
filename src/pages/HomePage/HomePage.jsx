import { Link } from 'react-router-dom'
import PhotoCarousel from '@/components/PhotoCarousel'
import FeedbackForm from '@/components/FeedbackForm'
import ArticlesList from '@/components/ArticlesList' // добавляем импорт компонента
import styles from './HomePage.module.css'
import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { fetchArticles } from '@/store/slices/articles/thunks'
  
function HomePage() {
  const dispatch = useDispatch()

  useEffect(() => {
    dispatch(fetchArticles())
  }, [dispatch])
  
  return (
    <div className={styles.layout}>
      <aside className={styles.sideLeft}>
        <h2 className={styles.asideTitle}>Напишите нам</h2>
        <FeedbackForm />
      </aside>

      <main className={styles.main}>
        <section className={styles.hero}>
          <h1 className={styles.title}>
            Логопедический кабинет Дарьи Никитцевой
          </h1>
          <p className={styles.subtitle}>
            Индивидуальные занятия для детей и взрослых: постановка звуков,
            развитие речи, подготовка к школе. Найдём подход к каждому —
            и маленькому, и большому ученику.
          </p>
          <img
            src="/photos/main.jpg"
            alt="Кабинет логопеда"
            className={styles.mainImage}
          />
          <div className={styles.actions}>
            <Link to="/services" className={styles.button}>Посмотреть услуги</Link>
            <Link to="/contacts" className={styles.buttonOutline}>Записаться на занятие</Link>
          </div>
        </section>

        <section>
          <h2 className={styles.sectionTitle}>Как у нас проходят занятия</h2>
          <PhotoCarousel />
        </section>
      </main>

      <aside className={styles.sideRight}>
        <ArticlesList />
      </aside>
    </div>
  )
}

export default HomePage
