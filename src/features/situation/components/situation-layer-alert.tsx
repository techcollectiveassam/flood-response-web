import { Info, TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

type SituationLayerAlertProps = {
  errorMessage?: string
  isPending: boolean
  // Already-translated "<layer>: Loading" text composed by the page,
  // e.g. "Affected area: Loading" or "SOS request: Loading".
  loadingText: string
  onRetry: () => void
  // True when the backend capped this layer's results (meta.truncated).
  isTruncated?: boolean
}

export function SituationLayerAlert({
  errorMessage,
  isPending,
  loadingText,
  onRetry,
  isTruncated = false,
}: SituationLayerAlertProps) {
  const { t } = useTranslation()

  if (!errorMessage && !isPending && !isTruncated) {
    return null
  }

  if (!errorMessage && isPending) {
    return (
      <p role="status" className="text-sm text-muted-foreground">
        {loadingText}
      </p>
    )
  }

  if (!errorMessage && isTruncated) {
    return (
      <p
        role="status"
        className="flex items-start gap-3 rounded-xl border border-info/40 bg-info-soft/40 px-4 py-3 text-sm text-foreground"
      >
        <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-info" />
        {t('situation.layerTruncated')}
      </p>
    )
  }

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3"
    >
      <TriangleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-destructive"
      />
      <div className="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <p className="text-sm text-foreground">{errorMessage}</p>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-11 items-center rounded-lg border border-border bg-background px-3 text-sm font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t('common.reload')}
        </button>
      </div>
    </div>
  )
}
