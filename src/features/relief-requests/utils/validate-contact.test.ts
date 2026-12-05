import { describe, expect, it } from 'vitest'
import {
  isValidMobileNumber,
  normalizeMobileNumber,
  validateContact,
} from './validate-contact'

describe('normalizeMobileNumber', () => {
  it('normalizes locale digits and removes separators', () => {
    expect(normalizeMobileNumber('৯৮৭৬৫ ৪৩২১০')).toBe('9876543210')
    expect(normalizeMobileNumber('+৯১ ৯৮৭৬৫ ৪৩২১০')).toBe('+919876543210')
  })

  it('removes non-phone characters and keeps a leading plus', () => {
    expect(normalizeMobileNumber('+91 (98765) 43210')).toBe('+919876543210')
    expect(normalizeMobileNumber('98765-43210')).toBe('9876543210')
  })
})

describe('isValidMobileNumber', () => {
  it('accepts 10-digit numbers with or without +91', () => {
    expect(isValidMobileNumber('9876543210')).toBe(true)
    expect(isValidMobileNumber('+919876543210')).toBe(true)
    expect(isValidMobileNumber('919876543210')).toBe(true)
  })

  it('rejects short or overlong numbers', () => {
    expect(isValidMobileNumber('12345')).toBe(false)
    expect(isValidMobileNumber('+9112345678901')).toBe(false)
  })
})

describe('validateContact', () => {
  it('requires a mobile number when no delivery point is captured', () => {
    expect(validateContact('', false)).toBe('required')
    expect(validateContact('   ', false)).toBe('required')
  })

  it('accepts a delivery point without a mobile number', () => {
    expect(validateContact('', true)).toBeNull()
  })

  it('accepts a valid mobile number without a delivery point', () => {
    expect(validateContact('+919876543210', false)).toBeNull()
    expect(validateContact('9876543210', false)).toBeNull()
  })

  it('rejects an invalid mobile number', () => {
    expect(validateContact('12345', false)).toBe('invalid')
  })
})
