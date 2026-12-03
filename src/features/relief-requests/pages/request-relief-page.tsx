import { NeedCategoryGrid } from '../components/need-category-grid'
import { RequestReliefIntro } from '../components/request-relief-intro'
import { ReliefRequestDraftProvider } from '../contexts/relief-request-draft-provider'

export function RequestReliefPage() {
  return (
    <ReliefRequestDraftProvider>
      <div className="flex flex-col gap-5">
        <RequestReliefIntro />
        <NeedCategoryGrid />
      </div>
    </ReliefRequestDraftProvider>
  )
}
