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
})
