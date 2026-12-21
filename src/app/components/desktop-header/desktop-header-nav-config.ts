import { Droplets, Map, Siren, UserPlus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n/catalog'

export type DesktopHeaderNavItemVariant =
  | 'primary'
  | 'neutral'
  | 'warning'
  | 'danger'

export type DesktopHeaderNavItem = {
  labelKey: TranslationKey
  to: string
  icon?: LucideIcon
  variant?: DesktopHeaderNavItemVariant
  badge?: 'live'
  hideOnPaths?: readonly string[]
}

export const desktopHeaderNavItems: DesktopHeaderNavItem[] = [
  {
    labelKey: 'header.liveMap',
    to: '/situation',
    icon: Map,
    variant: 'primary',
    badge: 'live',
  },
  {
    labelKey: 'desktopHeader.volunteer',
    to: '#',
    icon: UserPlus,
    variant: 'neutral',
  },
  {
    labelKey: 'header.report',
    to: '/report-flood',
    icon: Droplets,
    variant: 'warning',
    hideOnPaths: ['/report-flood'],
  },
  {
    labelKey: 'header.sos',
    to: '/sos/new',
    icon: Siren,
    variant: 'danger',
    hideOnPaths: ['/', '/sos'],
  },
]
