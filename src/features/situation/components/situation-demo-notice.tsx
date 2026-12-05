import { TriangleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export function SituationDemoNotice() {
  const { t } = useTranslation()

  return (
    <div
      role="note"
      className="flex items-start gap-3 rounded-xl border border-warning/40 bg-warning-soft/40 px-4 py-3"
    >
      <TriangleAlert
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0 text-warning"
      />
      <div className="text-sm">
        <p className="font-semibold text-warning">
          {t('situation.demoNotice.title')}
        </p>
        <p className="mt-0.5 leading-relaxed text-muted-foreground">
          {t('situation.demoNotice.body')}
        </p>
      </div>
    </div>
  )
}
