import { useState } from 'react';
import styles from './RejectReasonModal.module.css';

const RejectReasonModal = ({ title, onConfirm, onClose }) => {
  const [reason, setReason] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleConfirm = async () => {
    if (!reason.trim()) return;
    setIsSending(true);
    try {
      await onConfirm(reason.trim());
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button type="button" className={styles.closeButton} onClick={onClose}>
          ×
        </button>

        <h3 className={styles.title}>{title}</h3>

        <label className={styles.label}>
          Причина удаления
          <textarea
            className={styles.textarea}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Например: оскорбления в адрес других пользователей"
            autoFocus
          />
          <span className={styles.counter}>{reason.length} / 500</span>
        </label>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.confirmButton}
            disabled={!reason.trim() || isSending}
            onClick={handleConfirm}
          >
            {isSending ? 'Удаляю...' : 'Удалить'}
          </button>
          <button
            type="button"
            className={styles.cancelButton}
            onClick={onClose}
            disabled={isSending}
          >
            Отмена
          </button>
        </div>
      </div>
    </div>
  );
};

export default RejectReasonModal;
