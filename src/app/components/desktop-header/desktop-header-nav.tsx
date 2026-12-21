import type { DesktopHeaderNavItem } from './desktop-header-nav-config'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useIsActiveAnyPath, useIsActivePath } from '@/hooks/use-is-active-path'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { cn } from '@/lib/utils'
import { LiveBadge } from '@/app/components/live-badge'

type DesktopHeaderNavProps = {
  items: DesktopHeaderNavItem[]
  className?: string
}

function navLinkVariantClassName(
  item: DesktopHeaderNavItem,
  isActive: boolean,
): string {
  if (item.variant === 'danger') {
    return 'bg-emergency font-bold text-emergency-foreground shadow-sm hover:bg-emergency-hover'
  }

  if (item.variant === 'primary') {
    return 'bg-primary font-medium text-primary-foreground shadow-sm hover:bg-primary-hover'
  }

  if (item.variant === 'warning') {
    return 'border border-warning/40 bg-warning-soft font-medium text-warning hover:bg-warning-soft/70'
  }

  if (item.variant === 'neutral') {
    return 'border border-border bg-card font-medium text-foreground hover:bg-muted'
  }

  if (isActive) {
    return 'bg-primary-soft font-semibold text-primary'
  }

  return 'text-foreground hover:bg-muted'
}



function DesktopHeaderNavLink({ item }: { item: DesktopHeaderNavItem }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const isActive = useIsActivePath(item.to)
  const isHidden = useIsActiveAnyPath(item.hideOnPaths ?? [])
  const Icon = item.icon

  if (isHidden) {
    return null
  }
  const className = cn(
    'flex min-h-10 items-center gap-2 rounded-xl px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
    navLinkVariantClassName(item, isActive),
  )
  const content = (
    <>
      {Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
      <span>{t(item.labelKey)}</span>
      {item.badge === 'live' ? <LiveBadge /> : null}
    </>
  )

  if (item.to === '#') {
    return (
      <a href="#" className={className}>
        {content}
      </a>
    )
  }

  return (
    <Link
      to={buildLocalizedPath(language, item.to)}
      aria-current={isActive ? 'page' : undefined}
      className={className}
    >
      {content}
    </Link>
  )
}

export function DesktopHeaderNav({ items, className }: DesktopHeaderNavProps) {
  const { t } = useTranslation()

  return (
    <nav
      aria-label={t('desktopHeader.navigationLabel')}
      className={cn('flex items-center gap-1', className)}
    >
      {items.map((item) => (
        <DesktopHeaderNavLink key={item.labelKey} item={item} />
      ))}
    </nav>
  )
}
