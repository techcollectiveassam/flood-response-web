import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { statusColors } from '../config/colors'

type LegendColorItem = {
  id: string
  color: string
  labelKey: TranslationKey
}

const legendColors: LegendColorItem[] = [
  {
    id: 'critical',
    color: statusColors.critical,
    labelKey: 'affectedArea.situation.severity.critical.title',
  },
  {
    id: 'high',
    color: statusColors.high,
    labelKey: 'situation.legend.high',
  },
  {
    id: 'medium',
    color: statusColors.medium,
    labelKey: 'situation.legend.medium',
  },
  {
    id: 'low',
    color: statusColors.low,
    labelKey: 'situation.legend.low',
  },
  {
    id: 'unknown',
    color: statusColors.unknown,
    labelKey: 'situation.legend.unknown',
  },
]

export function SituationLegend() {
  const { t } = useTranslation()

  return (
    <div className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-xl border border-border bg-background/95 px-3.5 py-3 text-xs shadow-sm backdrop-blur">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {t('situation.legend.title')}
      </p>

      <p className="mb-1.5 text-[11px] font-semibold text-foreground">
        {t('situation.legend.affectedArea')}
      </p>

      <ul className="space-y-1.5">
        {legendColors.map((item) => (
          <li key={item.id} className="flex items-center gap-2 text-foreground">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {t(item.labelKey)}
          </li>
        ))}
      </ul>

      <ul className="mt-2 space-y-1.5 border-t border-border pt-2">
        <li className="flex items-center gap-2 text-foreground">
          <span
            aria-hidden="true"
            className="size-2 rounded-full ring-2 ring-border"
            style={{ backgroundColor: statusColors.sos }}
          />
          {t('situation.legend.sos')}
        </li>
      </ul>
    </div>
  )
}
