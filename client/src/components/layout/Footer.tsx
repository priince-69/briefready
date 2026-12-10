import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/common/BrandLogo'

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <BrandLogo to="/" />
          <p className="max-w-sm text-xs leading-relaxed text-slate-500">
            Turn vague project requests into clear, actionable project briefs. Never confuse an AI assumption for a confirmed client requirement.
          </p>
        </div>

        <nav className="flex flex-wrap items-center gap-6 text-sm text-slate-600" aria-label="Footer navigation">
          <Link to="/about" className="transition-colors hover:text-[#0F172A]">
            About
          </Link>
          <Link to="/contact" className="transition-colors hover:text-[#0F172A]">
            Contact
          </Link>
          <Link to="/privacy" className="transition-colors hover:text-[#0F172A]">
            Privacy Policy
          </Link>
          <Link to="/terms" className="transition-colors hover:text-[#0F172A]">
            Terms
          </Link>
        </nav>

        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} BriefReady. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
