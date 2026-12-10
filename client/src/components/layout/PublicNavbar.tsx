import { useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/common/BrandLogo'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils/cn'

export function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const handleFeaturesClick = () => {
    setMobileOpen(false)
    if (location.pathname === '/') {
      const el = document.getElementById('features')
      el?.scrollIntoView({ behavior: 'smooth' })
    } else {
      navigate('/#features')
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      'text-sm font-medium transition-colors',
      isActive ? 'text-[#1E1B4B]' : 'text-slate-600 hover:text-[#0F172A]'
    )

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo to="/" />

        <nav className="hidden items-center gap-7 md:flex" aria-label="Public navigation">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
          <button
            type="button"
            onClick={handleFeaturesClick}
            className="text-sm font-medium text-slate-600 transition-colors hover:text-[#0F172A]"
          >
            Features
          </button>
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link to="/login">
            <Button variant="ghost" size="md">
              Login
            </Button>
          </Link>
          <Link to="/register">
            <Button variant="primary" size="md">
              Get Started
            </Button>
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-700 md:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <NavLink to="/" end className={linkClass} onClick={() => setMobileOpen(false)}>
              Home
            </NavLink>
            <NavLink to="/about" className={linkClass} onClick={() => setMobileOpen(false)}>
              About
            </NavLink>
            <button
              type="button"
              onClick={handleFeaturesClick}
              className="text-left text-sm font-medium text-slate-600 hover:text-[#0F172A]"
            >
              Features
            </button>
            <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-3">
              <Link to="/login" onClick={() => setMobileOpen(false)}>
                <Button variant="secondary" className="w-full">
                  Login
                </Button>
              </Link>
              <Link to="/register" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" className="w-full">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
