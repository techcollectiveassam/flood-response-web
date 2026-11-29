import { SituationMap } from '../components/situation-map'
import { situationFeedFixture } from '../mocks/fixtures/situation-feed'

export function SituationPage() {
  return <SituationMap feed={situationFeedFixture} />
}
