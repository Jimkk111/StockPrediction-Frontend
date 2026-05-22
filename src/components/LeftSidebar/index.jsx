import './LeftSidebar.css'
import SidebarMenu from './SidebarMenu'

function LeftSidebar({ className }) {
  return (
    <aside className={`left-sidebar ${className || ''}`}>
      <SidebarMenu />
    </aside>
  )
}

export default LeftSidebar
