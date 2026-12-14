import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, Link } from 'react-router-dom'
import { register, selectAuthStatus, selectAuthError } from '@/store/slices/auth'

import styles from './Register.module.css'

function Register() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const status = useSelector(selectAuthStatus)
  const error = useSelector(selectAuthError)

  const [form, setForm] = useState({ email: '', name: '', surname: '', password: '' })

  const setField = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = async (e) => {
  e.preventDefault();
  
  // Проверяем, заполнены ли все поля
  if (!form.name || !form.surname || !form.email || !form.password) {
    console.log('Заполните все поля');
    return;
  }

  try {
    await dispatch(register({
      email: form.email,
      password: form.password,
      name: form.name,
      surname: form.surname
    })).unwrap();
    navigate('/');
  } catch (error) {
    console.error('Ошибка регистрации:', error);
  }
};

  return (
    <section className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1>Регистрация</h1>

        <label>
          Имя
          <input value={form.name} onChange={setField('name')} required />
        </label>

        <label>
          Фамилия
          <input value={form.surname} onChange={setField('surname')} required />
        </label>

        <label>
          Email
          <input type="email" value={form.email} onChange={setField('email')} required />
        </label>

        <label>
          Пароль (минимум 8 символов)
          <input
            type="password"
            minLength={8}
            value={form.password}
            onChange={setField('password')}
            required
          />
        </label>

        {error && <p className={styles.error}>{error}</p>}

        <button type="submit" disabled={status === 'loading'}>
          {status === 'loading' ? 'Создаём…' : 'Зарегистрироваться'}
        </button>

        <p className={styles.hint}>
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </form>
    </section>
  )
}

export default Register
