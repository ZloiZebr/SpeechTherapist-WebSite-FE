import styles from './ChildBooking.module.css';
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchMyChildren,
  selectMyChildren,
  selectMyChildrenStatus,
  selectMyChildrenError,
} from '@/store/slices/booking';

const pluralYears = (n) => {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'год';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года';
  return 'лет';
};

const calcAge = (birthDate) => {
  const b = new Date(birthDate);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age -= 1;
  return age;
};

// «Иванов Иван, 5 лет» — для селектора и подписи
export const childLabel = (child) => {
  const age = calcAge(child.birth_date);
  return `${child.surname} ${child.name}, ${age} ${pluralYears(age)}`;
};

const ChildBooking = ({ value, onChange }) => {
  const dispatch = useDispatch();
  const children = useSelector(selectMyChildren);
  const status = useSelector(selectMyChildrenStatus);
  const error = useSelector(selectMyChildrenError);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchMyChildren());
  }, [dispatch, status]);

  // ровно один ребёнок — выбираем его автоматически (notes больше не трогаем)
  useEffect(() => {
    if (
      status === 'succeeded' &&
      children.length === 1 &&
      value.childId !== children[0].id
    ) {
      onChange({ childId: children[0].id, notes: value.notes });
    }
  }, [status, children, value.childId, onChange]);

  const notesField = (
    <label className={styles.field}>
      Комментарий (необязательно):
      <input
        type="text"
        value={value.notes}
        onChange={(e) => onChange({ childId: value.childId, notes: e.target.value })}
        placeholder="Например: просим занятие поспокойнее"
        maxLength={500}
      />
    </label>
  );

  if (status === 'loading') {
    return <p className={styles.note}>Загрузка данных о детях...</p>;
  }
  if (status === 'failed') {
    return <p className={styles.noteError}>{error}</p>;
  }

  // два и более детей — селектор + комментарий
  if (children.length >= 2) {
    return (
      <>
        <label className={styles.field}>
          Для кого занятие:
          <select
            value={value.childId ?? ''}
            onChange={(e) =>
              onChange({ childId: Number(e.target.value), notes: value.notes })
            }
          >
            <option value="">Выберите ребёнка</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>
                {childLabel(c)}
              </option>
            ))}
          </select>
        </label>
        {notesField}
      </>
    );
  }

  // ровно один ребёнок — он уже выбран, остаётся комментарий
  if (children.length === 1) {
    return (
      <>
        <p className={styles.note}>
          Занятие для: <strong>{childLabel(children[0])}</strong>
        </p>
        {notesField}
      </>
    );
  }

  // детей нет — только комментарий
  return notesField;
};

export default ChildBooking;
