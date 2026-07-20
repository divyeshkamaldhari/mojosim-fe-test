'use client'

import type { Order } from '@/types/order'
import {
  formatCurrency,
  getOrderPlanName,
  getOrderTypeLabel,
} from '@/utils/dashboard'
import { Link } from '@/i18n/routing'
import {
  Box,
  Card,
  CardContent,
  Divider,
  Stack,
  Typography,
} from '@mui/material'

type CheckoutPendingOrderSummaryProps = Readonly<{
  order: Order
}>

export default function CheckoutPendingOrderSummary({
  order,
}: CheckoutPendingOrderSummaryProps) {
  return (
    <Card
      sx={{
        position: { lg: 'sticky' },
        top: { lg: 32 },
        borderRadius: 3,
        border: '1px solid rgba(15, 23, 42, 0.08)',
        boxShadow: 'none',
        bgcolor: '#FFFFFF',
      }}
    >
      <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
        <Stack spacing={2.5}>
          <Stack
            direction='row'
            justifyContent='space-between'
            alignItems='flex-start'
            spacing={1.5}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant='subtitle1' fontWeight={800}>
                {getOrderPlanName(order)}
              </Typography>
              <Typography
                variant='body2'
                color='text.secondary'
                sx={{ mt: 0.25 }}
              >
                {getOrderTypeLabel(order.order_type)} · Order #{order.id}
              </Typography>
            </Box>
            <Typography
              variant='subtitle1'
              fontWeight={700}
              sx={{ flexShrink: 0 }}
            >
              {formatCurrency(order.amount, order.currency)}
            </Typography>
          </Stack>

          <Divider />

          <Stack
            direction='row'
            justifyContent='space-between'
            alignItems='baseline'
          >
            <Typography variant='h6' fontWeight={800}>
              Total due
            </Typography>
            <Typography variant='h6' fontWeight={800}>
              {order.currency} {formatCurrency(order.amount, order.currency)}
            </Typography>
          </Stack>

          <Typography
            component={Link}
            href='/dashboard/orders'
            variant='body2'
            sx={{
              color: '#64748B',
              textDecoration: 'none',
              fontWeight: 600,
              '&:hover': { color: '#00B093' },
            }}
          >
            ← Back to orders
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}
