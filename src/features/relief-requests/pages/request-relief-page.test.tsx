import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithProviders, screen, within } from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { RequestReliefPage } from './request-relief-page'

const originalGeolocation = Object.getOwnPropertyDescriptor(
  navigator,
  'geolocation',
)

function stubGeolocation(
  implementation: (
    success: PositionCallback,
    error: PositionErrorCallback,
  ) => void,
) {
  Object.defineProperty(navigator, 'geolocation', {
    configurable: true,
    value: {
      getCurrentPosition: vi.fn(implementation),
    },
  })
}

function stubSuccessfulGeolocation() {
  stubGeolocation((success) => {
    success({
      coords: {
        latitude: 26.7509,
        longitude: 94.2037,
        accuracy: 8,
      },
    } as GeolocationPosition)
  })
}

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

  afterEach(() => {
    if (originalGeolocation) {
      Object.defineProperty(navigator, 'geolocation', originalGeolocation)
    } else {
      Reflect.deleteProperty(navigator, 'geolocation')
    }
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

    const categoryGroup = screen.getByRole('radiogroup', {
      name: '1. Need category',
    })
    const categories = within(categoryGroup).getAllByRole('radio')

    expect(categoryGroup).toHaveAttribute('aria-required', 'true')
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

  it('renders the required need details without quantity inputs', () => {
    renderPage()

    expect(
      screen.getByRole('heading', { level: 2, name: '2. Need details' }),
    ).toBeInTheDocument()
    expect(screen.getByText('Required details')).toBeInTheDocument()

    const item = screen.getByRole('textbox', {
      name: 'Specific item / description',
    })
    const beneficiaries = screen.getByRole('textbox', {
      name: 'Estimated beneficiaries (people)',
    })
    const urgency = screen.getByRole('combobox', { name: 'Urgency level' })

    expect(item).toHaveAttribute('aria-required', 'true')
    expect(beneficiaries).toHaveAttribute('aria-required', 'true')
    expect(urgency).toHaveAttribute('aria-required', 'true')

    expect(screen.queryByText(/total quantity/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/^unit$/i)).not.toBeInTheDocument()
  })

  it('normalizes digits in the item description', async () => {
    renderPage()

    const item = screen.getByRole('textbox', {
      name: 'Specific item / description',
    })

    await userEvent.type(item, 'Rice ৫০ kg')

    expect(item).toHaveValue('Rice 50 kg')
  })

  it('normalizes Bengali digits in beneficiaries', async () => {
    renderPage()

    const beneficiaries = screen.getByRole('textbox', {
      name: 'Estimated beneficiaries (people)',
    })

    await userEvent.type(beneficiaries, '১২০')

    expect(beneficiaries).toHaveValue('120')
  })

  it('selects an urgency level', async () => {
    renderPage()

    const urgency = screen.getByRole('combobox', { name: 'Urgency level' })

    expect(urgency).toHaveValue('')

    await userEvent.selectOptions(urgency, 'critical')

    expect(urgency).toHaveValue('critical')
    expect(
      screen.getByRole('option', {
        name: 'Critical — life at risk (within 12h)',
      }),
    ).toBeInTheDocument()
  })

  it('shows an honest delivery point empty state with no location details', () => {
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })

    expect(
      within(deliveryPoint).getByText('Delivery point not captured yet'),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText(
        'Share your current location or add a mobile number so responders can coordinate delivery.',
      ),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText(
        'Exact location details will be shared only with verified delivery teams as per crisis privacy protocol.',
      ),
    ).toBeVisible()

    expect(screen.queryByText(/GPS locked/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/26\.7509/)).not.toBeInTheDocument()
    expect(screen.queryByText(/94\.2037/)).not.toBeInTheDocument()
    expect(screen.queryByText(/Jorhat/i)).not.toBeInTheDocument()
  })

  it('accepts a mobile number as the delivery contact', async () => {
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })
    const mobile = within(deliveryPoint).getByRole('textbox', {
      name: 'Mobile number',
    })
    const hint = within(deliveryPoint).getByText(
      'Required if no delivery point is captured. Used only to coordinate delivery.',
    )

    expect(mobile).toHaveAttribute('type', 'tel')
    expect(mobile).toHaveAttribute('inputmode', 'tel')
    expect(mobile).toHaveAttribute('autocomplete', 'tel')
    expect(mobile).toHaveAttribute('aria-describedby', hint.id)

    await userEvent.type(mobile, '+৯১ ৯৮৭৬৫ ৪৩২১০')

    expect(mobile).toHaveValue('+919876543210')
  })

  it('retains a complete pasted mobile number with separators and +91', async () => {
    renderPage()

    const mobile = screen.getByRole('textbox', { name: 'Mobile number' })

    await userEvent.click(mobile)
    await userEvent.paste('+91 98765 43210')

    expect(mobile).toHaveValue('+919876543210')
  })

  it('captures a delivery point with device GPS', async () => {
    stubSuccessfulGeolocation()
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })

    await userEvent.click(
      within(deliveryPoint).getByRole('button', {
        name: 'Use my current location',
      }),
    )

    expect(
      within(deliveryPoint).getByText('Delivery point captured'),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText('26.7509° N, 94.2037° E'),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText('Accurate to about 8 m'),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByRole('button', { name: 'Update location' }),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByRole('button', { name: 'Remove' }),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText(
        'Optional when a delivery point is captured. Used only to coordinate delivery.',
      ),
    ).toBeVisible()
  })

  it('localizes captured coordinate numerals', async () => {
    await i18n.changeLanguage('bn')
    stubSuccessfulGeolocation()
    renderPage()

    await userEvent.click(
      screen.getByRole('button', {
        name: 'আমার বর্তমান অবস্থান ব্যবহার করুন',
      }),
    )

    expect(
      screen.getByText('২৬.৭৫০৯° N, ৯৪.২০৩৭° E'),
    ).toBeVisible()
  })

  it('removes a captured delivery point', async () => {
    stubSuccessfulGeolocation()
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })

    await userEvent.click(
      within(deliveryPoint).getByRole('button', {
        name: 'Use my current location',
      }),
    )
    await userEvent.click(
      within(deliveryPoint).getByRole('button', { name: 'Remove' }),
    )

    expect(
      within(deliveryPoint).getByText('Delivery point not captured yet'),
    ).toBeVisible()
    expect(
      within(deliveryPoint).getByText(
        'Required if no delivery point is captured. Used only to coordinate delivery.',
      ),
    ).toBeVisible()
  })

  it('shows a localized error when location permission is denied', async () => {
    stubGeolocation((_success, error) => {
      error({ code: 1 } as GeolocationPositionError)
    })
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })

    await userEvent.click(
      within(deliveryPoint).getByRole('button', {
        name: 'Use my current location',
      }),
    )

    expect(within(deliveryPoint).getByRole('alert')).toHaveTextContent(
      'Location permission was denied. Allow location access in your browser settings and try again.',
    )
  })

  it('shows a localized error when location is unsupported', async () => {
    Reflect.deleteProperty(navigator, 'geolocation')
    renderPage()

    const deliveryPoint = screen.getByRole('region', {
      name: '3. Drop-off / delivery point',
    })

    await userEvent.click(
      within(deliveryPoint).getByRole('button', {
        name: 'Use my current location',
      }),
    )

    expect(within(deliveryPoint).getByRole('alert')).toHaveTextContent(
      'Location is not supported on this device.',
    )
  })

  it('shows fulfillment steps and the verification tip', () => {
    renderPage()

    const fulfillment = screen.getByRole('region', {
      name: 'Fulfillment & verification',
    })
    const steps = within(fulfillment).getAllByRole('listitem')

    expect(steps).toHaveLength(3)
    expect(steps[0]).toHaveTextContent(
      'Request queued and verified by local coordinator',
    )
    expect(steps[1]).toHaveTextContent(
      'Matched with nearby NGO or district supply depot',
    )
    expect(steps[2]).toHaveTextContent('Track status via SMS / local broadcast')
    expect(
      within(fulfillment).getByText(
        'Mention if road is flooded and small boats are needed for delivery.',
      ),
    ).toBeVisible()
  })
})
