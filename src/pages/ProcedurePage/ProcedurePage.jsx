// src/pages/ProcedurePage/ProcedurePage.jsx
import styles from './ProcedurePage.module.css';
import { Link, useNavigate } from 'react-router-dom';
import DocumentsCarousel from '../../components/DocumentsCarousel/DocumentsCarousel';

const ProcedurePage = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Порядок оказания услуг</h1>
      <p className={styles.subtitle}>
        Ознакомьтесь с документами перед записью на занятие
      </p>

      <DocumentsCarousel />

      <div className={styles.navButtons}>
        <button
          type="button"
          className={styles.backBtn}
          onClick={() => navigate(-1)}
        >
          ‹ Назад
        </button>
        <Link to="/" className={styles.homeBtn}>
          На главную
        </Link>
      </div>
    </div>
  );
};

export default ProcedurePage;
