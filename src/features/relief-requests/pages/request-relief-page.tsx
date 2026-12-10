import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { getApiErrorKey } from '@/lib/api-error'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { useCreateReliefRequest } from '../api/create-relief-request'
import { DeliveryPointCard } from '../components/delivery-point-card'
import { FulfillmentCard } from '../components/fulfillment-card'
import { NeedCategoryGrid } from '../components/need-category-grid'
import { NeedDetailsCard } from '../components/need-details-card'
import { ReliefRequestActions } from '../components/relief-request-actions'
import { RequestReliefIntro } from '../components/request-relief-intro'
import { ReliefRequestDraftProvider } from '../contexts/relief-request-draft-provider'
import { useReliefRequestDraft } from '../contexts/relief-request-draft-context'
import { useGeolocationCapture } from '../hooks/use-geolocation-capture'
import { validateReliefRequestDraft } from '../utils/validate-relief-request'

function RequestReliefForm() {
  const { draft, resetDraft } = useReliefRequestDraft()
  const { mutate, isPending, error, data, reset } = useCreateReliefRequest()
  const geolocation = useGeolocationCapture()
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)
  const focusFrameRef = useRef<number | null>(null)
  const prevDraftRef = useRef(draft)

  const errors = hasAttemptedSubmit ? validateReliefRequestDraft(draft) : {}
  const errorKey = error ? getApiErrorKey(error) : null
  const isLocked = isPending || Boolean(data)

  useEffect(() => {
    const prevDraft = prevDraftRef.current
    prevDraftRef.current = draft

    if (prevDraft === draft || isPending || !error) {
      return
    }

    if (errorKey === 'reliefRequest.error.categoryUnavailable') {
      if (prevDraft.category !== draft.category) {
        reset()
      }
      return
    }

    reset()
  }, [draft, error, errorKey, isPending, reset])

  useEffect(() => {
    return () => {
      if (focusFrameRef.current !== null) {
        cancelAnimationFrame(focusFrameRef.current)
      }
    }
  }, [])

  function focusFirstInvalidField() {
    if (focusFrameRef.current !== null) {
      cancelAnimationFrame(focusFrameRef.current)
    }

    focusFrameRef.current = requestAnimationFrame(() => {
      focusFrameRef.current = null
      formRef.current
        ?.querySelector<HTMLElement>(
          'input[aria-invalid="true"], select[aria-invalid="true"]',
        )
        ?.focus()
    })
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (isLocked) {
      return
    }

    setHasAttemptedSubmit(true)

    const nextErrors = validateReliefRequestDraft(draft)

    if (Object.keys(nextErrors).length > 0) {
      reset()
      focusFirstInvalidField()
      return
    }

    geolocation.cancel()
    mutate(draft)
  }

  function handleReset() {
    geolocation.cancel()
    geolocation.clearError()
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
      <fieldset
        disabled={isLocked}
        className="flex min-w-0 flex-col gap-5 border-0 p-0"
      >
        <NeedCategoryGrid errorKey={errors.category} />
        <NeedDetailsCard errors={errors} />
        <DeliveryPointCard
          contactErrorKey={errors.contact}
          geolocation={geolocation}
        />
      </fieldset>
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
  const { language } = useLanguage()

  return (
    <div className="flex flex-col gap-5">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'reliefRequest.intro.title' },
        ]}
      />

      <ReliefRequestDraftProvider>
        <RequestReliefForm />
      </ReliefRequestDraftProvider>
    </div>
  )
}
