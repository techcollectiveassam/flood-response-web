import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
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

  it('calls onSelect when a language is chosen', async () => {
    const onSelect = vi.fn()
    const router = createMemoryRouter(
      [
        {
          path: '/:lang/*',
          element: <LanguagePopover onSelect={onSelect} />,
        },
      ],
      {
        initialEntries: ['/en/sos'],
      },
    )

    renderWithProviders(<RouterProvider router={router} />)

    await userEvent.click(screen.getByRole('button', { name: /English/i }))
    await userEvent.click(screen.getByRole('button', { name: 'हिन्दी' }))

    expect(onSelect).toHaveBeenCalledTimes(1)
  })
})
