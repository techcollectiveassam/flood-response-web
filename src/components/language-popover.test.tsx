import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { renderWithProviders, screen } from '@/testing/test-utils'
import { LanguagePopover } from './language-popover'

describe('LanguagePopover', () => {
  it('renders the active language trigger and opens the popover on click', async () => {
    const router = createMemoryRouter(
      [
        {
          path: '/:lang/*',
          element: <LanguagePopover />,
        },
      ],
      {
        initialEntries: ['/en/sos'],
      },
    )

    renderWithProviders(<RouterProvider router={router} />)

    const trigger = screen.getByRole('button', { name: /English/i })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(trigger)

    expect(trigger).toHaveAttribute('aria-expanded', 'true')
  })
})
