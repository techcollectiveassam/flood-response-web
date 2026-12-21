import { useTranslation } from 'react-i18next'

export function LiveBadge() {
  const { t } = useTranslation()

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-bold uppercase leading-none text-blue-700">
      <span
        className="size-1.5 rounded-full bg-emerald-600 motion-safe:animate-pulse"
        aria-hidden="true"
      />
      {t('header.live')}
    </span>
  )
}
