import type { DesktopHeaderNavItem } from './desktop-header-nav-config'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useIsActivePath } from '@/hooks/use-is-active-path'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { cn } from '@/lib/utils'

type DesktopHeaderNavProps = {
  items: DesktopHeaderNavItem[]
  className?: string
}

function navLinkVariantClassName(
  item: DesktopHeaderNavItem,
  isActive: boolean,
): string {
  if (item.variant === 'emergency') {
    return 'bg-destructive-soft font-semibold text-destructive hover:bg-destructive/15'
  }

  if (item.variant === 'success') {
    return 'bg-success-soft font-medium text-success-text hover:bg-success/15'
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
  const Icon = item.icon
  const className = cn(
    'flex min-h-10 items-center gap-2 rounded-lg px-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
    navLinkVariantClassName(item, isActive),
  )
  const content = (
    <>
      {Icon ? <Icon className="size-4 shrink-0" aria-hidden="true" /> : null}
      <span>{t(item.labelKey)}</span>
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
