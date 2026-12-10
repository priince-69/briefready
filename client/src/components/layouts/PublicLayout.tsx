import { Outlet } from 'react-router-dom'
import { AuthenticatedNavbar } from '@/components/layout/AuthenticatedNavbar'
import { Footer } from '@/components/layout/Footer'
import { PublicNavbar } from '@/components/layout/PublicNavbar'
import { useAuth } from '@/context/AuthContext'

export function PublicLayout() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFB] text-[#0F172A]">
      {isAuthenticated ? <AuthenticatedNavbar /> : <PublicNavbar />}
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
