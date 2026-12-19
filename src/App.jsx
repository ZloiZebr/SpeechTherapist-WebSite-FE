// App.jsx
import { Routes, Route } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import HomePage from '@/pages/HomePage';
import Login from '@/pages/LoginPage';
import Register from '@/pages/RegisterPage';
import ParentsPage from '@/pages/ParentsPage/ParentsPage';
import ArticlePage from '@/pages/ArticlePage/ArticlePage';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { fetchMe } from '@/store/slices/auth';
import ServicesPage from '@/pages/ServicesPage';
import AdminPage from '@/pages/AdminPage';
import AdminRoute from '@/components/AdminRoute';
import styles from './App.module.css';
import GalleryPage from '@/pages/GalleryPage';
import ProfilePage from '@/pages/ProfilePage';
import MyServices from '@/pages/MyServices/MyServices';
import BookingPage from '@/pages/BookingPage/BookingPage';
import ReviewsPage from '@/pages/ReviewsPage/ReviewsPage';
import ContactsPage from './pages/ContactsPage/ContactsPage';
import AboutPage from './pages/AboutPage/AboutPage';
import ProcedurePage from './pages/ProcedurePage/ProcedurePage';

// временные заглушки для ещё не готовых страниц
const Placeholder = ({ title }) => (
  <p style={{ textAlign: 'center', padding: '40px', color: '#888' }}>
    {title} — в разработке
  </p>
);

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <div className={styles.app}>
      <Header />
      <main className={styles.main}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/parents" element={<ParentsPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/articles/:slug" element={<ArticlePage />} />
          <Route path="/gallery" element={<GalleryPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/my-services" element={<MyServices />} />
          <Route path="/reviews" element={<ReviewsPage />} />
          <Route path="/contacts" element={<ContactsPage />} />
          <Route path="/procedure" element={<ProcedurePage />} />
          <Route path="/booking/:serviceId" element={<BookingPage />} />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
