import type { ReactElement } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  renderWithProviders,
  screen,
  within,
} from '@/testing/test-utils'
import { i18n } from '@/lib/i18n/i18n'
import { SosQuickActions } from './sos-quick-actions'
import { SosQuickActionsDesktop } from './sos-quick-actions-desktop'
import { SosQuickActionsMobile } from './sos-quick-actions-mobile'

function renderQuickActions(ui: ReactElement) {
  return renderWithProviders(
    <MemoryRouter initialEntries={['/en']}>{ui}</MemoryRouter>,
  )
}

function expectSosTrigger() {
  expect(
    screen.getByRole('button', { name: 'Send immediate SOS alert' }),
  ).toBeInTheDocument()
  expect(screen.getByText('SOS')).toBeInTheDocument()
  expect(screen.getByText('Tap to alert')).toBeInTheDocument()
}

describe('SosQuickActions', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders the mobile report, relief, and SOS actions', () => {
    renderQuickActions(<SosQuickActionsMobile />)

    expect(
      screen.getByRole('link', { name: /Report flooded area/i }),
    ).toHaveAttribute('href', '/en/report-flood')
    expect(screen.getByText('Share real-time data')).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /Request relief/i }),
    ).toHaveAttribute('href', '/en/relief-requests/new')
    expect(screen.getByText('Food, water, or medicine')).toBeInTheDocument()

    expectSosTrigger()
  })

  it('renders the desktop report, relief, and SOS actions', () => {
    renderQuickActions(<SosQuickActionsDesktop />)

    expect(
      screen.getByRole('link', { name: /Report flooded area/i }),
    ).toHaveAttribute('href', '/en/report-flood')
    expect(screen.getByText('2 min form')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Share real-time water levels, submerged access roads, bridge breaches, and stranded citizen headcounts.',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', { name: /Request relief supplies/i }),
    ).toHaveAttribute('href', '/en/relief-requests/new')
    expect(screen.getByText('Priority Triage')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Request urgent food rations, clean drinking water, infant baby formula, medicines, or tarpaulin shelter kits.',
      ),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Assam Floods 2026 Emergency Coordination',
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Immediate Distress Dispatch',
      }),
    ).toBeInTheDocument()

    expect(screen.getByText('Active Relief Ops')).toBeInTheDocument()
    expect(screen.getByText('Verified Relief Depots')).toBeInTheDocument()
    expect(screen.getByText('18,420+')).toBeInTheDocument()
    expect(screen.getByText('68%')).toBeInTheDocument()

    expect(screen.getByText('No account needed')).toBeInTheDocument()
    expect(screen.getByText('Instant GPS Geo-Lock')).toBeInTheDocument()
    expect(screen.getByText('Low-Bandwidth SMS Fallback')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Regional Flood Situation',
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Live telemetry')).toBeInTheDocument()
    expect(
      screen.getByRole('link', {
        name: /Launch Live Interactive Flood Map/i,
      }),
    ).toHaveAttribute('href', '/en/situation')

    const majuliCard = screen.getByRole('link', { name: /Majuli Island/i })
    expect(within(majuliCard).getByText('Critical Alert')).toBeInTheDocument()
    expect(within(majuliCard).getByText('4')).toBeInTheDocument()

    expect(screen.getByText('Barpeta')).toBeInTheDocument()
    expect(screen.getByText('Severe Flooding')).toBeInTheDocument()
    expect(screen.getByText('Dhubri')).toBeInTheDocument()
    expect(screen.getByText('High Surge')).toBeInTheDocument()
    expect(screen.getByText('Darrang')).toBeInTheDocument()
    expect(screen.getByText('Stable / Watch')).toBeInTheDocument()
    expect(screen.getByText(/Water: \+1\.8m/)).toBeInTheDocument()
    expect(screen.getByText(/Water: -0\.4m/)).toBeInTheDocument()

    expectSosTrigger()
  })

  it('selects the desktop layout on desktop viewports', () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: true,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    )

    renderQuickActions(<SosQuickActions />)

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Assam Floods 2026 Emergency Coordination',
      }),
    ).toBeInTheDocument()
  })
})
