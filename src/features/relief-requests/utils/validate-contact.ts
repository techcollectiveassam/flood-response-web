import { normalizeDigits } from '@/lib/normalize-digits'

export type ContactValidationError = 'required' | 'invalid' | null

export function normalizeMobileNumber(value: string): string {
  const normalized = normalizeDigits(value)
  const hasLeadingPlus = normalized.trimStart().startsWith('+')
  const digits = normalized.replace(/\D/g, '')

  return hasLeadingPlus ? `+${digits}` : digits
}

export function isValidMobileNumber(value: string): boolean {
  const digits = normalizeDigits(value).replace(/\D/g, '')

  return (
    digits.length === 10 ||
    (digits.length === 12 && digits.startsWith('91'))
  )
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
