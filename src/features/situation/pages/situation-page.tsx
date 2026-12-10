import { Breadcrumb } from '@/components/breadcrumb'
import { useLanguage } from '@/hooks/use-language'
import { buildLocalizedPath } from '@/lib/i18n/locale-segment'
import { SituationDemoNotice } from '../components/situation-demo-notice'
import { SituationMap } from '../components/situation-map'
import { situationFeedFixture } from '../mocks/fixtures/situation-feed'

export function SituationPage() {
  const { language } = useLanguage()

  return (
    <div className="space-y-3">
      <Breadcrumb
        items={[
          {
            labelKey: 'affectedArea.breadcrumb.home',
            to: buildLocalizedPath(language, '/'),
          },
          { labelKey: 'home.situation.title' },
        ]}
      />

      <SituationDemoNotice />
      <SituationMap feed={situationFeedFixture} />
    </div>
  )
}
