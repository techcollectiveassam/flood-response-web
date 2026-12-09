import { ChevronRight, Map } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'

export function SosRegionalSituationMobile() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <Link
      to={buildLocalizedPath(language, '/situation')}
      className="group flex min-h-[76px] items-center gap-3.5 rounded-xl border border-primary-hover/50 bg-primary p-4 text-primary-foreground shadow-sm transition-all hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 motion-safe:active:scale-[0.99]"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-foreground/10">
        <Map className="size-6" aria-hidden="true" />
      </span>

      <span className="min-w-0 flex-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary-foreground">
          <span className="relative flex size-1.5" aria-hidden="true">
            <span className="absolute inline-flex size-full rounded-full bg-primary-foreground/60 motion-safe:animate-ping" />
            <span className="relative inline-flex size-1.5 rounded-full bg-primary-foreground" />
          </span>
          {t('home.situation.live')}
        </span>
        <span className="mt-1 line-clamp-2 block text-base font-extrabold leading-tight tracking-tight">
          {t('home.situation.map.title')}
        </span>
      </span>

      <ChevronRight
        className="size-5 shrink-0 text-primary-foreground/80"
        aria-hidden="true"
      />
    </Link>
  )
}
