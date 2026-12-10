import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface BrandLogoProps {
  to?: string
  className?: string
  showSubtitle?: boolean
}

export function BrandLogo({ to = '/', className, showSubtitle = false }: BrandLogoProps) {
  return (
    <Link to={to} className={cn('inline-flex items-center gap-2.5 group focus:outline-none', className)}>
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E1B4B] text-white transition-colors group-hover:bg-[#312E81]">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <rect x="9" y="3" width="6" height="4" rx="1" />
          <path d="m9 14 2 2 4-4" />
        </svg>
      </span>
      <span className="flex flex-col">
        <span className="text-[15px] font-semibold tracking-tight text-[#0F172A] leading-none">
          BriefReady
        </span>
        {showSubtitle && (
          <span className="text-[11px] font-medium text-slate-500 mt-0.5">
            Requirement Clarity AI
          </span>
        )}
      </span>
    </Link>
  )
}
