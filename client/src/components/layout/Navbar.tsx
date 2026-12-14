import { useAuth } from '../../hooks/useAuth'
import { ROLE_LABEL, ROLE_TONE } from '../../utils/ui'
import Badge from '../ui/Badge'

const Navbar = () => {
  const { user, logout } = useAuth()
  if (!user) return null

  return (
    <header className="navbar">
      <span className="navbar__brand">Student Monitoring</span>

      <div className="navbar__user">
        <Badge tone={ROLE_TONE[user.role]}>{ROLE_LABEL[user.role]}</Badge>
        <span className="navbar__name">{user.name}</span>
        <button type="button" className="navbar__logout" onClick={() => void logout()}>
          Log out
        </button>
      </div>
    </header>
  )
}

export default Navbar
