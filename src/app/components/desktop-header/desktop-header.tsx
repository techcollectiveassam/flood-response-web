import { House } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { LanguageSwitcher } from '@/components/language-switcher'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { DesktopHeaderNav } from './desktop-header-nav'
import { desktopHeaderNavItems } from './desktop-header-nav-config'

export function DesktopHeader() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-3 px-6">
        <Link
          to={buildLocalizedPath(language, '/')}
          className="flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <span className="flex size-9 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <House className="size-4" aria-hidden="true" />
          </span>
          <span className="text-base font-semibold leading-none text-foreground">
            {t('header.brand')}
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <LanguageSwitcher variant="segmented" />
          {/* <LanguagePopover className="ml-2" /> */}
          <DesktopHeaderNav items={desktopHeaderNavItems} />
        </div>
      </div>
    </header>
  )
}
