import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { i18n } from '@/lib/i18n/i18n'
import { renderWithProviders, screen, waitFor } from '@/testing/test-utils'
import { MobileHeader } from './mobile-header'

function renderHeader(initialEntry = '/en/sos/new') {
  const router = createMemoryRouter(
    [
      {
        path: '/:lang/*',
        element: <MobileHeader onMenuClick={vi.fn()} />,
      },
    ],
    { initialEntries: [initialEntry] },
  )

  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('MobileHeader', () => {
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

  it('shows Live Map and SOS quick links in the second row', () => {
    renderHeader('/en/faq')

    const liveMapLink = screen.getByRole('link', { name: /Live Map/i })
    expect(liveMapLink).toHaveAttribute('href', '/en/situation')
    expect(liveMapLink.textContent).toContain('Live')

    const sosLink = screen.getByRole('link', { name: 'SOS' })
    expect(sosLink).toHaveAttribute('href', '/en/sos/new')

    expect(screen.queryByRole('link', { name: 'Volunteer' })).not.toBeInTheDocument()
  })

  it('hides the SOS quick link on SOS pages', () => {
    renderHeader('/en/sos/new')

    expect(screen.queryByRole('link', { name: 'SOS' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Live Map/i })).toBeInTheDocument()
  })

  it('hides the SOS quick link on the home page', () => {
    renderHeader('/en')

    expect(screen.queryByRole('link', { name: 'SOS' })).not.toBeInTheDocument()
  })

  it('shows the language popover trigger', () => {
    renderHeader()

    expect(screen.getByRole('button', { name: /English/i })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })
})
