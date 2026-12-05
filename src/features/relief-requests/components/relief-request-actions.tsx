import { CircleCheck, LoaderCircle, Send } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLanguage } from '@/hooks/use-language'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import type { ReliefRequest } from '../api/create-relief-request'

type ReliefRequestActionsProps = {
  isSubmitting: boolean
  errorKey: TranslationKey | null
  result: ReliefRequest | null
  onReset: () => void
}

export function ReliefRequestActions({
  isSubmitting,
  errorKey,
  result,
  onReset,
}: ReliefRequestActionsProps) {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <div className="sticky bottom-0 z-20 border-t border-border bg-background/95 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] pt-3 backdrop-blur">
      {result ? (
        <div className="space-y-2.5">
          <div
            role="status"
            className="rounded-xl border border-success/30 bg-success-soft px-3 py-2.5"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-success-text">
              <CircleCheck className="size-4 shrink-0" aria-hidden="true" />
              {t('reliefRequest.success.title')}
            </p>
            <p className="mt-1 break-all font-mono text-[11px] leading-snug text-foreground">
              {t('reliefRequest.success.reference', {
                referenceId: result.ref_id,
              })}
            </p>
          </div>

          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {t('reliefRequest.success.submitAnother')}
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {errorKey && (
            <p
              role="alert"
              className="rounded-xl border border-destructive/30 bg-destructive-soft px-3 py-2 text-xs font-semibold text-destructive"
            >
              {t(errorKey)}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-wait disabled:opacity-70"
          >
            {isSubmitting ? (
              <LoaderCircle
                className="size-4 motion-safe:animate-spin"
                aria-hidden="true"
              />
            ) : (
              <Send className="size-4" aria-hidden="true" />
            )}
            {isSubmitting
              ? t('reliefRequest.actions.submitting')
              : t('reliefRequest.actions.submit')}
          </button>

          <Link
            to={buildLocalizedPath(language, '/')}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            {t('reliefRequest.actions.cancel')}
          </Link>
        </div>
      )}
    </div>
  )
}
