import styles from './AdminFeedback.module.css';
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchAdminFeedback,
  answerFeedback,
  deleteAdminFeedback,
  resetAdminFeedbackError,
  selectAdminFeedback,
  selectAdminFeedbackStatus,
  selectAdminFeedbackError,
  selectFeedbackAnswerStatus,
  selectFeedbackAnswerError,
} from '@/store/slices/feedbackAdmin';

const formatDateTime = (iso) => {
  const d = new Date(iso);
  const date = d.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const time = d.toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${date} в ${time}`;
};

const FILTERS = [
  { label: 'Неотвеченные', value: false },
  { label: 'Отвеченные', value: true },
  { label: 'Все', value: null },
];

const EMPTY_EDITOR = { id: null, answer: '', resend: true };

const AdminFeedback = () => {
  const dispatch = useDispatch();

  const items = useSelector(selectAdminFeedback);
  const status = useSelector(selectAdminFeedbackStatus);
  const error = useSelector(selectAdminFeedbackError);
  const answerStatus = useSelector(selectFeedbackAnswerStatus);
  const answerError = useSelector(selectFeedbackAnswerError);

  const [filter, setFilter] = useState(null);
  const [editor, setEditor] = useState(EMPTY_EDITOR); // открытая форма ответа
  const [sentId, setSentId] = useState(null); // по кому только что ушла почта

  useEffect(() => {
    dispatch(fetchAdminFeedback(filter));
  }, [dispatch, filter]);

  const startEditor = (item, mode) => {
    setEditor({
      id: item.id,
      answer: item.answer ?? '',
      // при первом ответе флаг не нужен; при правке — отправляем повторно
      resend: mode === 'edit',
    });
    setSentId(null);
    dispatch(resetAdminFeedbackError());
  };

  const closeEditor = () => setEditor(EMPTY_EDITOR);

  const handleSend = () => {
    dispatch(
      answerFeedback({
        feedbackId: editor.id,
        answer: editor.answer.trim(),
        resend: editor.resend,
      }),
    )
      .unwrap()
      .then(() => {
        setSentId(editor.id);
        closeEditor();
      });
  };

  const handleDelete = (item) => {
    if (window.confirm(`Удалить вопрос от «${item.name}»? Восстановить будет нельзя`)) {
      dispatch(deleteAdminFeedback(item.id));
    }
  };

  return (
    <div className={styles.block}>
      <h2 className={styles.title}>Вопросы пользователей</h2>

      {/* Фильтры по статусу ответа */}
      <div className={styles.filters}>
        {FILTERS.map((f) => (
          <button
            key={f.label}
            type="button"
            className={`${styles.filterButton} ${
              filter === f.value ? styles.filterActive : ''
            }`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.noteError}>{error}</p>}
      {status === 'succeeded' && items.length === 0 && (
        <p className={styles.note}>Вопросов по выбранному фильтру нет</p>
      )}

      {items.map((item) => (
        <article key={item.id} className={styles.card}>
          <div className={styles.cardHeader}>
            <div className={styles.cardAuthor}>
              <strong>{item.name}</strong>
              <span className={styles.cardMeta}>
                {item.email}
                {item.phone ? ` · ${item.phone}` : ''}
              </span>
            </div>
            <span
              className={`${styles.badge} ${
                item.is_answered ? styles.badgeAnswered : styles.badgePending
              }`}
            >
              {item.is_answered ? 'Отвечено' : 'Неотвеченный'}
            </span>
          </div>

          <p className={styles.cardDate}>Вопрос задан: {formatDateTime(item.created_at)}</p>
          <p className={styles.question}>{item.question}</p>

          {item.is_answered && (
            <div className={styles.answerBlock}>
              <p className={styles.answerTitle}>
                Ваш ответ{item.answered_at ? ` (от ${formatDateTime(item.answered_at)})` : ''}:
              </p>
              <p className={styles.answerText}>{item.answer}</p>
            </div>
          )}

          {/* Форма ответа: для неотвеченного или в режиме правки */}
          {editor.id === item.id ? (
            <div className={styles.editor}>
              <textarea
                className={styles.editorTextarea}
                value={editor.answer}
                onChange={(e) => setEditor({ ...editor, answer: e.target.value })}
                placeholder="Текст ответа (минимум 5 символов)"
                maxLength={4000}
                rows={4}
              />
              {item.is_answered && (
                <label className={styles.resendLabel}>
                  <input
                    type="checkbox"
                    checked={editor.resend}
                    onChange={(e) => setEditor({ ...editor, resend: e.target.checked })}
                  />
                  Отправить письмо повторно
                </label>
              )}
              {answerError && <p className={styles.noteError}>{answerError}</p>}
              <div className={styles.editorActions}>
                <button
                  type="button"
                  className={styles.primaryButton}
                  disabled={editor.answer.trim().length < 5 || answerStatus === 'loading'}
                  onClick={handleSend}
                >
                  {answerStatus === 'loading'
                    ? 'Отправляю...'
                    : item.is_answered
                      ? 'Сохранить и отправить'
                      : 'Ответить и отправить на почту'}
                </button>
                <button type="button" className={styles.ghostButton} onClick={closeEditor}>
                  Отмена
                </button>
              </div>
            </div>
          ) : (
            <div className={styles.cardActions}>
              {sentId === item.id && (
                <span className={styles.sentNote}>Ответ отправлен на почту ✓</span>
              )}
              <button
                type="button"
                className={styles.primaryButton}
                onClick={() => startEditor(item, item.is_answered ? 'edit' : 'new')}
              >
                {item.is_answered ? 'Изменить ответ' : 'Ответить'}
              </button>
              <button
                type="button"
                className={styles.deleteButton}
                onClick={() => handleDelete(item)}
              >
                Удалить
              </button>
            </div>
          )}
        </article>
      ))}
    </div>
  );
};

export default AdminFeedback;
