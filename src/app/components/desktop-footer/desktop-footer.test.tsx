import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { DesktopFooter } from './desktop-footer'

function renderFooter(initialEntry = '/en') {
  return renderWithProviders(
    <MemoryRouter initialEntries={[initialEntry]}>
      <DesktopFooter />
    </MemoryRouter>,
  )
}

describe('DesktopFooter', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('links request relief to the creation page', () => {
    renderFooter()

    expect(
      screen.getByRole('link', { name: 'Request Food & Medical Relief' }),
    ).toHaveAttribute('href', '/en/relief-requests/new')
  })

  it('presents the privacy and data policy column', () => {
    renderFooter()

    expect(
      screen.getByRole('heading', { name: 'Privacy & data policy' }),
    ).toBeInTheDocument()
    expect(screen.queryByText(/Coordinated in partnership/)).not.toBeInTheDocument()
  })

  it('marks the link for the current page', () => {
    renderFooter('/en/report-flood')

    expect(
      screen.getByRole('link', { name: 'Report Flooded Area' }),
    ).toHaveAttribute('aria-current', 'page')
  })

  it('does not mark links for other pages', () => {
    renderFooter('/en/relief-requests/new')

    expect(
      screen.getByRole('link', { name: 'Report Flooded Area' }),
    ).not.toHaveAttribute('aria-current')
    expect(
      screen.getByRole('link', { name: 'Request Food & Medical Relief' }),
    ).toHaveAttribute('aria-current', 'page')
  })
})
