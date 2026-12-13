import styles from './Footer.module.css'
import vkQr from '../../assets/vk-qr.png'
import vkIcon from '../../assets/icon-vk.png'
import maxIcon from '../../assets/Max-logo.png'
import maxQr from '../../assets/QR-max.jpg'
import logo from '../../assets/logo.jpg'

function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.columns}>
        <div className={styles.col}>
          <strong className={styles.colTitle}>Контакты</strong>
          <p>
            Телефон: +7 950 898-50-40<br />
            Email: <a href="mailto:c2608g@mail.ru">c2608g@mail.ru</a>
          </p>
        </div>

        <div className={styles.col}>
          <img src={vkQr} alt="QR-код VK" className={styles.qr} />
          <a href="https://vk.ru/logoped_nikittseva" className={styles.vkLink}>
            <img src={logo} alt="Логотип" className={styles.logo} />
            <img src={vkIcon} alt="VK" className={styles.icon} />
            vk.ru/logoped_nikittseva
          </a>
        </div>

        <div className={styles.col}>
          <img src={maxQr} alt="QR-код Max" className={styles.qr} />
          <a href="https://max.ru/u/f9LHodD0cOIUC2EjqkOLzxaf_OGkoAFX8VVF6IfIqvdeJXwAAcsOChTaZ44" className={styles.maxLink}>
            <img src={maxIcon} alt="Max" className={styles.icon} />
            Написать в Max
          </a>
        </div>
      </div>

      <div className={styles.bottom}>
        <p>© Д.В. Никитцева 2026</p>
        <a href="/privacy" className={styles.privacy}>Политика конфиденциальности</a>
      </div>
    </footer>
  )
}

export default Footer
