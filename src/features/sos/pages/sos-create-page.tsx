import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { SosQuickActions } from '../components/sos-quick-actions'

export function SosCreatePage() {
  const { language } = useLanguage()

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'sos.create.title' },
        ]}
      />

      <SosQuickActions />
    </div>
  )
}
