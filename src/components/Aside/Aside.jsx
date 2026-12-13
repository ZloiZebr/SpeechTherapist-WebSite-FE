import styles from './Aside.module.css'
import { NavLink } from 'react-router-dom'

const ASIDE_ITEMS = [
  { path: '/profile', label: 'Профиль' },
  { path: '/bookings', label: 'Мои записи' },
  // позже: разделы для админа
]

function Aside() {
  return (
    <aside className={styles.aside}>
      <nav className={styles.nav}>
        {ASIDE_ITEMS.map(({ path, label }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              isActive ? `${styles.item} ${styles.itemActive}` : styles.item
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

export default Aside
