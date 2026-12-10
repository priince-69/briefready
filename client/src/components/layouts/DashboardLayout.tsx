import { Outlet } from 'react-router-dom'
import { AuthenticatedNavbar } from '@/components/layout/AuthenticatedNavbar'
import { Footer } from '@/components/layout/Footer'

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFB] text-[#0F172A]">
      <AuthenticatedNavbar />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
