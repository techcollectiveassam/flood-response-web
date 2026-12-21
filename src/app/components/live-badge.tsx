import { useTranslation } from 'react-i18next'

export function LiveBadge() {
  const { t } = useTranslation()

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-primary-foreground px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-primary">
      <span
        className="size-1.5 rounded-full bg-success motion-safe:animate-pulse"
        aria-hidden="true"
      />
      {t('header.live')}
    </span>
  )
}
