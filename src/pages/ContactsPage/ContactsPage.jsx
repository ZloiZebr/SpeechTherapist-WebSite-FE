// pages/ContactsPage/ContactsPage.jsx
import styles from './ContactsPage.module.css';
import vkQr from '../../assets/vk-qr.png';
import vkIcon from '../../assets/icon-vk.png';
import maxIcon from '../../assets/Max-logo.png';
import maxQr from '../../assets/QR-max.jpg';

const ADDRESS = 'Мурманск, ул. Карла Маркса 29, офис 408 (1), ТЦ «Центральный»';

const ContactsPage = () => (
  <div className={styles.page}>
    <h1 className={styles.title}>Контакты</h1>
    <p className={styles.subtitle}>
      Свяжитесь удобным для Вас способом.
    </p>

    <div className={styles.layout}>
      {/* ── Левая колонка: контакты ── */}
      <div className={styles.info}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Телефон</h2>
          <a href="tel:+79508985040" className={styles.phone}>
            +7 950 898-50-40
          </a>
          <p className={styles.hint}>
            Звоните или пишите — отвечу между занятиями
          </p>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>ВКонтакте</h2>
          <div className={styles.qrRow}>
            <img src={vkQr} alt="QR-код VK" className={styles.qr} />
            <a
              href="https://vk.ru/logoped_nikittseva"
              target="_blank"
              rel="noreferrer"
              className={styles.socialLink}
            >
              <img src={vkIcon} alt="" className={styles.icon} />
              vk.ru/logoped_nikittseva
            </a>
          </div>
          <p className={styles.hint}>Наведите камеру на QR-код или нажмите на ссылку</p>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Max</h2>
          <div className={styles.qrRow}>
            <img src={maxQr} alt="QR-код Max" className={styles.qr} />
            <a
              href="https://max.ru/u/f9LHodD0cOIUC2EjqkOLzxaf_OGkoAFX8VVF6IfIqvdeJXwAAcsOChTaZ44"
              target="_blank"
              rel="noreferrer"
              className={styles.socialLink}
            >
              <img src={maxIcon} alt="" className={styles.icon} />
              Написать в Max
            </a>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Адрес</h2>
          <p className={styles.address}>{ADDRESS}</p>
        </div>
      </div>

      {/* ── Правая колонка: карта ── */}
      <div className={styles.mapWrap}>
        <iframe
          title="Карта: логопедический кабинет в Мурманске"
          src="https://yandex.ru/map-widget/v1/?text=%D0%9C%D1%83%D1%80%D0%BC%D0%B0%D0%BD%D1%81%D0%BA%2C%20%D1%83%D0%BB%D0%B8%D1%86%D0%B0%20%D0%9A%D0%B0%D1%80%D0%BB%D0%B0%20%D0%9C%D0%B0%D1%80%D0%BA%D1%81%D0%B0%2C%2029&z=16"
          allowFullScreen
          loading="lazy"
          className={styles.map}
        />
      </div>
    </div>
  </div>
);

export default ContactsPage;
