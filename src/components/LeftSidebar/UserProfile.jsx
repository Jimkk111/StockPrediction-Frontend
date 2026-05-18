import { useAuth } from '../../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'

function UserProfile() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // 取用户名首字母作为头像
  const initial = user?.username ? user.username[0].toUpperCase() : '?'

  return (
    <div className="user-profile">
      <div className="avatar-text" title={user?.username}>
        {initial}
      </div>
      <div className="user-info">
        <span className="username">{user?.username || '未知用户'}</span>
        <span className="user-email">{user?.email || ''}</span>
      </div>
      <button className="logout-btn" onClick={handleLogout} title="退出登录">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
          <polyline points="16,17 21,12 16,7" />
          <line x1="21" y1="12" x2="9" y2="12" />
        </svg>
      </button>
    </div>
  )
}

export default UserProfile
