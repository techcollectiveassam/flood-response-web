import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { LANGUAGE_STORAGE_KEY } from '@/lib/i18n/config'
import { i18n } from '@/lib/i18n/i18n'
import { renderWithProviders, screen, waitFor, within } from '@/testing/test-utils'
import { MobileFooter } from './mobile-footer'

function renderFooter(initialEntry = '/en/sos/new') {
  const router = createMemoryRouter(
    [{ path: '/:lang/*', element: <MobileFooter /> }],
    { initialEntries: [initialEntry] },
  )

  renderWithProviders(<RouterProvider router={router} />)

  return router
}

describe('MobileFooter', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders the legal links, language options, and copyright', () => {
    renderFooter()

    const footer = screen.getByRole('contentinfo')

    expect(
      within(footer).getByRole('link', { name: 'Privacy Policy' }),
    ).toHaveAttribute('href', '#')
    expect(
      within(footer).getByRole('link', { name: 'Crisis Data Terms' }),
    ).toHaveAttribute('href', '#')
    expect(
      within(footer).getByRole('group', { name: 'Language' }),
    ).toBeInTheDocument()
    expect(
      within(footer).getByText(
        '© 2026 FloodResponse · Coordinated under ASDMA',
      ),
    ).toBeInTheDocument()
  })

  it('switches language and keeps the current path', async () => {
    const user = userEvent.setup()
    const router = renderFooter('/en/sos/new')

    await user.click(screen.getByRole('button', { name: 'हिन्दी' }))

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/hi/sos/new')
    })
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('hi')
  })
})
