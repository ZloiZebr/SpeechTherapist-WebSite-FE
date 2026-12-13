import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import {
  sendFeedback,
  resetFeedbackStatus,
  selectFeedbackStatus,
  selectFeedbackError,
} from '@/store/slices/feedback'
import styles from './FeedbackForm.module.css'

const EMPTY_FORM = { name: '', email: '', phone: '', question: '' }

function FeedbackForm() {
  const dispatch = useDispatch()
  const status = useSelector(selectFeedbackStatus)
  const error = useSelector(selectFeedbackError)

  const [form, setForm] = useState(EMPTY_FORM)

  useEffect(() => {
    if (status === 'succeeded') {
      const timer = setTimeout(() => dispatch(resetFeedbackStatus()), 5000)
      return () => clearTimeout(timer)
    }
  }, [status, dispatch])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((f) => ({ ...f, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    await dispatch(sendFeedback(form))
    setForm(EMPTY_FORM)
  }

  return (
    <section className={styles.section} id="feedback">
      <h2 className={styles.title}>Остались вопросы?</h2>
      <p className={styles.subtitle}>
        Напишите мне — отвечу на вашу почту в ближайшее время.
      </p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.row}>
          <input
            className={styles.input}
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Ваше имя *"
            required
            minLength={2}
            maxLength={100}
          />
          <input
            className={styles.input}
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email *"
            required
          />
          <input
            className={styles.input}
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Телефон"
            maxLength={20}
          />
        </div>

        <textarea
          className={styles.textarea}
          name="question"
          value={form.question}
          onChange={handleChange}
          placeholder="Ваш вопрос * (минимум 10 символов)"
          required
          minLength={10}
          maxLength={2000}
          rows={5}
        />

        <button
          type="submit"
          className={styles.submit}
          disabled={status === 'loading'}
        >
          {status === 'loading' ? 'Отправляю…' : 'Отправить вопрос'}
        </button>

        {status === 'succeeded' && (
          <p className={styles.ok}>Вопрос отправлен — отвечу на вашу почту.</p>
        )}
        {status === 'failed' && (
          <p className={styles.err}>
            {error || 'Что-то пошло не так — попробуйте ещё раз.'}
          </p>
        )}
      </form>
    </section>
  )
}

export default FeedbackForm
