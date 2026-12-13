import { Outlet } from 'react-router-dom'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Aside from '@/components/Aside'
import styles from './Layout.module.css'

function Layout() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <div className="container">
          <div className={styles.content}>
            <Aside />
            <section className={styles.outlet}>
              <Outlet />
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Layout
