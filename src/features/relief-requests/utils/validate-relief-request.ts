import type { TranslationKey } from '@/lib/i18n/catalog'
import { normalizeDigits } from '@/lib/normalize-digits'
import type { ReliefRequestDraft } from '../types/relief-request-draft'
import { validateContact } from './validate-contact'

export type ReliefRequestFieldErrors = {
  category?: TranslationKey
  itemDescription?: TranslationKey
  beneficiaries?: TranslationKey
  urgency?: TranslationKey
  contact?: TranslationKey
}

export function validateReliefRequestDraft(
  draft: ReliefRequestDraft,
): ReliefRequestFieldErrors {
  const errors: ReliefRequestFieldErrors = {}

  if (!draft.category) {
    errors.category = 'reliefRequest.error.categoryRequired'
  }

  if (!draft.itemDescription.trim()) {
    errors.itemDescription = 'reliefRequest.error.itemRequired'
  }

  const beneficiaries = normalizeDigits(draft.beneficiaries).trim()

  if (!beneficiaries) {
    errors.beneficiaries = 'reliefRequest.error.beneficiariesRequired'
  } else {
    const peopleCount = Number(beneficiaries)

    if (!Number.isInteger(peopleCount) || peopleCount <= 0) {
      errors.beneficiaries = 'reliefRequest.error.beneficiariesInvalid'
    }
  }

  if (!draft.urgency) {
    errors.urgency = 'reliefRequest.error.urgencyRequired'
  }

  const contactError = validateContact(
    draft.mobileNumber,
    draft.deliveryPoint !== null,
  )

  if (contactError === 'required') {
    errors.contact = 'reliefRequest.error.contactRequired'
  } else if (contactError === 'invalid') {
    errors.contact = 'reliefRequest.error.mobileInvalid'
  }

  return errors
}
