import {
  CircleCheck,
  LoaderCircle,
  LocateFixed,
  MapPinOff,
  ShieldCheck,
  X,
} from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { resolveLanguage } from '@/lib/i18n/config'
import type { LanguageCode } from '@/lib/i18n/config'
import { formatNumber } from '@/lib/i18n/formatters'
import { useReliefRequestDraft } from '../contexts/relief-request-draft-context'
import type {
  GeolocationCapture,
  GeolocationErrorCode,
} from '../hooks/use-geolocation-capture'
import type { ReliefDeliveryPoint } from '../types/relief-request-draft'
import { normalizeMobileNumber } from '../utils/validate-contact'
import { ReliefMapPreview } from './relief-map-preview'

const gpsErrorKeys: Record<GeolocationErrorCode, TranslationKey> = {
  unsupported: 'reliefRequest.location.gpsUnsupported',
  denied: 'reliefRequest.location.gpsDenied',
  timeout: 'reliefRequest.location.gpsTimeout',
  unavailable: 'reliefRequest.location.gpsUnavailable',
}

function formatCoordinate(
  value: number,
  positiveSuffix: string,
  negativeSuffix: string,
  language: LanguageCode,
): string {
  const suffix = value >= 0 ? positiveSuffix : negativeSuffix
  const formatted = formatNumber(Math.abs(value), language, {
    minimumFractionDigits: 4,
    maximumFractionDigits: 4,
  })

  return `${formatted}° ${suffix}`
}

function formatCoordinates(
  point: ReliefDeliveryPoint,
  language: LanguageCode,
): string {
  return `${formatCoordinate(point.latitude, 'N', 'S', language)}, ${formatCoordinate(point.longitude, 'E', 'W', language)}`
}

type DeliveryPointCardProps = {
  contactErrorKey?: TranslationKey | null
  geolocation: GeolocationCapture
}

export function DeliveryPointCard({
  contactErrorKey,
  geolocation,
}: DeliveryPointCardProps) {
  const { t, i18n } = useTranslation()
  const language = resolveLanguage(i18n.resolvedLanguage ?? i18n.language)
  const { draft, updateDraft } = useReliefRequestDraft()
  const { isLocating, error, capture, cancel, clearError } = geolocation
  const headingId = useId()
  const mobileId = useId()
  const mobileHintId = useId()
  const mobileErrorId = useId()

  const deliveryPoint = draft.deliveryPoint

  function handleCapture() {
    capture((point: ReliefDeliveryPoint) => {
      updateDraft({ deliveryPoint: point })
    })
  }

  function handleRemove() {
    cancel()
    clearError()
    updateDraft({ deliveryPoint: null })
  }

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <h2
        id={headingId}
        className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground"
      >
        {t('reliefRequest.location.heading')}
      </h2>

      <div className="overflow-hidden rounded-2xl border border-border-subtle bg-card">
        <ReliefMapPreview captured={deliveryPoint !== null} />

        <div className="space-y-3 p-4">
          <div className="flex items-start gap-3" aria-live="polite">
            {deliveryPoint ? (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-text">
                <CircleCheck className="size-4" aria-hidden="true" />
              </span>
            ) : (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <MapPinOff className="size-4" aria-hidden="true" />
              </span>
            )}

            <div className="min-w-0">
              {deliveryPoint ? (
                <>
                  <p className="text-sm font-semibold text-foreground">
                    {t('reliefRequest.location.capturedTitle')}
                  </p>
                  <p className="mt-0.5 font-mono text-xs leading-snug text-foreground">
                    {formatCoordinates(deliveryPoint, language)}
                  </p>
                  {deliveryPoint.accuracy !== null && (
                    <p className="mt-0.5 text-[11px] leading-snug text-muted-foreground">
                      {t('reliefRequest.location.accuracy', {
                        meters: formatNumber(
                          Math.round(deliveryPoint.accuracy),
                          language,
                        ),
                      })}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold text-foreground">
                    {t('reliefRequest.location.emptyTitle')}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                    {t('reliefRequest.location.emptyDescription')}
                  </p>
                </>
              )}
            </div>
          </div>

          {deliveryPoint ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCapture}
                disabled={isLocating}
                aria-busy={isLocating}
                className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-primary/20 bg-primary-soft px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
              >
                {isLocating ? (
                  <LoaderCircle
                    className="size-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                ) : (
                  <LocateFixed className="size-4" aria-hidden="true" />
                )}
                {isLocating
                  ? t('reliefRequest.location.capturing')
                  : t('reliefRequest.location.retakeButton')}
              </button>

              <button
                type="button"
                onClick={handleRemove}
                disabled={isLocating}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
                {t('reliefRequest.location.removeButton')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleCapture}
              disabled={isLocating}
              aria-busy={isLocating}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-primary/20 bg-primary-soft px-3 text-xs font-semibold text-primary transition-colors hover:bg-primary-soft/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
            >
              {isLocating ? (
                <LoaderCircle
                  className="size-4 animate-spin motion-reduce:animate-none"
                  aria-hidden="true"
                />
              ) : (
                <LocateFixed className="size-4" aria-hidden="true" />
              )}
              {isLocating
                ? t('reliefRequest.location.capturing')
                : t('reliefRequest.location.captureButton')}
            </button>
          )}

          {error && (
            <p
              role="alert"
              className="text-[11px] font-medium leading-snug text-destructive"
            >
              {t(gpsErrorKeys[error])}
            </p>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor={mobileId}
              className="block text-xs font-semibold text-foreground"
            >
              {t('reliefRequest.location.mobileLabel')}
            </label>

            <input
              id={mobileId}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              maxLength={10}
              required={!deliveryPoint}
              value={draft.mobileNumber}
              onChange={(event) =>
                updateDraft({
                  mobileNumber: normalizeMobileNumber(event.target.value),
                })
              }
              placeholder={t('reliefRequest.location.mobilePlaceholder')}
              aria-invalid={contactErrorKey ? true : undefined}
              aria-describedby={
                contactErrorKey
                  ? `${mobileHintId} ${mobileErrorId}`
                  : mobileHintId
              }
              className="h-12 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60"
            />

            <p
              id={mobileHintId}
              className="text-[11px] leading-snug text-muted-foreground"
            >
              {t(
                deliveryPoint
                  ? 'reliefRequest.location.mobileHintOptional'
                  : 'reliefRequest.location.mobileHint',
              )}
            </p>

            {contactErrorKey && (
              <p
                id={mobileErrorId}
                className="text-xs font-semibold text-destructive"
              >
                {t(contactErrorKey)}
              </p>
            )}
          </div>

          <p className="flex items-start gap-2 border-t border-border-subtle pt-3 text-[11px] leading-snug text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-3.5 shrink-0"
              aria-hidden="true"
            />
            {t('reliefRequest.location.privacyNote')}
          </p>
        </div>
      </div>
    </section>
  )
}
