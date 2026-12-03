import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { DesktopFooter } from './desktop-footer'

function renderFooter() {
  return renderWithProviders(
    <MemoryRouter initialEntries={['/en']}>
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
})
