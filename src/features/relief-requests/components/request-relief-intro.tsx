import { ArrowLeft } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'

export function RequestReliefIntro() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <header className="space-y-2">
      <Link
        to={buildLocalizedPath(language, '/')}
        className="-ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-xs font-semibold text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {t('reliefRequest.back')}
      </Link>

      <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-primary">
        {t('reliefRequest.intro.overline')}
      </p>

      <h1 className="text-2xl font-bold tracking-tight text-foreground">
        {t('reliefRequest.intro.title')}
      </h1>

      <p className="text-sm leading-snug text-muted-foreground">
        {t('reliefRequest.intro.description')}
      </p>
    </header>
  )
}
