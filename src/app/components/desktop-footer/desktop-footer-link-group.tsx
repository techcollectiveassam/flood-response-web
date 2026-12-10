import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useIsActivePath } from '@/hooks/use-is-active-path'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { cn } from '@/lib/utils'
import type {
  DesktopFooterLink,
  DesktopFooterLinkGroup,
} from './desktop-footer-config'

type DesktopFooterLinkGroupProps = {
  group: DesktopFooterLinkGroup
}

function DesktopFooterNavLink({ link }: { link: DesktopFooterLink }) {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const isActive = useIsActivePath(link.to)
  const className = cn(
    'inline-flex min-h-8 items-center text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50',
    isActive
      ? 'font-semibold text-primary'
      : 'text-muted-foreground hover:text-foreground',
  )

  if (link.to === '#') {
    return (
      <a href="#" className={className}>
        {t(link.labelKey)}
      </a>
    )
  }

  return (
    <Link
      to={buildLocalizedPath(language, link.to)}
      aria-current={isActive ? 'page' : undefined}
      className={className}
    >
      {t(link.labelKey)}
    </Link>
  )
}

export function DesktopFooterLinkGroup({ group }: DesktopFooterLinkGroupProps) {
  const { t } = useTranslation()

  return (
    <div>
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-foreground">
        {t(group.titleKey)}
      </h3>
      <ul className="mt-4 space-y-2.5">
        {group.links.map((link) => (
          <li key={link.labelKey}>
            <DesktopFooterNavLink link={link} />
          </li>
        ))}
      </ul>
    </div>
  )
}
