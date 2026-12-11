import { Outlet, useLocation } from 'react-router-dom'
import { getSession } from '../services/auth.js'
import TopNav from './TopNav.jsx'
import BottomNav from './BottomNav.jsx'

export default function Layout() {
  useLocation()
  const user = getSession() || { name: 'Usuario', photo: null }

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
