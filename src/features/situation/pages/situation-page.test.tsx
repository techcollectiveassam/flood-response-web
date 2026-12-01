import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { SituationPage } from './situation-page'

vi.mock('../components/situation-map', () => ({
  SituationMap: () => <div data-testid="situation-map" />,
}))

describe('SituationPage', () => {
  it('labels the fixture map as demonstration data', () => {
    renderWithProviders(<SituationPage />)

    expect(screen.getByRole('note')).toHaveTextContent('Demonstration data')
    expect(screen.getByTestId('situation-map')).toBeInTheDocument()
  })
})
