import { SituationDemoNotice } from '../components/situation-demo-notice'
import { SituationMap } from '../components/situation-map'
import { situationFeedFixture } from '../mocks/fixtures/situation-feed'

export function SituationPage() {
  return (
    <div className="space-y-3">
      <SituationDemoNotice />
      <SituationMap feed={situationFeedFixture} />
    </div>
  )
}
