// src/components/ProfileData/ChildForm.jsx
import { useState } from 'react';
import styles from './ProfileData.module.css';

const EMPTY = { name: '', surname: '', birth_date: '' };

const ChildForm = ({ initialValues = EMPTY, submitLabel, isSaving, onSubmit, onCancel }) => {
  const [draft, setDraft] = useState(initialValues);

  const isValid = draft.name.trim() && draft.surname.trim() && draft.birth_date;

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit({
      name: draft.name.trim(),
      surname: draft.surname.trim(),
      birth_date: draft.birth_date,
    });
  };

  return (
    <div className={styles.childForm}>
      <input
        className={styles.input}
        value={draft.name}
        onChange={(e) => setDraft({ ...draft, name: e.target.value })}
        placeholder="Имя ребёнка"
      />
      <input
        className={styles.input}
        value={draft.surname}
        onChange={(e) => setDraft({ ...draft, surname: e.target.value })}
        placeholder="Фамилия ребёнка"
      />
      <input
        type="date"
        className={styles.input}
        value={draft.birth_date}
        onChange={(e) => setDraft({ ...draft, birth_date: e.target.value })}
      />
      <div className={styles.childActions}>
        <button
          type="button"
          className={styles.primaryButton}
          disabled={!isValid || isSaving}
          onClick={handleSubmit}
        >
          {isSaving ? 'Сохраняю...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            className={styles.secondaryButton}
            disabled={isSaving}
            onClick={onCancel}
          >
            Отмена
          </button>
        )}
      </div>
    </div>
  );
};

export default ChildForm;
