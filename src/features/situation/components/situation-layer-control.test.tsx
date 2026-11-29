import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { SituationLayerControl } from './situation-layer-control'

function renderControl(overrides = {}) {
  const props = {
    showAreas: true,
    showSosRequests: true,
    onAreasChange: vi.fn(),
    onSosRequestsChange: vi.fn(),
    ...overrides,
  }

  renderWithProviders(<SituationLayerControl {...props} />)

  return props
}

describe('SituationLayerControl', () => {
  it('reflects the current layer visibility', () => {
    renderControl({ showSosRequests: false })

    expect(
      screen.getByRole('checkbox', { name: 'Affected area' }),
    ).toBeChecked()
    expect(
      screen.getByRole('checkbox', { name: 'SOS request' }),
    ).not.toBeChecked()
  })

  it('reports every toggle to the map', async () => {
    const user = userEvent.setup()
    const props = renderControl()

    await user.click(screen.getByRole('checkbox', { name: 'Affected area' }))
    expect(props.onAreasChange).toHaveBeenCalledWith(false)

    await user.click(screen.getByRole('checkbox', { name: 'SOS request' }))
    expect(props.onSosRequestsChange).toHaveBeenCalledWith(false)
  })
})
