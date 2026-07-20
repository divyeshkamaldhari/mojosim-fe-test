'use client'

import DestinationCoverageModal from '@/components/destinations/DestinationCoverageModal'
import type { CartItem } from '@/types/cart'

type CoverageModalProps = Readonly<{
  open: boolean
  onClose: () => void
  item: CartItem | null
}>

export default function CoverageModal({
  open,
  onClose,
  item,
}: CoverageModalProps) {
  const plan =
    item !== null
      ? {
          id: item.plan_id,
          name: item.plan_name,
        }
      : null

  return <DestinationCoverageModal open={open} onClose={onClose} plan={plan} />
}
