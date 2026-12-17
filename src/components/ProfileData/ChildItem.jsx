// src/components/ProfileData/ChildItem.jsx
import { pluralYears } from './utils';
import ChildForm from './ChildForm';
import styles from './ProfileData.module.css';

const ChildItem = ({ child, isEditing, editDraft, isSaving, onStartEdit, onSave, onCancelEdit, onDelete }) => (
  <li className={styles.childItem}>
    {isEditing ? (
      <ChildForm
        initialValues={editDraft}
        submitLabel="Сохранить"
        isSaving={isSaving}
        onSubmit={(payload) => onSave(child.id, payload)}
        onCancel={onCancelEdit}
      />
    ) : (
      <>
        <div className={styles.childInfo}>
          <span className={styles.childName}>
            {child.surname} {child.name}
          </span>
          <span className={styles.childMeta}>
            {new Date(child.birth_date).toLocaleDateString('ru-RU')} · {child.age}{' '}
            {pluralYears(child.age)}
          </span>
        </div>
        <div className={styles.childActions}>
          <button
            type="button"
            className={styles.secondaryButton}
            onClick={() => onStartEdit(child)}
          >
            Изменить
          </button>
          <button
            type="button"
            className={styles.dangerButton}
            onClick={() => onDelete(child.id)}
          >
            Удалить
          </button>
        </div>
      </>
    )}
  </li>
);

export default ChildItem;
