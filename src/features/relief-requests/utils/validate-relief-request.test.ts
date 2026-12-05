import { describe, expect, it } from 'vitest'
import type { ReliefRequestDraft } from '../types/relief-request-draft'
import { validateReliefRequestDraft } from './validate-relief-request'

function createDraft(
  overrides: Partial<ReliefRequestDraft> = {},
): ReliefRequestDraft {
  return {
    category: 'food',
    itemDescription: 'Rice and lentils',
    beneficiaries: '4',
    urgency: 'critical',
    mobileNumber: '9876543210',
    deliveryPoint: null,
    ...overrides,
  }
}

describe('validateReliefRequestDraft', () => {
  it('accepts a complete draft', () => {
    expect(validateReliefRequestDraft(createDraft())).toEqual({})
  })

  it('requires a category', () => {
    expect(
      validateReliefRequestDraft(createDraft({ category: null })),
    ).toMatchObject({
      category: 'reliefRequest.error.categoryRequired',
    })
  })

  it('requires a non-empty item description', () => {
    expect(
      validateReliefRequestDraft(createDraft({ itemDescription: '   ' })),
    ).toMatchObject({
      itemDescription: 'reliefRequest.error.itemRequired',
    })
  })

  it('requires a people count', () => {
    expect(
      validateReliefRequestDraft(createDraft({ beneficiaries: '' })),
    ).toMatchObject({
      beneficiaries: 'reliefRequest.error.beneficiariesRequired',
    })
  })

  it.each(['0', '-2', '2.5', 'many'])(
    'rejects the people count %s',
    (beneficiaries) => {
      expect(
        validateReliefRequestDraft(createDraft({ beneficiaries })),
      ).toMatchObject({
        beneficiaries: 'reliefRequest.error.beneficiariesInvalid',
      })
    },
  )

  it('normalizes localized digits in the people count', () => {
    expect(
      validateReliefRequestDraft(createDraft({ beneficiaries: '৪' })),
    ).toEqual({})
  })

  it('requires an urgency level', () => {
    expect(
      validateReliefRequestDraft(createDraft({ urgency: null })),
    ).toMatchObject({
      urgency: 'reliefRequest.error.urgencyRequired',
    })
  })

  it('requires a mobile number when no delivery point is captured', () => {
    expect(
      validateReliefRequestDraft(createDraft({ mobileNumber: '' })),
    ).toMatchObject({
      contact: 'reliefRequest.error.contactRequired',
    })
  })

  it('accepts a delivery point without a mobile number', () => {
    expect(
      validateReliefRequestDraft(
        createDraft({
          mobileNumber: '',
          deliveryPoint: {
            latitude: 26.29,
            longitude: 91.8,
            accuracy: null,
          },
        }),
      ),
    ).toEqual({})
  })

  it('rejects an invalid mobile number even with a delivery point', () => {
    expect(
      validateReliefRequestDraft(
        createDraft({
          mobileNumber: '12345',
          deliveryPoint: {
            latitude: 26.29,
            longitude: 91.8,
            accuracy: null,
          },
        }),
      ),
    ).toMatchObject({
      contact: 'reliefRequest.error.mobileInvalid',
    })
  })
})
