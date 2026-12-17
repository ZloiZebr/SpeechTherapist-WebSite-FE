// src/components/ProfileData/ChildrenSection.jsx
import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchChildren,
  addChild,
  updateChild,
  deleteChild,
  selectChildren,
  selectChildrenStatus,
  selectChildrenError,
  selectChildActionError,
} from '@/store/slices/profile';
import ChildItem from './ChildItem';
import ChildForm from './ChildForm';
import styles from './ProfileData.module.css';

const ChildrenSection = () => {
  const dispatch = useDispatch();
  const children = useSelector(selectChildren);
  const status = useSelector(selectChildrenStatus);
  const loadError = useSelector(selectChildrenError);
  const actionError = useSelector(selectChildActionError);

  // черновик правки живёт локально в секции: { id, ...поля }
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(fetchChildren());
  }, [dispatch]);

  const handleStartEdit = (child) =>
    setEditing({
      id: child.id,
      name: child.name,
      surname: child.surname,
      birth_date: child.birth_date,
    });

  const handleSaveEdit = (childId, payload) => {
    dispatch(updateChild({ childId, ...payload }));
    setEditing(null);
  };

  const handleDelete = (childId) => {
    if (window.confirm('Удалить ребёнка из профиля?')) {
      dispatch(deleteChild(childId));
    }
  };

  return (
    <>
      <h3 className={styles.subtitle}>Мои дети</h3>

      {status === 'loading' && <p className={styles.note}>Загрузка...</p>}
      {status === 'failed' && <p className={styles.errorMessage}>{loadError}</p>}
      {status === 'succeeded' && children.length === 0 && (
        <p className={styles.note}>Записей пока нет — добавьте ребёнка ниже</p>
      )}

      <ul className={styles.childList}>
        {children.map((child) => (
          <ChildItem
            key={child.id}
            child={child}
            isEditing={editing?.id === child.id}
            editDraft={editing}
            isSaving={false}
            onStartEdit={handleStartEdit}
            onSave={handleSaveEdit}
            onCancelEdit={() => setEditing(null)}
            onDelete={handleDelete}
          />
        ))}
      </ul>

      <ChildForm submitLabel="Добавить ребёнка" onSubmit={(payload) => dispatch(addChild(payload))} />

      {actionError && <p className={styles.errorMessage}>{actionError}</p>}
    </>
  );
};

export default ChildrenSection;
