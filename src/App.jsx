import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import Login from './pages/LoginPage';
import Register from './pages/RegisterPage';
import ParentsPage from './pages/ParentsPage/ParentsPage';
import { useDispatch } from 'react-redux'; // только useDispatch из react-redux
import { useEffect } from 'react'; // useEffect импортируем из React
import { fetchMe } from './store/slices/auth';

function App() {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/parents" element={<ParentsPage />} />
      </Routes>
      <Footer />
    </>
  );
}

export default App;
