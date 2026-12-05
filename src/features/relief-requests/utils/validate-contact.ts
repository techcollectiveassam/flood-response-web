import { normalizeDigits } from '@/lib/normalize-digits'

export type ContactValidationError = 'required' | 'invalid' | null

export function normalizeMobileNumber(value: string): string {
  return normalizeDigits(value).replace(/\D/g, '')
}

export function isValidMobileNumber(value: string): boolean {
  const digits = normalizeDigits(value).replace(/\D/g, '')

  return /^\d{10}$/.test(digits)
}

export function validateContact(
  mobileNumber: string,
  hasDeliveryPoint: boolean,
): ContactValidationError {
  const trimmedNumber = mobileNumber.trim()

  if (!trimmedNumber) {
    return hasDeliveryPoint ? null : 'required'
  }

  return isValidMobileNumber(trimmedNumber) ? null : 'invalid'
}
