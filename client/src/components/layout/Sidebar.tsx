import { NavLink } from 'react-router-dom'
import { NAV_ITEMS } from '../../config/access'
import { useAuth } from '../../hooks/useAuth'

const Sidebar = () => {
  const { user } = useAuth()
  if (!user) return null

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role))

  return (
    <aside className="sidebar">
      <nav aria-label="Main navigation">
        <ul className="sidebar__list">
          {items.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                className={({ isActive }) => `sidebar__link${isActive ? ' is-active' : ''}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  )
}

export default Sidebar
