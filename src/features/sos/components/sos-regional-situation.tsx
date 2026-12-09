import { useId } from 'react'
import { Map } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'

export function SosRegionalSituation() {
  const { t } = useTranslation()
  const { language } = useLanguage()
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="rounded-2xl border border-border-subtle bg-card p-6 xl:p-7"
    >
      <div className="flex flex-col gap-4 border-b border-border-subtle pb-6 xl:flex-row xl:items-center xl:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="relative flex size-3" aria-hidden="true">
              <span className="absolute inline-flex size-full rounded-full bg-primary/40 motion-safe:animate-ping" />
              <span className="relative inline-flex size-3 rounded-full bg-primary" />
            </span>
            <h2 id={titleId} className="text-xl font-bold text-foreground">
              {t('home.situation.title')}
            </h2>
            <span className="inline-flex items-center rounded-full border border-info/25 bg-info-soft px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-info">
              {t('home.situation.live')}
            </span>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            {t('home.situation.description')}
          </p>
        </div>
      </div>

      <div className="pt-5">
        <Link
          to={buildLocalizedPath(language, '/situation')}
          className="group flex w-full flex-col items-center justify-center gap-4 rounded-2xl border border-primary-hover/50 bg-primary px-6 py-6 text-primary-foreground shadow-sm transition-all hover:bg-primary-hover hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/30 md:flex-row"
        >
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-foreground/10 transition-transform group-hover:scale-105">
            <Map className="size-7" aria-hidden="true" />
          </span>

          <span className="flex flex-col items-center text-center">
            <span className="flex flex-wrap items-center justify-center gap-2.5">
              <span className="text-xl font-extrabold tracking-tight md:text-2xl">
                {t('home.situation.map.title')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-success px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-primary-foreground shadow-sm">
                <span
                  className="size-2 rounded-full bg-primary-foreground motion-safe:animate-ping"
                  aria-hidden="true"
                />
                {t('home.situation.map.live')}
              </span>
            </span>
            <span className="mt-1.5 text-sm font-medium text-primary-foreground/85">
              {t('home.situation.map.subtitle')}
            </span>
          </span>
        </Link>
      </div>
    </section>
  )
}
