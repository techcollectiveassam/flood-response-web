import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { i18n } from '@/lib/i18n/i18n'
import { renderWithProviders, screen, within } from '@/testing/test-utils'
import { Breadcrumb } from './breadcrumb'

describe('Breadcrumb', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('renders linked ancestors, a plain middle item, and the current page', () => {
    renderWithProviders(
      <MemoryRouter initialEntries={['/en/sos']}>
        <Breadcrumb
          items={[
            { labelKey: 'affectedArea.breadcrumb.home', to: '/en' },
            { labelKey: 'affectedArea.breadcrumb.citizenServices' },
            { labelKey: 'sos.list.title', to: '/en/sos' },
          ]}
        />
      </MemoryRouter>,
    )

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })

    expect(
      within(breadcrumb).getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/en')

    const middleItem = within(breadcrumb).getByText('Citizen Services')
    expect(middleItem.getAttribute('aria-current')).toBeNull()
    expect(
      within(breadcrumb).queryByRole('link', { name: 'Citizen Services' }),
    ).not.toBeInTheDocument()

    const currentItem = within(breadcrumb).getByText('SOS Requests')
    expect(currentItem).toHaveAttribute('aria-current', 'page')
    expect(
      within(breadcrumb).queryByRole('link', { name: 'SOS Requests' }),
    ).not.toBeInTheDocument()

    for (const separator of within(breadcrumb).getAllByText('/')) {
      expect(separator).toHaveAttribute('aria-hidden', 'true')
    }
  })

  it('renders nothing when there are no items', () => {
    renderWithProviders(
      <MemoryRouter>
        <Breadcrumb items={[]} />
      </MemoryRouter>,
    )

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
