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

// This @testing-library/dom version does not expose <summary> with a button
// role, so locate the native disclosure by its visible label instead.
function getPrivacyPolicyDisclosure() {
  const summary = screen.getByText('Privacy & data policy').closest('summary')

  if (!summary) {
    throw new Error('Expected the privacy & data policy summary to be rendered')
  }

  return { summary, disclosure: summary.closest('details') }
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

  it('keeps the privacy & data policy collapsed by default', () => {
    renderFooter()

    const { summary, disclosure } = getPrivacyPolicyDisclosure()

    expect(disclosure).not.toHaveAttribute('open')
    // Native <summary> is focusable and Enter/Space-operable in browsers;
    // jsdom does not synthesize that keyboard activation, so assert focus here
    // and toggle via pointer in the tests below.
    summary.focus()
    expect(summary).toHaveFocus()
  })

  it('expands and shows the three policy paragraphs in order', async () => {
    const user = userEvent.setup()
    renderFooter()

    const { summary, disclosure } = getPrivacyPolicyDisclosure()
    await user.click(summary)

    expect(disclosure).toHaveAttribute('open')

    const paragraphs = [
      'An open humanitarian coordination platform connecting affected citizens, district administrations, NDRF rescue teams, and verified relief organizations in real-time.',
      'Coordinated in partnership with ASDMA (Assam State Disaster Management Authority), Revenue Circle Desks, and SDRF field officers.',
      'Phone numbers (98******12) and precise household coordinates are strictly masked per crisis data privacy protocols.',
    ]

    for (const text of paragraphs) {
      expect(screen.getByText(text)).toBeVisible()
    }

    const footerText = screen.getByRole('contentinfo').textContent ?? ''
    const positions = paragraphs.map((text) => footerText.indexOf(text))
    expect(positions[0]).toBeLessThan(positions[1]!)
    expect(positions[1]).toBeLessThan(positions[2]!)
  })

  it('expands via pointer without hiding the switcher, legal links, or copyright', async () => {
    const user = userEvent.setup()
    renderFooter()

    const { summary, disclosure } = getPrivacyPolicyDisclosure()
    await user.click(summary)

    expect(disclosure).toHaveAttribute('open')
    expect(screen.getByRole('group', { name: 'Language' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Crisis Data Terms' })).toBeInTheDocument()
    expect(
      screen.getByText('© 2026 FloodResponse · Coordinated under ASDMA'),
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
