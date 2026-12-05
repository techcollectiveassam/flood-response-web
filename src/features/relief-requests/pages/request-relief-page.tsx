import { DeliveryPointCard } from '../components/delivery-point-card'
import { FulfillmentCard } from '../components/fulfillment-card'
import { NeedCategoryGrid } from '../components/need-category-grid'
import { NeedDetailsCard } from '../components/need-details-card'
import { RequestReliefIntro } from '../components/request-relief-intro'
import { ReliefRequestDraftProvider } from '../contexts/relief-request-draft-provider'

export function RequestReliefPage() {
  return (
    <ReliefRequestDraftProvider>
      <div className="flex flex-col gap-5">
        <RequestReliefIntro />
        <NeedCategoryGrid />
        <NeedDetailsCard />
        <DeliveryPointCard />
        <FulfillmentCard />
      </div>
    </ReliefRequestDraftProvider>
  )
}
