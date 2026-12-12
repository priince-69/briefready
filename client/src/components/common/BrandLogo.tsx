
import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

interface BrandLogoProps {
  to?: string
  className?: string
  showSubtitle?: boolean
}

export function BrandLogo({
  to = '/',
  className,
  showSubtitle = false,
}: BrandLogoProps) {
  return (
    <Link
      to={to}
      className={cn(
        'inline-flex flex-col items-start focus:outline-none',
        className
      )}
      aria-label="BriefReady home"
    >
      {/* BriefReady SVG Logo */}
      <img
        src="/briefready-primary.svg"
        alt="BriefReady - Async Await"
        className="h-10 w-auto object-contain"
      />

      {/* Optional Subtitle */}
      {showSubtitle && (
        <span className="ml-1 mt-1 text-[11px] font-medium text-slate-500">
          Requirement Clarity AI
        </span>
      )}
    </Link>
  )
}
