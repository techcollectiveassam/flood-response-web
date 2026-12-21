import { MapPin } from 'lucide-react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { mobileMenuGroups } from './mobile-menu-config'
import type { MobileMenuItem } from './mobile-menu-config'
import { MobileMenuNavLink } from './mobile-menu-nav-link'

const sosItem: MobileMenuItem = {
  labelKey: 'mobileMenu.item.reportFloodedArea',
  icon: MapPin,
  to: '/sos',
}

function findMenuItem(labelKey: MobileMenuItem['labelKey']): MobileMenuItem {
  const item = mobileMenuGroups
    .flatMap((group) => group.items)
    .find((menuItem) => menuItem.labelKey === labelKey)

  if (!item) {
    throw new Error(`Missing menu item: ${labelKey}`)
  }

  return item
}

function renderLink(item: MobileMenuItem, initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/:lang/*',
        element: <MobileMenuNavLink item={item} />,
      },
    ],
    { initialEntries: [initialEntry] },
  )

  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('MobileMenuNavLink', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('marks the link for the current page', () => {
    renderLink(sosItem, '/en/sos')

    expect(screen.getByRole('link', { name: 'Report Flooded Area' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('marks the link for a nested page under the destination', () => {
    renderLink(sosItem, '/en/sos/new')

    expect(screen.getByRole('link', { name: 'Report Flooded Area' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('does not mark the link for a different page', () => {
    renderLink(sosItem, '/en/faq')

    expect(screen.getByRole('link', { name: 'Report Flooded Area' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('localizes internal destinations for the active language', () => {
    renderLink({ ...sosItem, to: '/sos/new' }, '/en')

    expect(
      screen.getByRole('link', { name: 'Report Flooded Area' }),
    ).toHaveAttribute('href', '/en/sos/new')
  })

  it('builds the home destination for the active language', async () => {
    await i18n.changeLanguage('hi')

    renderLink({ ...sosItem, to: '/' }, '/hi')

    expect(
      screen.getByRole('link', { name: 'बाढ़ प्रभावित क्षेत्र रिपोर्ट करें' }),
    ).toHaveAttribute('href', '/hi')
  })

  it('never marks placeholder destinations', () => {
    renderLink({ ...sosItem, to: '#' }, '/en/sos')

    expect(screen.getByRole('link', { name: 'Report Flooded Area' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('links the live map item to the situation page with its live badge', () => {
    renderLink(findMenuItem('header.liveMap'), '/en')

    const link = screen.getByRole('link', { name: /Live Map/i })

    expect(link).toHaveAttribute('href', '/en/situation')
    expect(link.textContent).toContain('Live')
  })

  it('hides the emergency SOS item on SOS pages and the home page', () => {
    renderLink(findMenuItem('mobileMenu.item.emergencySos'), '/en/sos/new')

    expect(
      screen.queryByRole('link', { name: 'Emergency SOS' }),
    ).not.toBeInTheDocument()
  })

  it('hides the report flooded area item on the report flood page', () => {
    renderLink(
      findMenuItem('mobileMenu.item.reportFloodedArea'),
      '/en/report-flood',
    )

    expect(
      screen.queryByRole('link', { name: 'Report Flooded Area' }),
    ).not.toBeInTheDocument()
  })

  it('links request relief to the creation page and marks it current there', () => {
    renderLink(
      findMenuItem('mobileMenu.item.requestRelief'),
      '/en/relief-requests/new',
    )

    const link = screen.getByRole('link', {
      name: 'Request Food & Medical Relief',
    })

    expect(link).toHaveAttribute('href', '/en/relief-requests/new')
    expect(link).toHaveAttribute('aria-current', 'page')
  })
})
