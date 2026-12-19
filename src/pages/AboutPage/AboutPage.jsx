// pages/AboutPage/AboutPage.jsx
import styles from './AboutPage.module.css';
import CertificatesCarousel from '../../components/CertificatesCarousel/CertificatesCarousel';

const EDUCATION = [
  {
    type: 'Магистратура',
    honors: true,
    title: 'ФГАОУ ВО «МАУ» — Мурманский арктический университет',
    detail: 'Специальное (дефектологическое) образование, профиль: Образование лиц с интеллектуальными нарушениями',
  },
  {
    type: 'Бакалавриат',
    honors: true,
    title: 'ФГБОУ ВО «МАГУ» — Мурманский арктический университет',
    detail: 'Специальное (дефектологическое) образование, профиль: Логопедия',
  },
  {
    type: 'Переподготовка',
    title: 'Коррекционно-педагогическая деятельность: учитель-дефектолог',
    detail: 'Работа с детьми раннего и дошкольного возраста, имеющими нарушения развития или риск их возникновения',
  },
];

const JOURNEY = [
  {
    icon: '🌺',
    text: 'Меня зовут Никитцева Дарья Викторовна. Я практикующий учитель-логопед первой квалификационной категории, учитель-дефектолог. Педагогический стаж — 5 лет.',
  },
  {
    icon: '🌺',
    text: 'Работаю с детьми раннего и дошкольного возраста.',
  },
  {
    icon: '🌺',
    text: 'Образование:',
    education: true, // после этого абзаца выводим плашки
  },
  {
    icon: '🌺',
    text: 'Регулярно развиваю профессиональные навыки через обучение, стажировки, курсы, повышение квалификации.',
  },
  {
    icon: '🌺',
    text: 'Приглашаю на занятия:',
    items: [
      'Комплексная диагностика',
      'Развитие всех компонентов речи',
      'Обучение грамоте',
    ],
  },
  {
    icon: '❗',
    text: 'Не работаю с ринолалией и заиканием.',
    important: true,
  },
];

const AboutPage = () => (
  <div className={styles.page}>
    <h1 className={styles.title}>Никитцева Дарья Викторовна</h1>
    <p className={styles.subtitle}>
      Практикующий логопед первой квалификационной категории
    </p>

    {/* ── Фото (placeholder, замените файл в public/about) ── */}
    <div className={styles.photoWrap}>
      <img
        src="/about/photo.jpg"
        alt="Никитцева Дарья Викторовна"
        className={styles.photo}
      />
    </div>

    {/* ── Мой путь специалиста-логопеда ── */}
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Мой путь специалиста-логопеда</h2>
      <div className={styles.journey}>
        {JOURNEY.map((block, i) => (
          <div key={i} className={styles.journeyItem}>
            <p className={block.important ? styles.journeyImportant : styles.journeyText}>
              <span className={styles.journeyIcon} aria-hidden="true">{block.icon}</span>
              {block.text}
            </p>

            {/* Плашки образования — прямо внутри карточки */}
            {block.education && (
                <ul className={styles.eduList}>
                    {EDUCATION.map((item, j) => (
                    <li key={j} className={styles.eduItem}>
                        <span className={styles.eduType}>{item.type}</span>
                        {item.honors && (
                        <span className={styles.eduHonors}>(с отличием)</span>
                        )}
                        <p className={styles.eduTitle}>{item.title}</p>
                        <p className={styles.eduDetail}>{item.detail}</p>
                    </li>
                    ))}
                </ul>
            )}

            {block.items && (
              <ul className={styles.journeyList}>
                {block.items.map((item, j) => (
                  <li key={j}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>

    {/* ── Сертификаты и дипломы ── */}
    <section className={styles.section}>
      <h2 className={styles.sectionTitle}>Сертификаты и дипломы</h2>
      <CertificatesCarousel />
    </section>
  </div>
);

export default AboutPage;
