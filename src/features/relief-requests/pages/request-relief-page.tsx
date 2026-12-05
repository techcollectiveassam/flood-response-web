import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { getApiErrorKey } from '@/lib/api-error'
import { useCreateReliefRequest } from '../api/create-relief-request'
import { DeliveryPointCard } from '../components/delivery-point-card'
import { FulfillmentCard } from '../components/fulfillment-card'
import { NeedCategoryGrid } from '../components/need-category-grid'
import { NeedDetailsCard } from '../components/need-details-card'
import { ReliefRequestActions } from '../components/relief-request-actions'
import { RequestReliefIntro } from '../components/request-relief-intro'
import { ReliefRequestDraftProvider } from '../contexts/relief-request-draft-provider'
import { useReliefRequestDraft } from '../contexts/relief-request-draft-context'
import { validateReliefRequestDraft } from '../utils/validate-relief-request'

function RequestReliefForm() {
  const { draft, resetDraft } = useReliefRequestDraft()
  const { mutate, isPending, error, data, reset } = useCreateReliefRequest()
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const errors = hasAttemptedSubmit ? validateReliefRequestDraft(draft) : {}
  const errorKey = error ? getApiErrorKey(error) : null

  function focusFirstInvalidField() {
    requestAnimationFrame(() => {
      formRef.current
        ?.querySelector<HTMLElement>(
          'input[aria-invalid="true"], select[aria-invalid="true"]',
        )
        ?.focus()
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setHasAttemptedSubmit(true)

    const nextErrors = validateReliefRequestDraft(draft)

    if (Object.keys(nextErrors).length > 0) {
      reset()
      focusFirstInvalidField()
      return
    }

    mutate(draft)
  }

  function handleReset() {
    reset()
    resetDraft()
    setHasAttemptedSubmit(false)
  }

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      className="flex flex-col gap-5"
    >
      <RequestReliefIntro />
      <NeedCategoryGrid errorKey={errors.category} />
      <NeedDetailsCard errors={errors} />
      <DeliveryPointCard contactErrorKey={errors.contact} />
      <FulfillmentCard />
      <ReliefRequestActions
        isSubmitting={isPending}
        errorKey={errorKey}
        result={data ?? null}
        onReset={handleReset}
      />
    </form>
  )
}

export function RequestReliefPage() {
  return (
    <ReliefRequestDraftProvider>
      <RequestReliefForm />
    </ReliefRequestDraftProvider>
  )
}
