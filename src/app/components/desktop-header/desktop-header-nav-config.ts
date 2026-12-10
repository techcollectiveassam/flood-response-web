import { Droplets, UserPlus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n/catalog'

export type DesktopHeaderNavItemVariant = 'default' | 'success' | 'emergency'

export type DesktopHeaderNavItem = {
  labelKey: TranslationKey
  to: string
  icon?: LucideIcon
  variant?: DesktopHeaderNavItemVariant
}

export const desktopHeaderNavItems: DesktopHeaderNavItem[] = [
  {
    labelKey: 'desktopHeader.volunteer',
    to: '#',
    icon: UserPlus,
    variant: 'success',
  },
  {
    labelKey: 'header.report',
    to: '/report-flood',
    icon: Droplets,
    variant: 'emergency',
  },
]
