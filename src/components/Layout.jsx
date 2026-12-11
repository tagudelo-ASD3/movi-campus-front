import { Outlet } from 'react-router-dom'
import TopNav from './TopNav.jsx'
import BottomNav from './BottomNav.jsx'

export default function Layout({ user }) {
  return (
    <>
      <TopNav user={user} />
      <main className="layout-main">
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}
