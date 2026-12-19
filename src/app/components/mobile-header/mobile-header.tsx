import { House, Menu, UserPlus } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'

type MobileHeaderProps = {
  onMenuClick: () => void
  isMenuOpen?: boolean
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

        {/* <LanguagePopover className="ml-2" /> */}

        <a
          href="#"
          className="ml-auto inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-success-soft px-2.5 text-xs font-medium text-success-text transition-colors hover:bg-success/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <UserPlus className="size-3.5 shrink-0" aria-hidden="true" />
          {t('desktopHeader.volunteer')}
        </a>
      </div>
    </header>
  )
}
