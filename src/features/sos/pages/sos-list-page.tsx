import { useTranslation } from 'react-i18next'
import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'

export function SosListPage() {
  const { t } = useTranslation()
  const { language } = useLanguage()

  return (
    <section className="flex flex-col gap-4">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'sos.list.title' },
        ]}
      />

      <header>
        <h1 className="text-2xl font-semibold">{t('sos.list.title')}</h1>
      </header>
    </section>
  )
}
