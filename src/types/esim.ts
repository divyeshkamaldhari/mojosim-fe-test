export type EsimUsage = {
  data_used_mb: number
  data_remaining_mb: number
  is_unlimited: boolean
  recorded_at: string
}

export type EsimUsageRecord = {
  id: number
  data_used_mb: number
  data_remaining_mb: number
  is_unlimited: boolean
  source: string
  recorded_at: string
}

export type EsimRenewalHistoryRow = {
  id: number
  renewal_type: 'renewal' | 'topup'
  status: 'pending' | 'confirmed' | 'failed'
  previous_expires_at: string | null
  new_expires_at: string | null
  order: {
    id: number
    amount: string
    status: string
  }
  created_at: string
}

export type Esim = {
  id: number
  iccid: string | null
  plan_name: string
  plan_type: 'local' | 'regional' | 'global'
  flag_url: string | null
  region_name: string | null
  data_mb: number
  data_label: string | null
  validity_days: number
  lifecycle_state:
    | 'created'
    | 'assigned'
    | 'activated'
    | 'suspended'
    | 'expired'
    | 'deactivated'
  activated_at: string | null
  expires_at: string | null
  install_instructions: string | null
  latest_usage: EsimUsage | null
  order_id: number
  created_at: string
}

export type EsimLifecycleCounts = {
  all: number
  created: number
  assigned: number
  activated: number
  suspended: number
  expired: number
  deactivated: number
}

export type EsimsQuery = {
  lifecycle_state?: Esim['lifecycle_state']
  search?: string
  page?: number
  limit?: number
}

export type EsimsListResult = {
  items: Esim[]
  meta: {
    page: number
    limit: number
    total: number
    counts: EsimLifecycleCounts
  }
}

export type EsimQrPayload = {
  qr_payload: string
  direct_apple_installation_url: string | null
  install_instructions: string
}
