import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { MobileMenuItem } from './mobile-menu-config'
import { useIsActiveAnyPath, useIsActivePath } from '@/hooks/use-is-active-path'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { cn } from '@/lib/utils'
import { LiveBadge } from '@/app/components/live-badge'

function variantClassName(item: MobileMenuItem, isActive: boolean): string {
  if (item.variant === 'danger') {
    return 'bg-emergency font-bold text-emergency-foreground shadow-sm hover:bg-emergency-hover'
  }

  if (item.variant === 'primary') {
    return 'bg-primary font-medium text-primary-foreground shadow-sm hover:bg-primary-hover'
  }

  if (item.variant === 'warning') {
    return 'border border-warning/40 bg-warning-soft font-medium text-warning hover:bg-warning-soft/70'
  }

  if (isActive) {
    return 'bg-primary-soft font-semibold text-primary'
  }

  return 'text-foreground hover:bg-muted'
}

type MobileMenuNavLinkProps = {
  item: MobileMenuItem
  onNavigate?: () => void
}

export function MobileMenuNavLink({
  item,
  onNavigate,
}: MobileMenuNavLinkProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const Icon = item.icon
  const isActive = useIsActivePath(item.to)
  const isHidden = useIsActiveAnyPath(item.hideOnPaths ?? [])
  const isPlaceholder = item.to === '#'

  if (isHidden) {
    return null
  }

  const className = cn(
    'flex min-h-11 items-center gap-2.5 rounded-lg px-2.5 text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
    variantClassName(item, isActive),
  )

  const content = (
    <>
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{t(item.labelKey)}</span>
      {item.badge === 'live' ? <LiveBadge /> : null}
    </>
  )

  if (isPlaceholder) {
    return (
      <a
        href="#"
        aria-current={isActive ? 'page' : undefined}
        className={className}
      >
        {content}
      </a>
    )
  }

  return (
    <Link
      to={buildLocalizedPath(language, item.to)}
      aria-current={isActive ? 'page' : undefined}
      className={className}
      onClick={onNavigate}
    >
      {content}
    </Link>
  )
}
