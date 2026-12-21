import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { i18n } from '@/lib/i18n/i18n'
import { renderWithProviders, screen, waitFor } from '@/testing/test-utils'
import { DesktopHeader } from './desktop-header'

function renderHeader(initialEntry = '/en/sos/new') {
  const router = createMemoryRouter(
    [{ path: '/:lang/*', element: <DesktopHeader /> }],
    { initialEntries: [initialEntry] },
  )

  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('DesktopHeader', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('links the Flood Watch brand to the localized home page', async () => {
    const user = userEvent.setup()
    const router = renderHeader('/en/sos/new')

    const brandLink = screen.getByRole('link', { name: 'Flood Watch' })
    expect(brandLink).toHaveAttribute('href', '/en')

    await user.click(brandLink)

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/en')
    })
  })

  it('opens the language popover and switches locale on selection', async () => {
    const user = userEvent.setup()
    const router = renderHeader('/en/sos/new')

    const trigger = screen.getByRole('button', { name: /English/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    // Segmented switcher is hidden: language names are not rendered until opened.
    expect(screen.queryByRole('button', { name: 'অসমীয়া' })).not.toBeInTheDocument()

    await user.click(trigger)
    await user.click(screen.getByRole('button', { name: 'অসমীয়া' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/as/sos/new')
    })
  })

  it('shows Live Map, Volunteer, Report Flood and SOS actions in order', () => {
    renderHeader('/en/faq')

    const links = screen.getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual([
      'Flood Watch',
      'Live MapLive',
      'Volunteer',
      'Report Flood',
      'SOS',
    ])
    expect(links[1]).toHaveAttribute('href', '/en/situation')
    expect(links[2]).toHaveAttribute('href', '#')
    expect(links[2]).not.toHaveAttribute('aria-current')
    expect(links[3]).toHaveAttribute('href', '/en/report-flood')
    expect(links[4]).toHaveAttribute('href', '/en/sos/new')
  })

  it('links the brand to home in the current language', async () => {
    await i18n.changeLanguage('hi')
    renderHeader('/hi/sos/new')

    expect(screen.getByRole('link', { name: 'फ्लड वॉच' })).toHaveAttribute(
      'href',
      '/hi',
    )
  })
})
