import { House, Map, Menu, Siren } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LanguagePopover } from '@/components/language-popover'
import { Button } from '@/components/ui/button'
import { LiveBadge } from '@/app/components/live-badge'
import { useIsActiveAnyPath, useIsActivePath } from '@/hooks/use-is-active-path'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { cn } from '@/lib/utils'

type MobileHeaderProps = {
  onMenuClick: () => void
  isMenuOpen?: boolean
}

type MobileHeaderQuickLinkProps = {
  to: string
  labelKey: 'header.liveMap' | 'header.sos'
  icon: LucideIcon
  className: string
  badge?: 'live'
  hideOnPaths?: readonly string[]
}

function MobileHeaderQuickLink({
  to,
  labelKey,
  icon: Icon,
  className,
  badge,
  hideOnPaths,
}: MobileHeaderQuickLinkProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const isActive = useIsActivePath(to)
  const isHidden = useIsActiveAnyPath(hideOnPaths ?? [])

  if (isHidden) {
    return null
  }

  return (
    <Link
      to={buildLocalizedPath(language, to)}
      aria-current={isActive ? 'page' : undefined}
      className={cn(
        'flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
        className,
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{t(labelKey)}</span>
      {badge === 'live' ? <LiveBadge /> : null}
    </Link>
  )
}

export function MobileHeader({ onMenuClick, isMenuOpen = false }: MobileHeaderProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 pt-[env(safe-area-inset-top)] backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center gap-1.5 px-2 sm:px-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-11 shrink-0"
          aria-label={t('mobileHeader.openMenu')}
          aria-haspopup="dialog"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-menu-drawer"
          onClick={onMenuClick}
        >
          <Menu aria-hidden="true" />
        </Button>

        <Link
          to={buildLocalizedPath(language, '/')}
          className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <House className="size-4" aria-hidden="true" />
          </span>
          <p className="min-w-0 truncate text-sm font-semibold leading-tight">
            {t('header.brand')}
          </p>
        </Link>

        <LanguagePopover className="ml-auto" />
      </div>

      <div className="mx-auto flex w-full max-w-5xl items-center gap-2 px-2 pb-2 sm:px-3">
        <MobileHeaderQuickLink
          to="/situation"
          labelKey="header.liveMap"
          icon={Map}
          badge="live"
          className="bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover"
        />
        <MobileHeaderQuickLink
          to="/sos/new"
          labelKey="header.sos"
          icon={Siren}
          hideOnPaths={['/', '/sos']}
          className="bg-emergency font-bold text-emergency-foreground shadow-sm hover:bg-emergency-hover"
        />
      </div>
    </header>
  )
}
