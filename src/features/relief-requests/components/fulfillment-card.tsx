import { CircleCheck, Lightbulb } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'

const fulfillmentStepKeys: TranslationKey[] = [
  'reliefRequest.fulfillment.step1',
  'reliefRequest.fulfillment.step2',
  'reliefRequest.fulfillment.step3',
]

export function FulfillmentCard() {
  const { t } = useTranslation()
  const headingId = useId()

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-primary/15 bg-primary-soft/50 p-4"
    >
      <div className="flex items-center gap-2">
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <CircleCheck className="size-3.5" aria-hidden="true" />
        </span>
        <h2
          id={headingId}
          className="text-xs font-bold uppercase tracking-[0.1em] text-foreground"
        >
          {t('reliefRequest.fulfillment.title')}
        </h2>
      </div>

      <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-xs leading-relaxed text-muted-foreground marker:font-semibold marker:text-primary">
        {fulfillmentStepKeys.map((stepKey) => (
          <li key={stepKey}>{t(stepKey)}</li>
        ))}
      </ol>

      <p className="mt-3 flex items-start gap-2 border-t border-primary/15 pt-3 text-[11px] font-medium leading-snug text-foreground/80">
        <Lightbulb
          className="mt-0.5 size-3.5 shrink-0 text-primary"
          aria-hidden="true"
        />
        {t('reliefRequest.fulfillment.tip')}
      </p>
    </section>
  )
}
