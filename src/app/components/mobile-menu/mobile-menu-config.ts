import {
  BriefcaseMedical,
  Building2,
  Map,
  MapPin,
  Monitor,
  Siren,
  UserRound,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { TranslationKey } from '@/lib/i18n/catalog'

export type MobileMenuItemVariant = 'primary' | 'warning' | 'danger'

export type MobileMenuItem = {
  labelKey: TranslationKey
  icon: LucideIcon
  to: string
  variant?: MobileMenuItemVariant
  badge?: 'live'
  hideOnPaths?: readonly string[]
}

export type MobileMenuGroup = {
  id: string
  titleKey: TranslationKey
  items: MobileMenuItem[]
}

export const mobileMenuGroups: MobileMenuGroup[] = [
  {
    id: 'citizen',
    titleKey: 'mobileMenu.group.citizen',
    items: [
      {
        labelKey: 'header.liveMap',
        icon: Map,
        to: '/situation',
        variant: 'primary',
        badge: 'live',
      },
      {
        labelKey: 'mobileMenu.item.reportFloodedArea',
        icon: MapPin,
        to: '/report-flood',
        variant: 'warning',
        hideOnPaths: ['/report-flood'],
      },
      {
        labelKey: 'mobileMenu.item.requestRelief',
        icon: BriefcaseMedical,
        to: '/relief-requests/new',
      },
      {
        labelKey: 'mobileMenu.item.emergencySos',
        icon: Siren,
        to: '/sos/new',
        variant: 'danger',
        hideOnPaths: ['/', '/sos'],
      },
    ],
  },
  {
    id: 'coordination',
    titleKey: 'mobileMenu.group.coordination',
    items: [
      {
        labelKey: 'mobileMenu.item.volunteerRegistration',
        icon: UserRound,
        to: '#',
      },
      {
        labelKey: 'mobileMenu.item.ngoOnboarding',
        icon: Building2,
        to: '#',
      },
      {
        labelKey: 'mobileMenu.item.commandCenter',
        icon: Monitor,
        to: '#',
      },
    ],
  },
]
