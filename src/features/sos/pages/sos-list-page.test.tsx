import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen, within } from '@/testing/test-utils'
import { SosListPage } from './sos-list-page'

describe('SosListPage', () => {
  it('shows breadcrumbs above the SOS requests heading', () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/sos']}>
        <SosListPage />
      </MemoryRouter>,
    )

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })

    expect(
      within(breadcrumb).getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/en')
    expect(within(breadcrumb).getByText('SOS Requests')).toHaveAttribute(
      'aria-current',
      'page',
    )

    expect(
      screen.getByRole('heading', { level: 1, name: 'SOS Requests' }),
    ).toBeInTheDocument()
  })
})
