import {
  BookOpen,
  Cross,
  Droplets,
  House,
  Sailboat,
  ShoppingBasket,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { useReliefRequestDraft } from '../contexts/relief-request-draft-context'
import type { ReliefNeedCategory } from '../types/relief-request-draft'
import { NeedCategoryOption } from './need-category-option'

type NeedCategoryGridProps = {
  errorKey?: TranslationKey | null
}

type NeedCategoryOptionConfig = {
  value: ReliefNeedCategory
  icon: LucideIcon
  iconClassName: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
}

const needCategoryOptions: NeedCategoryOptionConfig[] = [
  {
    value: 'food',
    icon: BookOpen,
    iconClassName: 'bg-primary-soft text-primary',
    titleKey: 'reliefRequest.category.food.title',
    descriptionKey: 'reliefRequest.category.food.description',
  },
  {
    value: 'water',
    icon: Droplets,
    iconClassName: 'bg-info-soft text-info',
    titleKey: 'reliefRequest.category.water.title',
    descriptionKey: 'reliefRequest.category.water.description',
  },
  {
    value: 'medical',
    icon: Cross,
    iconClassName: 'bg-destructive-soft text-destructive',
    titleKey: 'reliefRequest.category.medical.title',
    descriptionKey: 'reliefRequest.category.medical.description',
  },
  {
    value: 'shelter',
    icon: House,
    iconClassName: 'bg-warning-soft text-warning',
    titleKey: 'reliefRequest.category.shelter.title',
    descriptionKey: 'reliefRequest.category.shelter.description',
  },
  {
    value: 'boat',
    icon: Sailboat,
    iconClassName: 'bg-primary-soft text-primary',
    titleKey: 'reliefRequest.category.boat.title',
    descriptionKey: 'reliefRequest.category.boat.description',
  },
  {
    value: 'other',
    icon: ShoppingBasket,
    iconClassName: 'bg-muted text-muted-foreground',
    titleKey: 'reliefRequest.category.other.title',
    descriptionKey: 'reliefRequest.category.other.description',
  },
]

export function NeedCategoryGrid({ errorKey }: NeedCategoryGridProps) {
  const { t } = useTranslation()
  const { draft, selectCategory } = useReliefRequestDraft()
  const headingId = useId()
  const hintId = useId()
  const errorId = useId()

  return (
    <section aria-labelledby={headingId} className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2
          id={headingId}
          className="text-xs font-bold uppercase tracking-[0.1em] text-muted-foreground"
        >
          {t('reliefRequest.category.heading')}
        </h2>
        <p id={hintId} className="text-[11px] text-muted-foreground">
          {t('reliefRequest.category.hint')}
        </p>
      </div>

      <fieldset
        role="radiogroup"
        aria-labelledby={headingId}
        aria-describedby={errorKey ? `${hintId} ${errorId}` : hintId}
        aria-required="true"
        aria-invalid={errorKey ? true : undefined}
        className="grid grid-cols-3 gap-2"
      >
        {needCategoryOptions.map((option) => (
          <NeedCategoryOption
            key={option.value}
            value={option.value}
            icon={option.icon}
            iconClassName={option.iconClassName}
            titleKey={option.titleKey}
            descriptionKey={option.descriptionKey}
            checked={draft.category === option.value}
            invalid={Boolean(errorKey)}
            onSelect={selectCategory}
          />
        ))}
      </fieldset>

      {errorKey && (
        <p
          id={errorId}
          role="alert"
          className="text-xs font-semibold text-destructive"
        >
          {t(errorKey)}
        </p>
      )}
    </section>
  )
}
