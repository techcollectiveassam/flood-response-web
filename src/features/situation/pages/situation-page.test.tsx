import { MemoryRouter } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen, within } from '@/testing/test-utils'
import { SituationPage } from './situation-page'

vi.mock('../components/situation-map', () => ({
  SituationMap: () => <div data-testid="situation-map" />,
}))

describe('SituationPage', () => {
  it('labels the fixture map as demonstration data', () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('note')).toHaveTextContent('Demonstration data')
    expect(screen.getByTestId('situation-map')).toBeInTheDocument()
  })

  it('shows breadcrumbs above the demo notice', () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/situation']}>
        <SituationPage />
      </MemoryRouter>,
    )

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })

    expect(
      within(breadcrumb).getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/en')
    expect(
      within(breadcrumb).getByText('Regional Flood Situation'),
    ).toHaveAttribute('aria-current', 'page')
    expect(
      within(breadcrumb).queryByText('Citizen Services'),
    ).not.toBeInTheDocument()
  })
})
