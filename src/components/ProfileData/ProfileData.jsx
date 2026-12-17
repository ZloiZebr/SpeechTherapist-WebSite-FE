// src/components/ProfileData/ProfileData.jsx
import styles from './ProfileData.module.css';
import ProfileForm from './ProfileForm';
import PasswordChangeForm from './PasswordChangeForm';
import ChildrenSection from './ChildrenSection';

const ProfileData = () => (
  <div className={styles.section}>
    <h2 className={styles.title}>Мои данные</h2>
    <ProfileForm />
    <PasswordChangeForm />
    <ChildrenSection />
  </div>
);

export default ProfileData;
