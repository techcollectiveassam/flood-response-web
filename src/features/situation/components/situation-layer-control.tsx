import { useId } from 'react'
import { useTranslation } from 'react-i18next'

type SituationLayerControlProps = {
  showAreas: boolean
  showSosRequests: boolean
  onAreasChange: (visible: boolean) => void
  onSosRequestsChange: (visible: boolean) => void
}

export function SituationLayerControl({
  showAreas,
  showSosRequests,
  onAreasChange,
  onSosRequestsChange,
}: SituationLayerControlProps) {
  const { t } = useTranslation()
  const titleId = useId()

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="absolute top-4 left-4 z-10 rounded-xl border border-border bg-background/95 px-3.5 py-3 shadow-sm backdrop-blur"
    >
      <p
        id={titleId}
        className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
      >
        {t('situation.layers.title')}
      </p>

      <div className="space-y-2">
        <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            checked={showAreas}
            onChange={(event) => onAreasChange(event.target.checked)}
            className="size-4 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
          {t('situation.legend.affectedArea')}
        </label>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
          <input
            type="checkbox"
            checked={showSosRequests}
            onChange={(event) => onSosRequestsChange(event.target.checked)}
            className="size-4 accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          />
          {t('situation.legend.sos')}
        </label>
      </div>
    </div>
  )
}
