import { UserPlus } from 'lucide-react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { LANGUAGE_STORAGE_KEY } from '@/lib/i18n/config'
import { i18n } from '@/lib/i18n/i18n'
import type { DesktopHeaderNavItem } from './desktop-header-nav-config'
import { DesktopHeaderNav } from './desktop-header-nav'

const sosItem: DesktopHeaderNavItem = {
  labelKey: 'desktopHeader.volunteer',
  to: '/sos',
  icon: UserPlus,
}

function renderNav(items: DesktopHeaderNavItem[], initialEntry: string) {
  const router = createMemoryRouter(
    [
      {
        path: '/:lang/*',
        element: <DesktopHeaderNav items={items} />,
      },
    ],
    { initialEntries: [initialEntry] },
  )

  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('DesktopHeaderNav', () => {
  it('marks the link for the current page', () => {
    renderNav([sosItem], '/en/sos')

    expect(screen.getByRole('link', { name: 'Volunteer' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('does not mark the link for a different page', () => {
    renderNav([sosItem], '/en/faq')

    expect(screen.getByRole('link', { name: 'Volunteer' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('matches a root destination only on the locale index', () => {
    renderNav([{ ...sosItem, to: '/' }], '/en')

    expect(screen.getByRole('link', { name: 'Volunteer' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('does not match a root destination on nested pages', () => {
    renderNav([{ ...sosItem, to: '/' }], '/en/sos')

    expect(screen.getByRole('link', { name: 'Volunteer' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('hides items on their hideOnPaths', () => {
    renderNav(
      [{ ...sosItem, hideOnPaths: ['/', '/sos'] }],
      '/en/sos/new',
    )

    expect(
      screen.queryByRole('link', { name: 'Volunteer' }),
    ).not.toBeInTheDocument()
  })

  it('shows items outside their hideOnPaths', () => {
    renderNav(
      [{ ...sosItem, hideOnPaths: ['/', '/sos'] }],
      '/en/faq',
    )

    expect(screen.getByRole('link', { name: 'Volunteer' })).toBeInTheDocument()
  })

  it('never marks placeholder destinations', () => {
    renderNav([{ ...sosItem, to: '#' }], '/en/sos')

    expect(screen.getByRole('link', { name: 'Volunteer' })).not.toHaveAttribute(
      'aria-current',
    )
  })

  it('localizes in-app destinations from the URL locale when another preference is stored', async () => {
    const reportItem: DesktopHeaderNavItem = {
      labelKey: 'header.report',
      to: '/report-flood',
    }

    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'hi')
    await i18n.changeLanguage('as')

    const router = renderNav([reportItem], '/as/sos/new')
    const reportLink = screen.getByRole('link')

    expect(reportLink).toHaveAttribute('href', '/as/report-flood')

    await userEvent.click(reportLink)

    expect(router.state.location.pathname).toBe('/as/report-flood')
  })
})
