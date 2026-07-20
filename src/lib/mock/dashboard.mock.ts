import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type EsimPlanType = 'local' | 'regional' | 'global'
export type EsimLifecycleState =
  'activated' | 'assigned' | 'expired' | 'suspended'
export type OrderStatus = 'confirmed' | 'pending' | 'failed' | 'refunded'
export type OrderPaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded'
export type OrderType = 'new' | 'renewal' | 'topup'
export type NotificationType =
  'order_confirmed' | 'esim_activated' | 'low_data_warning' | 'expiry_reminder'
export type NotificationChannel = 'email' | 'in_app' | 'both'
export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed'
export type TicketPriority = 'low' | 'normal' | 'high' | 'urgent'
export type TicketSender = 'customer' | 'agent'
export type UsageSource = 'scheduler' | 'manual' | 'webhook'

export interface DashboardStats {
  activeEsims: number
  totalOrders: number
  unreadNotifications: number
  openTickets: number
}

export interface MockEsimUsageSnapshot {
  id: number
  recorded_at: string
  data_used_mb: number
  data_remaining_mb: number
  source: UsageSource
}

export interface MockEsimRenewalEntry {
  id: number
  created_at: string
  type: OrderType
  plan_name: string
  amount: string
  currency: string
  status: OrderStatus
}

export interface MockEsim {
  id: number
  iccid: string
  plan_name: string
  plan_type: EsimPlanType
  flag_url: string
  region_name: string | null
  data_mb: number
  data_used_mb: number
  data_remaining_mb: number
  lifecycle_state: EsimLifecycleState
  activated_at: string | null
  expires_at: string | null
  installation_instructions: string[]
  apple_install_url: string
  qr_code_url: string
  usage_history: MockEsimUsageSnapshot[]
  renewal_history: MockEsimRenewalEntry[]
}

export interface MockOrderTimelineStep {
  id: number
  label: string
  timestamp: string
  completed: boolean
}

export interface MockOrder {
  id: number
  plan_name: string
  order_type: OrderType
  amount: string
  currency: string
  status: OrderStatus
  payment_status: OrderPaymentStatus
  created_at: string
  plan_data_label: string
  validity_label: string
  invoice_number: string
  subtotal: string
  tax_amount: string
  total_amount: string
  invoice_pdf_url: string | null
  esim_id: number | null
  timeline: MockOrderTimelineStep[]
}

export interface MockNotification {
  id: number
  type: NotificationType
  channel: NotificationChannel
  subject: string
  body: string
  is_read: boolean
  sent_at: string
}

export interface MockSupportMessage {
  id: number
  sender: TicketSender
  sender_name: string
  body: string
  is_internal: boolean
  created_at: string
}

export interface MockTicket {
  id: number
  subject: string
  status: TicketStatus
  priority: TicketPriority
  created_at: string
  resolved_at: string | null
  related_esim_id: number | null
  messages: MockSupportMessage[]
}

export interface MockInvoice {
  id: number
  invoice_number: string
  order_id: number
  total_amount: string
  currency: string
  pdf_url: string | null
  issued_at: string
}

export interface MockProfile {
  first_name: string
  last_name: string
  email: string
  phone: string
  locale: 'en' | 'ar'
  avatar_url: string | null
}

export interface MockSession {
  id: number
  device: string
  ip_address: string
  last_active_label: string
  is_current: boolean
}

export const mockCurrentUser: MockProfile = {
  first_name: 'Sara',
  last_name: 'Ahmed',
  email: 'sara.ahmed@email.com',
  phone: '+971-50-123-4567',
  locale: 'en',
  avatar_url: null,
}

export const mockStats: DashboardStats = {
  activeEsims: 2,
  totalOrders: 5,
  unreadNotifications: 3,
  openTickets: 1,
}

export const mockEsims: MockEsim[] = [
  {
    id: 1,
    iccid: '8988228066202891234',
    plan_name: '5GB Europe 30 Days',
    plan_type: 'regional',
    flag_url: 'https://flagcdn.com/w80/eu.png',
    region_name: 'Europe',
    data_mb: 5120,
    data_used_mb: 2980,
    data_remaining_mb: 2140,
    lifecycle_state: 'activated',
    activated_at: '2026-05-01T10:00:00Z',
    expires_at: '2026-06-01T10:00:00Z',
    installation_instructions: [
      'Open Settings and choose Mobile Data.',
      'Tap Add eSIM, then scan the QR code shown below.',
      'Label the line as mojoSim and keep data roaming enabled while traveling.',
    ],
    apple_install_url: '#',
    qr_code_url:
      'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=LPA:1$test$TESTCODE',
    usage_history: [
      {
        id: 1,
        recorded_at: '2026-05-08T10:00:00Z',
        data_used_mb: 2980,
        data_remaining_mb: 2140,
        source: 'scheduler',
      },
      {
        id: 2,
        recorded_at: '2026-05-07T10:00:00Z',
        data_used_mb: 1500,
        data_remaining_mb: 3620,
        source: 'scheduler',
      },
    ],
    renewal_history: [
      {
        id: 1,
        created_at: '2026-05-01T09:30:00Z',
        type: 'renewal',
        plan_name: '5GB Europe 30 Days',
        amount: '19.99',
        currency: 'USD',
        status: 'confirmed',
      },
    ],
  },
  {
    id: 2,
    iccid: '8988228066202891235',
    plan_name: '1GB United States 7 Days',
    plan_type: 'local',
    flag_url: 'https://flagcdn.com/w80/us.png',
    region_name: null,
    data_mb: 1024,
    data_used_mb: 900,
    data_remaining_mb: 124,
    lifecycle_state: 'activated',
    activated_at: '2026-05-07T10:00:00Z',
    expires_at: '2026-05-14T10:00:00Z',
    installation_instructions: [
      'Open Cellular settings on your iPhone.',
      'Scan the QR code from another device or printout.',
      'Allow the line to remain active for data usage when you arrive.',
    ],
    apple_install_url: '#',
    qr_code_url:
      'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=LPA:1$test$TESTCODE',
    usage_history: [
      {
        id: 1,
        recorded_at: '2026-05-10T12:00:00Z',
        data_used_mb: 900,
        data_remaining_mb: 124,
        source: 'manual',
      },
      {
        id: 2,
        recorded_at: '2026-05-09T08:00:00Z',
        data_used_mb: 640,
        data_remaining_mb: 384,
        source: 'scheduler',
      },
    ],
    renewal_history: [],
  },
  {
    id: 3,
    iccid: '8988228066202891236',
    plan_name: '10GB Global 30 Days',
    plan_type: 'global',
    flag_url: 'https://flagcdn.com/w80/un.png',
    region_name: 'Global',
    data_mb: 10240,
    data_used_mb: 0,
    data_remaining_mb: 10240,
    lifecycle_state: 'assigned',
    activated_at: null,
    expires_at: null,
    installation_instructions: [
      'Install this eSIM before departure to save time at the airport.',
      'After scanning, keep the line disabled until you are ready to use it.',
      'Follow the on-screen prompts and keep the QR code safe.',
    ],
    apple_install_url: '#',
    qr_code_url:
      'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=LPA:1$test$TESTCODE',
    usage_history: [],
    renewal_history: [],
  },
  {
    id: 4,
    iccid: '8988228066202891237',
    plan_name: '3GB Asia 15 Days',
    plan_type: 'regional',
    flag_url: 'https://flagcdn.com/w80/jp.png',
    region_name: 'Asia',
    data_mb: 3072,
    data_used_mb: 3072,
    data_remaining_mb: 0,
    lifecycle_state: 'expired',
    activated_at: '2026-03-01T10:00:00Z',
    expires_at: '2026-03-16T10:00:00Z',
    installation_instructions: [
      'This line has already expired.',
      'You can renew or buy a new Asia plan to stay connected.',
    ],
    apple_install_url: '#',
    qr_code_url:
      'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=LPA:1$test$TESTCODE',
    usage_history: [
      {
        id: 1,
        recorded_at: '2026-03-16T08:00:00Z',
        data_used_mb: 3072,
        data_remaining_mb: 0,
        source: 'scheduler',
      },
    ],
    renewal_history: [
      {
        id: 1,
        created_at: '2026-02-15T09:00:00Z',
        type: 'topup',
        plan_name: '3GB Asia 15 Days',
        amount: '10.00',
        currency: 'USD',
        status: 'refunded',
      },
    ],
  },
  {
    id: 5,
    iccid: '8988228066202891238',
    plan_name: '2GB UAE 7 Days',
    plan_type: 'local',
    flag_url: 'https://flagcdn.com/w80/ae.png',
    region_name: null,
    data_mb: 2048,
    data_used_mb: 512,
    data_remaining_mb: 1536,
    lifecycle_state: 'suspended',
    activated_at: '2026-05-02T10:00:00Z',
    expires_at: '2026-05-18T10:00:00Z',
    installation_instructions: [
      'This line is suspended temporarily.',
      'Contact support if you believe the suspension is unexpected.',
    ],
    apple_install_url: '#',
    qr_code_url:
      'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=LPA:1$test$TESTCODE',
    usage_history: [
      {
        id: 1,
        recorded_at: '2026-05-04T10:00:00Z',
        data_used_mb: 512,
        data_remaining_mb: 1536,
        source: 'webhook',
      },
    ],
    renewal_history: [],
  },
]

export const mockOrders: MockOrder[] = [
  {
    id: 1,
    plan_name: '5GB Europe 30 Days',
    order_type: 'new',
    amount: '19.99',
    currency: 'USD',
    status: 'confirmed',
    payment_status: 'paid',
    created_at: '2026-05-01T09:30:00Z',
    plan_data_label: '5 GB',
    validity_label: '30 days',
    invoice_number: 'INV-2026-00001',
    subtotal: '19.99',
    tax_amount: '0.00',
    total_amount: '19.99',
    invoice_pdf_url: 'https://example.com/invoices/INV-2026-00001.pdf',
    esim_id: 1,
    timeline: [
      {
        id: 1,
        label: 'Order placed',
        timestamp: '2026-05-01T09:30:00Z',
        completed: true,
      },
      {
        id: 2,
        label: 'Payment confirmed',
        timestamp: '2026-05-01T09:31:00Z',
        completed: true,
      },
      {
        id: 3,
        label: 'eSIM provisioned',
        timestamp: '2026-05-01T09:32:00Z',
        completed: true,
      },
      {
        id: 4,
        label: 'eSIM activated',
        timestamp: '2026-05-03T14:22:00Z',
        completed: true,
      },
    ],
  },
  {
    id: 2,
    plan_name: '1GB United States 7 Days',
    order_type: 'new',
    amount: '9.99',
    currency: 'USD',
    status: 'confirmed',
    payment_status: 'paid',
    created_at: '2026-05-07T09:30:00Z',
    plan_data_label: '1 GB',
    validity_label: '7 days',
    invoice_number: 'INV-2026-00002',
    subtotal: '9.99',
    tax_amount: '0.00',
    total_amount: '9.99',
    invoice_pdf_url: null,
    esim_id: 2,
    timeline: [
      {
        id: 1,
        label: 'Order placed',
        timestamp: '2026-05-07T09:30:00Z',
        completed: true,
      },
      {
        id: 2,
        label: 'Payment confirmed',
        timestamp: '2026-05-07T09:31:00Z',
        completed: true,
      },
      {
        id: 3,
        label: 'eSIM provisioned',
        timestamp: '2026-05-07T09:32:00Z',
        completed: true,
      },
      {
        id: 4,
        label: 'eSIM activated',
        timestamp: '2026-05-08T08:12:00Z',
        completed: true,
      },
    ],
  },
  {
    id: 3,
    plan_name: '10GB Global 30 Days',
    order_type: 'new',
    amount: '34.99',
    currency: 'USD',
    status: 'pending',
    payment_status: 'pending',
    created_at: '2026-05-09T09:30:00Z',
    plan_data_label: '10 GB',
    validity_label: '30 days',
    invoice_number: 'INV-2026-00003',
    subtotal: '34.99',
    tax_amount: '0.00',
    total_amount: '34.99',
    invoice_pdf_url: null,
    esim_id: 3,
    timeline: [
      {
        id: 1,
        label: 'Order placed',
        timestamp: '2026-05-09T09:30:00Z',
        completed: true,
      },
      {
        id: 2,
        label: 'Payment pending',
        timestamp: '2026-05-09T09:31:00Z',
        completed: true,
      },
      {
        id: 3,
        label: 'Provisioning queued',
        timestamp: '2026-05-09T09:33:00Z',
        completed: false,
      },
      {
        id: 4,
        label: 'Activation pending',
        timestamp: '2026-05-09T09:33:00Z',
        completed: false,
      },
    ],
  },
  {
    id: 4,
    plan_name: '5GB Europe 30 Days',
    order_type: 'renewal',
    amount: '19.99',
    currency: 'USD',
    status: 'confirmed',
    payment_status: 'paid',
    created_at: '2026-03-01T09:30:00Z',
    plan_data_label: '5 GB',
    validity_label: '30 days',
    invoice_number: 'INV-2026-00004',
    subtotal: '19.99',
    tax_amount: '0.00',
    total_amount: '19.99',
    invoice_pdf_url: 'https://example.com/invoices/INV-2026-00004.pdf',
    esim_id: 1,
    timeline: [
      {
        id: 1,
        label: 'Order placed',
        timestamp: '2026-03-01T09:30:00Z',
        completed: true,
      },
      {
        id: 2,
        label: 'Payment confirmed',
        timestamp: '2026-03-01T09:31:00Z',
        completed: true,
      },
      {
        id: 3,
        label: 'Renewal confirmed',
        timestamp: '2026-03-01T09:32:00Z',
        completed: true,
      },
      {
        id: 4,
        label: 'Line reactivated',
        timestamp: '2026-03-01T10:00:00Z',
        completed: true,
      },
    ],
  },
  {
    id: 5,
    plan_name: '3GB Asia 15 Days',
    order_type: 'topup',
    amount: '10.00',
    currency: 'USD',
    status: 'refunded',
    payment_status: 'refunded',
    created_at: '2026-02-15T09:30:00Z',
    plan_data_label: '3 GB',
    validity_label: '15 days',
    invoice_number: 'INV-2026-00005',
    subtotal: '10.00',
    tax_amount: '0.00',
    total_amount: '10.00',
    invoice_pdf_url: null,
    esim_id: 4,
    timeline: [
      {
        id: 1,
        label: 'Order placed',
        timestamp: '2026-02-15T09:30:00Z',
        completed: true,
      },
      {
        id: 2,
        label: 'Payment confirmed',
        timestamp: '2026-02-15T09:31:00Z',
        completed: true,
      },
      {
        id: 3,
        label: 'Refund initiated',
        timestamp: '2026-02-15T10:10:00Z',
        completed: true,
      },
      {
        id: 4,
        label: 'Refund completed',
        timestamp: '2026-02-15T11:00:00Z',
        completed: true,
      },
    ],
  },
]

export const mockNotifications: MockNotification[] = [
  {
    id: 1,
    type: 'order_confirmed',
    channel: 'both',
    subject: 'Your mojoSim order is confirmed!',
    body: 'Your 5GB Europe 30 Days plan is confirmed. Your eSIM is being prepared.',
    is_read: false,
    sent_at: '2026-05-10T09:31:00Z',
  },
  {
    id: 2,
    type: 'esim_activated',
    channel: 'in_app',
    subject: 'Your eSIM is now active!',
    body: 'Your eSIM has been activated on the network. Enjoy your data!',
    is_read: false,
    sent_at: '2026-05-10T14:22:00Z',
  },
  {
    id: 3,
    type: 'low_data_warning',
    channel: 'both',
    subject: 'Low data warning',
    body: 'You have less than 500MB remaining on your 1GB United States plan.',
    is_read: false,
    sent_at: '2026-05-11T08:00:00Z',
  },
  {
    id: 4,
    type: 'order_confirmed',
    channel: 'both',
    subject: 'Your mojoSim order is confirmed!',
    body: 'Your 1GB United States 7 Days plan is confirmed.',
    is_read: true,
    sent_at: '2026-05-07T09:31:00Z',
  },
  {
    id: 5,
    type: 'expiry_reminder',
    channel: 'email',
    subject: 'Your eSIM expires in 3 days',
    body: 'Your 1GB United States plan expires on May 14. Renew now to stay connected.',
    is_read: true,
    sent_at: '2026-05-09T09:00:00Z',
  },
]

export const mockTickets: MockTicket[] = [
  {
    id: 1,
    subject: 'eSIM disconnected mid-call in Berlin',
    status: 'in_progress',
    priority: 'high',
    created_at: '2026-05-08T13:10:00Z',
    resolved_at: null,
    related_esim_id: 1,
    messages: [
      {
        id: 1,
        sender: 'customer',
        sender_name: 'Sara Ahmed',
        body: 'Hello, my eSIM keeps disconnecting during calls.',
        is_internal: false,
        created_at: '2026-05-08T13:10:00Z',
      },
      {
        id: 2,
        sender: 'agent',
        sender_name: 'Support Team',
        body: 'Hi Sara! Sorry to hear that. Can you try toggling airplane mode?',
        is_internal: false,
        created_at: '2026-05-08T13:25:00Z',
      },
      {
        id: 3,
        sender: 'agent',
        sender_name: 'Support Team',
        body: 'Network logs showed brief congestion on the local partner network.',
        is_internal: true,
        created_at: '2026-05-08T13:30:00Z',
      },
      {
        id: 4,
        sender: 'customer',
        sender_name: 'Sara Ahmed',
        body: 'That worked! Connection is back. Thank you!',
        is_internal: false,
        created_at: '2026-05-08T16:40:00Z',
      },
    ],
  },
  {
    id: 2,
    subject: 'Cannot install QR code on iPhone',
    status: 'open',
    priority: 'normal',
    created_at: '2026-05-07T10:00:00Z',
    resolved_at: null,
    related_esim_id: 3,
    messages: [
      {
        id: 1,
        sender: 'customer',
        sender_name: 'Sara Ahmed',
        body: 'The camera is not recognizing the QR code from my laptop screen.',
        is_internal: false,
        created_at: '2026-05-07T10:00:00Z',
      },
    ],
  },
  {
    id: 3,
    subject: 'Request refund for order #5',
    status: 'resolved',
    priority: 'normal',
    created_at: '2026-03-15T09:00:00Z',
    resolved_at: '2026-03-16T11:45:00Z',
    related_esim_id: 4,
    messages: [
      {
        id: 1,
        sender: 'customer',
        sender_name: 'Sara Ahmed',
        body: 'Please help with the refund for my Asia top-up.',
        is_internal: false,
        created_at: '2026-03-15T09:00:00Z',
      },
      {
        id: 2,
        sender: 'agent',
        sender_name: 'Support Team',
        body: 'Your refund has been processed. It should reflect within 5 business days.',
        is_internal: false,
        created_at: '2026-03-16T11:45:00Z',
      },
    ],
  },
]

export const mockInvoices: MockInvoice[] = [
  {
    id: 1,
    invoice_number: 'INV-2026-00001',
    order_id: 1,
    total_amount: '19.99',
    currency: 'USD',
    pdf_url: 'https://example.com/invoices/INV-2026-00001.pdf',
    issued_at: '2026-05-01T09:31:00Z',
  },
  {
    id: 2,
    invoice_number: 'INV-2026-00002',
    order_id: 2,
    total_amount: '9.99',
    currency: 'USD',
    pdf_url: null,
    issued_at: '2026-05-07T09:31:00Z',
  },
]

export const mockSessions: MockSession[] = [
  {
    id: 1,
    device: 'iPhone Safari',
    ip_address: '185.220.101.45',
    last_active_label: '2 hours ago',
    is_current: true,
  },
  {
    id: 2,
    device: 'Chrome Mac',
    ip_address: '192.168.1.1',
    last_active_label: 'Yesterday',
    is_current: false,
  },
]

export const profileLocaleOptions = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'Arabic' },
] as const

export const ticketPriorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
] as const

export function getUnreadNotificationCount(): number {
  return mockNotifications.filter(notification => !notification.is_read).length
}

export function getEsimById(id: number): MockEsim | undefined {
  return mockEsims.find(esim => esim.id === id)
}

export function getOrderById(id: number): MockOrder | undefined {
  return mockOrders.find(order => order.id === id)
}

export function getTicketById(id: number): MockTicket | undefined {
  return mockTickets.find(ticket => ticket.id === id)
}

export function getInvoiceByOrderId(orderId: number): MockInvoice | undefined {
  return mockInvoices.find(invoice => invoice.order_id === orderId)
}

export function formatCurrency(amount: string, currency: string): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(Number(amount))
}

export function formatDate(value: string | null): string {
  if (!value) return 'Not available'
  return dayjs(value).format('MMM DD, YYYY')
}

export function formatDateTime(value: string | null): string {
  if (!value) return 'Not available'
  return dayjs(value).format('MMM DD, YYYY HH:mm')
}

export function formatRelativeTime(value: string): string {
  return dayjs(value).fromNow()
}

export function formatDataAmount(valueMb: number): string {
  if (valueMb >= 1024) {
    const valueGb = valueMb / 1024
    return `${valueGb % 1 === 0 ? valueGb.toFixed(0) : valueGb.toFixed(1)} GB`
  }

  return `${valueMb} MB`
}

export function getUsagePercentage(usedMb: number, totalMb: number): number {
  if (totalMb <= 0) return 0
  return Math.min(100, Math.max(0, Math.round((usedMb / totalMb) * 100)))
}

export function getDaysUntil(dateValue: string | null): number | null {
  if (!dateValue) return null
  return dayjs(dateValue).startOf('day').diff(dayjs().startOf('day'), 'day')
}

export function canTopUpEsim(esim: MockEsim): boolean {
  return esim.lifecycle_state === 'activated'
}

export function canRenewEsim(esim: MockEsim): boolean {
  return esim.lifecycle_state === 'expired'
}
