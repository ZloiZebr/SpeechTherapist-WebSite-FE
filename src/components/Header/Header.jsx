  import styles from './Header.module.css'
  import { NavLink } from 'react-router-dom'
  import { useDispatch, useSelector } from 'react-redux'
  import { useNavigate } from 'react-router-dom'
  import { useState, useEffect } from 'react'
  import logo from '../../assets/logo.jpg'
  import { getTheme, applyTheme, toggleTheme } from '@/theme'
  import { selectUser, selectIsAuthenticated, selectIsAdmin, logoutUser } from '@/store/slices/auth';

  const MENU = [
    { path: '/', label: 'Главная' },
    { path: '/services', label: 'Услуги' },
    { path: '/parents', label: 'Родителям' },
    { path: '/gallery', label: 'Галерея' },
    { path: '/about', label: 'Обо мне' },
    { path: '/reviews', label: 'Отзывы' },
    { path: '/contacts', label: 'Контакты' },
  ]

  function Header() {
    const dispatch = useDispatch()
    const navigate = useNavigate()
    const user = useSelector(selectUser);
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const isAdmin = useSelector(selectIsAdmin);
    const [theme, setTheme] = useState(getTheme());

    useEffect(() => {
      applyTheme(getTheme());
    }, []);

    const handleToggleTheme = () => {
      setTheme(toggleTheme());
    };

    const handleLogout = async () => {
      await dispatch(logoutUser())
      navigate('/')
    }

    return (
      <header className={styles.header}>
        <NavLink to="/" className={styles.logo}>
          <img src={logo} alt="Логотип" className={styles.logoImg} />
          <span>Логопед Дарья Никитцева</span>
        </NavLink>

        <nav className={styles.nav}>
          {MENU.map(({ path, label }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) => (isActive ? styles.linkActive : styles.link)}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.right}>
          <div className={styles.auth}>
            {!isAuthenticated ? (
              <>
                <NavLink to="/login" className={styles.link}>Вход</NavLink>
                <NavLink to="/register" className={styles.link}>Регистрация</NavLink>
              </>
            ) : (
              <div className={styles.userBlock}>
                <span className={styles.userEmail}>{user?.email}</span>
                <div className={styles.userActions}>
                  <NavLink
                    to={isAdmin ? '/admin' : '/profile'}
                    className={styles.profileBtn}
                  >
                    Мой профиль
                  </NavLink>
                  <button
                    type="button"
                    className={styles.logoutBtn}
                    onClick={handleLogout}
                  >
                    Выйти
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            className={styles.themeToggle}
            aria-label="Сменить тему"
            onClick={handleToggleTheme}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>
    )
  }

  export default Header
