import './LeftSidebar.css'
import UserProfile from './UserProfile'
import SidebarMenu from './SidebarMenu'

function LeftSidebar({ className, activeView, onViewChange }) {
  return (
    <aside className={`left-sidebar ${className || ''}`}>
      <UserProfile />
      <SidebarMenu activeView={activeView} onViewChange={onViewChange} />
    </aside>
  )
}

export default LeftSidebar
