// components/DocumentsCarousel/DocumentsCarousel.jsx
import { useState } from 'react';
import styles from './DocumentsCarousel.module.css';

// Документы из public/documents — дописывайте файлы по мере добавления
const DOCUMENTS = [
  { src: '/documents/Document_2.jpg', title: 'Правила частной практики' },
  { src: '/documents/Document_1.jpg', title: 'Правила оплаты логопедических услуг' },
  { src: '/documents/Document_3.jpg', title: 'ПРавила переносов и отмены' },
];

const DocumentsCarousel = () => {
  const [index, setIndex] = useState(0);

  const goTo = (i) => setIndex((i + DOCUMENTS.length) % DOCUMENTS.length);
  const prev = () => goTo(index - 1);
  const next = () => goTo(index + 1);

  if (DOCUMENTS.length === 0) return null;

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
            {DOCUMENTS.map((item, i) => (
              <figure className={styles.slide} key={item.src}>
                <img src={item.src} alt={item.title} className={styles.media} />
                {item.title && (
                  <figcaption className={styles.caption}>{item.title}</figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>

        <button className={styles.arrow} onClick={next} aria-label="Следующий документ">
          ›
        </button>
      </div>

      <div className={styles.dots}>
        {DOCUMENTS.map((item, i) => (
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

export default DocumentsCarousel;
