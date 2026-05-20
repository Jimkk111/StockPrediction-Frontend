import './LeftSidebar.css'
import SidebarMenu from './SidebarMenu'

function LeftSidebar({ className, activeView, onViewChange }) {
  return (
    <aside className={`left-sidebar ${className || ''}`}>
      <SidebarMenu activeView={activeView} onViewChange={onViewChange} />
    </aside>
  )
}

export default LeftSidebar
