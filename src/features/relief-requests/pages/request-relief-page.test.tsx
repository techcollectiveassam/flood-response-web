import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  act,
  renderWithProviders,
  screen,
  waitFor,
  within,
} from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { server } from '@/testing/mocks/server'
import { RequestReliefPage } from './request-relief-page'

const DISASTER_REF_ID = '3f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d'

const createdReliefRequestResponse = {
  data: {
    ref_id: '4f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d',
    disaster_ref_id: DISASTER_REF_ID,
    category: {
      code: 'food',
      name: 'Food',
    },
    urgency: 'high',
    status: 'pending',
    description: 'Rice and lentils',
    people_count: 4,
    contact_mobile: '9876543210',
    created_at: '2026-12-05T00:00:00Z',
    updated_at: '2026-12-05T00:00:00Z',
  },
} as const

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

function stubSuccessfulSubmission() {
  let requestBody: unknown

  server.use(
    http.post('*/api/v1/relief-requests', async ({ request }) => {
      requestBody = await request.json()
      return HttpResponse.json(createdReliefRequestResponse, { status: 201 })
    }),
  )

  return () => requestBody
}

async function fillValidDraft() {
  await userEvent.click(screen.getByRole('radio', { name: /^Food/ }))
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Specific item / description' }),
    'Rice and lentils',
  )
  await userEvent.type(
    screen.getByRole('textbox', {
      name: 'Estimated beneficiaries (people)',
    }),
    '4',
  )
  await userEvent.selectOptions(
    screen.getByRole('combobox', { name: 'Urgency level' }),
    'critical',
  )
  await userEvent.type(
    screen.getByRole('textbox', { name: 'Mobile number' }),
    '9876543210',
  )
}

describe('RequestReliefPage', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
    vi.stubEnv('VITE_DISASTER_REF_ID', DISASTER_REF_ID)
  })

  afterEach(() => {
    vi.unstubAllEnvs()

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

  it('shows breadcrumbs above the relief request form', () => {
    renderPage()

    const breadcrumb = screen.getByRole('navigation', { name: 'Breadcrumb' })

    expect(
      within(breadcrumb).getByRole('link', { name: 'Home' }),
    ).toHaveAttribute('href', '/en')
    expect(
      within(breadcrumb).getByText('Request Relief Resources'),
    ).toHaveAttribute('aria-current', 'page')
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

    await userEvent.type(mobile, '৯৮৭৬৫ ৪৩২১০')

    expect(mobile).toHaveValue('9876543210')
  })

  it('retains a complete pasted 10-digit mobile number with separators', async () => {
    renderPage()

    const mobile = screen.getByRole('textbox', { name: 'Mobile number' })

    await userEvent.click(mobile)
    await userEvent.paste('98765-43210')

    expect(mobile).toHaveValue('9876543210')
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

  it('blocks submission and marks every empty required field', async () => {
    let requestCount = 0

    server.use(
      http.post('*/api/v1/relief-requests', () => {
        requestCount += 1
        return HttpResponse.json(createdReliefRequestResponse, { status: 201 })
      }),
    )

    renderPage()

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(screen.getByText('Select a need category.')).toBeInTheDocument()
    expect(screen.getByText('Describe the items needed.')).toBeInTheDocument()
    expect(
      screen.getByText('Enter the number of people who need help.'),
    ).toBeInTheDocument()
    expect(screen.getByText('Select an urgency level.')).toBeInTheDocument()
    expect(
      screen.getByText('Add a mobile number or capture a delivery point.'),
    ).toBeInTheDocument()
    expect(requestCount).toBe(0)

    await waitFor(() => {
      expect(screen.getByRole('radio', { name: /^Food/ })).toHaveFocus()
    })
  })

  it('submits a valid draft and shows the reference inline', async () => {
    const getRequestBody = stubSuccessfulSubmission()

    renderPage()
    await fillValidDraft()

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Request submitted',
    )
    expect(
      screen.getByText(/Reference: 4f2a9c1e-7b4d-4e2a-9c1e-5d6f7a8b9c0d/),
    ).toBeInTheDocument()
    expect(getRequestBody()).toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      category_code: 'food',
      urgency: 'high',
      description: 'Rice and lentils',
      people_count: 4,
      contact_mobile: '9876543210',
    })
  })

  it('submits a delivery point without a mobile number', async () => {
    const getRequestBody = stubSuccessfulSubmission()
    stubSuccessfulGeolocation()
    renderPage()

    await userEvent.click(screen.getByRole('radio', { name: /^Food/ }))
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
      'Rice and lentils',
    )
    await userEvent.type(
      screen.getByRole('textbox', {
        name: 'Estimated beneficiaries (people)',
      }),
      '4',
    )
    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Urgency level' }),
      'critical',
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Use my current location' }),
    )
    await screen.findByText('Delivery point captured')

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    await screen.findByRole('status')

    expect(getRequestBody()).toEqual({
      disaster_ref_id: DISASTER_REF_ID,
      category_code: 'food',
      urgency: 'high',
      description: 'Rice and lentils',
      people_count: 4,
      location: {
        latitude: 26.7509,
        longitude: 94.2037,
      },
    })
  })

  it('keeps the form and shows a localized server error', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal server error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    renderPage()
    await fillValidDraft()
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server encountered an error. Please try again later.',
    )
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Request Relief Resources',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Submit request' }),
    ).toBeEnabled()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('shows the category-specific error when the backend lacks the category', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'relief_request_category_not_found',
              message: 'relief request category not found',
            },
          },
          { status: 404 },
        ),
      ),
    )

    renderPage()
    await fillValidDraft()
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This need category is not available right now. Choose another category.',
    )
  })

  it('clears the category error when selecting another category and allows resubmitting', async () => {
    let submittedCategory: string | undefined

    server.use(
      http.post('*/api/v1/relief-requests', async ({ request }) => {
        const body = (await request.json()) as { category_code: string }
        submittedCategory = body.category_code

        if (body.category_code === 'food') {
          return HttpResponse.json(
            {
              error: {
                code: 'relief_request_category_not_found',
                message: 'relief request category not found',
              },
            },
            { status: 404 },
          )
        }

        return HttpResponse.json(
          {
            data: {
              ...createdReliefRequestResponse.data,
              category: { code: 'water', name: 'Water' },
            },
          },
          { status: 201 },
        )
      }),
    )

    renderPage()
    await fillValidDraft()
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'This need category is not available right now. Choose another category.',
    )

    // Editing another field preserves the category-unavailable warning.
    await userEvent.type(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
      ' and water',
    )
    expect(screen.getByRole('alert')).toHaveTextContent(
      'This need category is not available right now. Choose another category.',
    )

    await userEvent.click(screen.getByRole('radio', { name: /^Water/ }))

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Request submitted',
    )
    expect(submittedCategory).toBe('water')
  })

  it('clears a settled server error when editing the draft', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal server error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    renderPage()
    await fillValidDraft()
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server encountered an error. Please try again later.',
    )

    await userEvent.type(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
      ' 2kg',
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('invalidates an in-flight GPS callback when submitting', async () => {
    let resolveGeolocation!: PositionCallback
    let resolveResponse!: (value: Response) => void

    stubGeolocation((success) => {
      resolveGeolocation = success
    })

    server.use(
      http.post(
        '*/api/v1/relief-requests',
        () =>
          new Promise<Response>((resolve) => {
            resolveResponse = resolve
          }),
      ),
    )

    renderPage()
    await fillValidDraft()

    await userEvent.click(
      screen.getByRole('button', { name: 'Use my current location' }),
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(
      screen.getByRole('button', { name: 'Submitting request…' }),
    ).toBeDisabled()

    act(() => {
      resolveGeolocation({
        coords: {
          latitude: 26.7509,
          longitude: 94.2037,
          accuracy: 8,
        },
      } as GeolocationPosition)
    })

    expect(
      screen.queryByText('Delivery point captured'),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText('Delivery point not captured yet'),
    ).toBeInTheDocument()

    resolveResponse(
      HttpResponse.json(createdReliefRequestResponse, { status: 201 }),
    )

    expect(await screen.findByRole('status')).toHaveTextContent(
      'Request submitted',
    )
    expect(
      screen.queryByText('Delivery point captured'),
    ).not.toBeInTheDocument()
  })

  it('ignores an outstanding GPS callback after resetting for another request', async () => {
    let resolveGeolocation!: PositionCallback

    stubGeolocation((success) => {
      resolveGeolocation = success
    })
    stubSuccessfulSubmission()

    renderPage()
    await fillValidDraft()

    await userEvent.click(
      screen.getByRole('button', { name: 'Use my current location' }),
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )
    await screen.findByRole('status')

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit another request' }),
    )

    act(() => {
      resolveGeolocation({
        coords: {
          latitude: 26.7509,
          longitude: 94.2037,
          accuracy: 8,
        },
      } as GeolocationPosition)
    })

    expect(
      screen.queryByText('Delivery point captured'),
    ).not.toBeInTheDocument()
    expect(
      screen.getByText('Delivery point not captured yet'),
    ).toBeInTheDocument()
  })

  it('rejects an incomplete mobile number before submitting', async () => {
    let requestCount = 0

    server.use(
      http.post('*/api/v1/relief-requests', () => {
        requestCount += 1
        return HttpResponse.json(createdReliefRequestResponse, { status: 201 })
      }),
    )

    renderPage()
    await fillValidDraft()

    const mobile = screen.getByRole('textbox', { name: 'Mobile number' })

    await userEvent.clear(mobile)
    await userEvent.type(mobile, '12345')
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(
      screen.getByText('Enter a valid 10-digit mobile number.'),
    ).toBeInTheDocument()
    expect(requestCount).toBe(0)
  })

  it('focuses the first invalid field when earlier fields are valid', async () => {
    renderPage()

    await userEvent.click(screen.getByRole('radio', { name: /^Food/ }))
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    await waitFor(() => {
      expect(
        screen.getByRole('textbox', { name: 'Specific item / description' }),
      ).toHaveFocus()
    })
  })

  it('clears a previous API error when a subsequent submit fails client validation', async () => {
    server.use(
      http.post('*/api/v1/relief-requests', () =>
        HttpResponse.json(
          {
            error: {
              code: 'internal_error',
              message: 'internal server error',
            },
          },
          { status: 500 },
        ),
      ),
    )

    renderPage()
    await fillValidDraft()
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The server encountered an error. Please try again later.',
    )

    await userEvent.clear(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
    )
    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByText('Describe the items needed.')).toBeInTheDocument()
  })

  it('locks controls while submitting and after submission until reset', async () => {
    let resolveResponse!: (value: Response) => void

    server.use(
      http.post(
        '*/api/v1/relief-requests',
        () =>
          new Promise<Response>((resolve) => {
            resolveResponse = resolve
          }),
      ),
    )

    renderPage()
    await fillValidDraft()

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit request' }),
    )

    const submittingButton = screen.getByRole('button', {
      name: 'Submitting request…',
    })
    expect(submittingButton).toBeDisabled()
    expect(submittingButton).toHaveAttribute('aria-busy', 'true')
    expect(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
    ).toBeDisabled()

    resolveResponse(
      HttpResponse.json(createdReliefRequestResponse, { status: 201 }),
    )

    await screen.findByRole('status')
    expect(screen.getByRole('radio', { name: /^Food/ })).toBeDisabled()
    expect(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
    ).toBeDisabled()
    expect(
      screen.getByRole('textbox', { name: 'Mobile number' }),
    ).toBeDisabled()

    await userEvent.click(
      screen.getByRole('button', { name: 'Submit another request' }),
    )

    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: /^Food/ })).toBeEnabled()
    expect(screen.getByRole('radio', { name: /^Food/ })).not.toBeChecked()
    expect(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
    ).toBeEnabled()
    expect(
      screen.getByRole('textbox', { name: 'Specific item / description' }),
    ).toHaveValue('')
    expect(
      screen.getByRole('textbox', {
        name: 'Estimated beneficiaries (people)',
      }),
    ).toHaveValue('')
    expect(
      screen.getByRole('combobox', { name: 'Urgency level' }),
    ).toHaveValue('')
    expect(
      screen.getByRole('textbox', { name: 'Mobile number' }),
    ).toHaveValue('')
  })
})
