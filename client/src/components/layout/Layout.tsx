import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Sidebar from './Sidebar'

const Layout = () => (
  <div className="app-shell">
    <a className="skip-link" href="#main-content">
      Skip to content
    </a>
    <Navbar />
    <div className="app-body">
      <Sidebar />
      <main id="main-content" className="app-main">
        <Outlet />
      </main>
    </div>
  </div>
)

export default Layout
