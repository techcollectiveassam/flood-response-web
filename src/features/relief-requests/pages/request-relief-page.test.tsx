import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders, screen, within } from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { RequestReliefPage } from './request-relief-page'

function renderPage() {
  return renderWithProviders(
    <MemoryRouter initialEntries={['/en/relief-requests/new']}>
      <RequestReliefPage />
    </MemoryRouter>,
  )
}

describe('RequestReliefPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  it('shows the relief request heading and description', () => {
    renderPage()

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Request Relief Resources',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText('Community aid · Disaster relief'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'Submit essential supplies needed for your area. Requests are shared with verified relief NGOs, SDRF, and district administration.',
      ),
    ).toBeInTheDocument()
  })

  it('links back to the citizen home', () => {
    renderPage()

    expect(
      screen.getByRole('link', { name: 'Back to citizen home' }),
    ).toHaveAttribute('href', '/en')
  })

  it('renders all need categories with none selected initially', () => {
    renderPage()

    const categoryGroup = screen.getByRole('group', {
      name: '1. Need category',
    })
    const categories = within(categoryGroup).getAllByRole('radio')

    expect(categories).toHaveLength(6)
    expect(screen.getByText('Select primary need')).toBeVisible()

    for (const category of categories) {
      expect(category).not.toBeChecked()
    }
  })

  it('selects one need category at a time', async () => {
    renderPage()

    const food = screen.getByRole('radio', { name: /^Food/ })
    const water = screen.getByRole('radio', { name: /^Water/ })

    expect(food).not.toBeChecked()
    expect(water).not.toBeChecked()

    await userEvent.click(water)

    expect(water).toBeChecked()
    expect(food).not.toBeChecked()

    await userEvent.click(food)

    expect(food).toBeChecked()
    expect(water).not.toBeChecked()
  })
})
