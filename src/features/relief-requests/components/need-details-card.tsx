import { ChevronDown, Mic } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { normalizeDigits } from '@/lib/normalize-digits'
import { cn } from '@/lib/utils'
import { useReliefRequestDraft } from '../contexts/relief-request-draft-context'
import type { ReliefUrgency } from '../types/relief-request-draft'
import type { ReliefRequestFieldErrors } from '../utils/validate-relief-request'

type NeedDetailsCardProps = {
  errors: ReliefRequestFieldErrors
}

const urgencyOptions: Array<{
  value: ReliefUrgency
  labelKey: TranslationKey
}> = [
  {
    value: 'critical',
    labelKey: 'reliefRequest.details.urgency.critical',
  },
  {
    value: 'urgent',
    labelKey: 'reliefRequest.details.urgency.urgent',
  },
  {
    value: 'moderate',
    labelKey: 'reliefRequest.details.urgency.moderate',
  },
]

const urgencyToneClassNames: Record<ReliefUrgency, string> = {
  critical: 'border-destructive/40 bg-destructive-soft text-destructive',
  urgent: 'border-warning/40 bg-warning-soft text-warning',
  moderate: 'border-border bg-background text-foreground',
}

function isReliefUrgency(value: string): value is ReliefUrgency {
  return (
    value === 'critical' || value === 'urgent' || value === 'moderate'
  )
}

function normalizeCount(value: string): string {
  return normalizeDigits(value).replace(/\D/g, '')
}

export function NeedDetailsCard({ errors }: NeedDetailsCardProps) {
  const { t } = useTranslation()
  const { draft, updateDraft } = useReliefRequestDraft()
  const headingId = useId()
  const itemId = useId()
  const itemErrorId = useId()
  const beneficiariesId = useId()
  const beneficiariesErrorId = useId()
  const urgencyId = useId()
  const urgencyErrorId = useId()

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id={headingId}
          className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground"
        >
          {t('reliefRequest.details.heading')}
        </h2>
        <p className="text-[11px] font-semibold text-primary">
          {t('reliefRequest.details.hint')}
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-border-subtle bg-card p-4">
        <div>
          <label
            htmlFor={itemId}
            className="block text-xs font-semibold text-foreground"
          >
            {t('reliefRequest.details.itemLabel')}
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          </label>

          <div className="relative mt-1">
            <input
              id={itemId}
              type="text"
              maxLength={200}
              value={draft.itemDescription}
              onChange={(event) =>
                updateDraft({
                  itemDescription: normalizeDigits(event.target.value),
                })
              }
              placeholder={t('reliefRequest.details.itemPlaceholder')}
              aria-required="true"
              aria-invalid={errors.itemDescription ? true : undefined}
              aria-describedby={
                errors.itemDescription ? itemErrorId : undefined
              }
              className="h-12 w-full rounded-xl border border-border bg-background px-3 pr-12 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60"
            />

            <button
              type="button"
              disabled
              aria-label={t('reliefRequest.details.voiceUnavailable')}
              title={t('reliefRequest.details.voiceUnavailable')}
              className="absolute right-1.5 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg bg-primary-soft text-primary transition-colors hover:bg-primary-soft/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Mic className="size-4" aria-hidden="true" />
            </button>
          </div>

          {errors.itemDescription && (
            <p
              id={itemErrorId}
              className="mt-1 text-xs font-semibold text-destructive"
            >
              {t(errors.itemDescription)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={beneficiariesId}
            className="block text-xs font-semibold text-foreground"
          >
            {t('reliefRequest.details.beneficiariesLabel')}
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          </label>

          <input
            id={beneficiariesId}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={draft.beneficiaries}
            onChange={(event) =>
              updateDraft({ beneficiaries: normalizeCount(event.target.value) })
            }
            placeholder={t('reliefRequest.details.beneficiariesPlaceholder')}
            aria-required="true"
            aria-invalid={errors.beneficiaries ? true : undefined}
            aria-describedby={
              errors.beneficiaries ? beneficiariesErrorId : undefined
            }
            className="mt-1 h-12 w-full rounded-xl border border-border bg-background px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60"
          />

          {errors.beneficiaries && (
            <p
              id={beneficiariesErrorId}
              className="mt-1 text-xs font-semibold text-destructive"
            >
              {t(errors.beneficiaries)}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor={urgencyId}
            className="block text-xs font-semibold text-foreground"
          >
            {t('reliefRequest.details.urgencyLabel')}
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          </label>

          <div className="relative mt-1">
            <select
              id={urgencyId}
              value={draft.urgency ?? ''}
              onChange={(event) => {
                if (isReliefUrgency(event.target.value)) {
                  updateDraft({ urgency: event.target.value })
                }
              }}
              aria-required="true"
              aria-invalid={errors.urgency ? true : undefined}
              aria-describedby={errors.urgency ? urgencyErrorId : undefined}
              className={cn(
                'h-12 w-full appearance-none rounded-xl border px-3 pr-10 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 aria-invalid:border-destructive disabled:cursor-not-allowed disabled:opacity-60',
                draft.urgency
                  ? urgencyToneClassNames[draft.urgency]
                  : 'border-border bg-background text-muted-foreground',
              )}
            >
              <option value="" disabled>
                {t('reliefRequest.details.urgencyPlaceholder')}
              </option>
              {urgencyOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {t(option.labelKey)}
                </option>
              ))}
            </select>

            <ChevronDown
              className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
          </div>

          {errors.urgency && (
            <p
              id={urgencyErrorId}
              className="mt-1 text-xs font-semibold text-destructive"
            >
              {t(errors.urgency)}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
