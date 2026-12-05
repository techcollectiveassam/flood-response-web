import { Check } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { TranslationKey } from '@/lib/i18n/catalog'
import { cn } from '@/lib/utils'
import type { ReliefNeedCategory } from '../types/relief-request-draft'

type NeedCategoryOptionProps = {
  value: ReliefNeedCategory
  icon: LucideIcon
  iconClassName: string
  titleKey: TranslationKey
  descriptionKey: TranslationKey
  checked: boolean
  invalid?: boolean
  onSelect: (value: ReliefNeedCategory) => void
}

export function NeedCategoryOption({
  value,
  icon: Icon,
  iconClassName,
  titleKey,
  descriptionKey,
  checked,
  invalid = false,
  onSelect,
}: NeedCategoryOptionProps) {
  const { t } = useTranslation()

  return (
    <label
      className={cn(
        'relative flex min-h-[6.5rem] cursor-pointer flex-col items-center justify-center rounded-xl border-2 px-2 py-2.5 text-center transition-colors focus-within:outline-none focus-within:ring-2 focus-within:ring-ring/50 has-disabled:cursor-not-allowed has-disabled:opacity-60',
        checked
          ? 'border-primary bg-primary-soft/50'
          : invalid
            ? 'border-destructive bg-card hover:border-destructive'
            : 'border-border-subtle bg-card hover:border-border',
      )}
    >
      <input
        type="radio"
        name="relief-need-category"
        value={value}
        checked={checked}
        onChange={() => onSelect(value)}
        aria-invalid={invalid || undefined}
        className="sr-only"
      />

      {checked && (
        <span
          className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground"
          aria-hidden="true"
        >
          <Check className="size-3" strokeWidth={3} />
        </span>
      )}

      <span
        className={cn(
          'flex size-8 items-center justify-center rounded-lg',
          iconClassName,
        )}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>

      <span className="mt-1.5 block text-[11px] font-bold uppercase leading-tight tracking-[0.06em] text-foreground">
        {t(titleKey)}
      </span>
      <span className="mt-0.5 block text-[10px] font-medium leading-tight text-muted-foreground">
        {t(descriptionKey)}
      </span>
    </label>
  )
}
