// src/components/AdminStats/AdminStats.jsx
import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import {
  fetchStats,
  selectStats,
  selectStatsStatus,
  selectStatsError,
} from '@/store/slices/stats';
import styles from './AdminStats.module.css';

const ACCENT = '#c74b8a';
const ACCENT_SOFT = '#ec9fc0';

const formatPrice = (value) => `${Number(value).toLocaleString('ru-RU')} ₽`;

const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`;

const formatMonth = (month) => {
  const [year, m] = month.split('-');
  const names = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь',
    'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  return `${names[Number(m) - 1]} ${year}`;
};

const AdminStats = () => {
  const dispatch = useDispatch();
  const stats = useSelector(selectStats);
  const status = useSelector(selectStatsStatus);
  const error = useSelector(selectStatsError);

  useEffect(() => {
    if (status === 'idle') {
      dispatch(fetchStats());
    }
  }, [dispatch, status]);

  if (status === 'loading') {
    return <p className={styles.note}>Загрузка статистики...</p>;
  }
  if (status === 'failed') {
    return <p className={styles.noteError}>{error}</p>;
  }
  if (!stats) return null;

  const {
    service_ratings: serviceRatings,
    hour_stats: hourStats,
    monthly_income: monthlyIncome,
  } = stats;

  return (
    <div className={styles.wrap}>
      <h2 className={styles.title}>Статистика</h2>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Популярность услуг</h3>
        <p className={styles.cardNote}>по состоявшимся занятиям</p>
        {serviceRatings.length === 0 ? (
          <p className={styles.note}>Пока нет проведённых занятий</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={serviceRatings}
              layout="vertical"
              barCategoryGap="25%"
              margin={{ top: 4, right: 40, bottom: 4, left: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="service_name"
                width={160}
                tick={{ fontSize: 11 }}
                tickFormatter={(v) => (v.length > 18 ? `${v.slice(0, 18)}…` : v)}
              />
              <Tooltip formatter={(v) => [`${v} зан.`, 'Проведено']} />
              <Bar dataKey="bookings_count" fill={ACCENT} radius={[0, 8, 8, 0]}>
                <LabelList dataKey="bookings_count" position="right" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Популярные часы занятий</h3>
        <p className={styles.cardNote}>подтверждённые и состоявшиеся брони</p>
        {hourStats.length === 0 ? (
          <p className={styles.note}>Пока нет активных бронирований</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={hourStats}
              barCategoryGap="25%"
              margin={{ top: 4, right: 8, bottom: 4, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="hour"
                tickFormatter={formatHour}
                tick={{ fontSize: 12 }}
              />
              <YAxis allowDecimals={false} />
              <Tooltip
                labelFormatter={formatHour}
                formatter={(v) => [`${v} брон.`, 'Записей']}
              />
              <Bar dataKey="bookings_count" fill={ACCENT_SOFT} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>

      <section className={styles.card}>
        <h3 className={styles.cardTitle}>Доход по месяцам</h3>
        <p className={styles.cardNote}>по проведённым занятиям</p>
        {monthlyIncome.length === 0 ? (
          <p className={styles.note}>Пока нет проведённых занятий</p>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart
              data={monthlyIncome}
              barCategoryGap="25%"
              margin={{ top: 4, right: 8, bottom: 4, left: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="month"
                tickFormatter={formatMonth}
                tick={{ fontSize: 12 }}
              />
              <YAxis
                tickFormatter={(v) => `${Math.round(Number(v) / 1000)}к`}
              />
              <Tooltip
                labelFormatter={formatMonth}
                formatter={(v) => [formatPrice(v), 'Доход']}
              />
              <Bar dataKey="total" fill={ACCENT} barSize={28} radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </section>
    </div>
  );
};

export default AdminStats;
