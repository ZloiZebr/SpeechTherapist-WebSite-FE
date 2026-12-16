import styles from './FailMessage.module.css';

const FailMessage = ({ message }) => {
  return (
    <div className={styles.error}>
      <h3 className={styles.title}>Ошибка!</h3>
      <p className={styles.message}>{message}</p>
    </div>
  );
};

export default FailMessage;
