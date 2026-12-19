// components/CertificatesCarousel/CertificatesCarousel.jsx
import { useState } from 'react';
import styles from './CertificatesCarousel.module.css';

// Список файлов из public/certificates — дописывайте сюда имена по мере добавления
const CERTIFICATES = [
  { src: '/certificates/19.jpg', title: 'Диплом магистра c отличием' },
  { src: '/certificates/18.jpg', title: 'Диплом о профессионально переподготовке' },
  { src: '/certificates/17.jpg', title: 'Диплом бакалавка с отличием' },
  // { src: '/certificates/…', title: '…' },
];

const CertificatesCarousel = () => {
  const [index, setIndex] = useState(0);

  const goTo = (i) => setIndex((i + CERTIFICATES.length) % CERTIFICATES.length);
  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);

  if (CERTIFICATES.length === 0) return null;

  return (
    <div className={styles.wrap}>
      <div className={styles.row}>
        <button className={styles.arrow} onClick={prev} aria-label="Предыдущий документ">
          ‹
        </button>

        <div className={styles.viewport}>
          <div
            className={styles.track}
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {CERTIFICATES.map((item, i) => (
              <figure className={styles.slide} key={item.src}>
                <img src={item.src} alt={item.title} className={styles.media} />
                <figcaption className={styles.caption}>{item.title}</figcaption>
              </figure>
            ))}
          </div>
        </div>

        <button className={styles.arrow} onClick={next} aria-label="Следующий документ">
          ›
        </button>
      </div>

      <div className={styles.dots}>
        {CERTIFICATES.map((item, i) => (
          <button
            key={item.src}
            onClick={() => goTo(i)}
            aria-label={`Документ ${i + 1}`}
            className={`${styles.dot} ${i === index ? styles.dotActive : ''}`}
          />
        ))}
      </div>
    </div>
  );
};

export default CertificatesCarousel;
