'use client'

import { formatCartCurrency, formatPlanType } from '@/lib/mock/cart.mock'
import type { SuggestedPlan } from '@/hooks/useSuggestedPlans'
import { formatPlanDataDisplay } from '@/utils/dashboard'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material'

type RelatedPlanCardProps = Readonly<{
  plan: SuggestedPlan
  onAddToCart: (planId: number) => void
}>

export default function RelatedPlanCard({
  plan,
  onAddToCart,
}: RelatedPlanCardProps) {
  return (
    <Card
      sx={{
        minWidth: { xs: 250, md: 'auto' },
        borderRadius: 3,
        border: '1px solid #E2E8F0',
        boxShadow: 'none',
        transition: 'all 0.3s ease',
        '&:hover': {
          borderColor: '#00B093',
          boxShadow: '0 8px 24px rgba(0, 176, 147, 0.04)',
        },
      }}
    >
      <CardContent sx={{ p: 2.5 }}>
        <Stack spacing={2}>
          <Stack direction='row' spacing={1.5} alignItems='center'>
            {plan.flag_url ? (
              <Box
                component='img'
                src={plan.flag_url}
                alt={plan.plan_name}
                sx={{
                  width: 44,
                  height: 32,
                  objectFit: 'cover',
                  borderRadius: 1,
                  border: '1px solid #F1F5F9',
                  flexShrink: 0,
                }}
              />
            ) : null}
            <Stack spacing={0.25} minWidth={0}>
              <Typography
                variant='subtitle2'
                fontWeight={800}
                sx={{
                  fontSize: 14,
                  lineHeight: 1.3,
                  color: '#101828',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {plan.plan_name}
              </Typography>
              <Typography
                variant='caption'
                color='text.secondary'
                sx={{
                  fontSize: 11,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  fontWeight: 700,
                }}
              >
                {formatPlanType(plan.plan_type)}
              </Typography>
            </Stack>
          </Stack>

          <Typography
            variant='body2'
            sx={{ fontSize: 13, color: '#475467', fontWeight: 500 }}
          >
            {formatPlanDataDisplay(plan)} · {plan.validity_days} Days
          </Typography>

          <Stack
            direction='row'
            justifyContent='space-between'
            alignItems='center'
            sx={{
              pt: 1.5,
              borderTop: '1px solid #F1F5F9',
            }}
          >
            <Typography
              variant='h6'
              fontWeight={800}
              sx={{ color: '#101828', fontSize: 18 }}
            >
              {formatCartCurrency(plan.selling_price, plan.currency)}
            </Typography>
            <Button
              variant='outlined'
              size='small'
              onClick={() => onAddToCart(plan.id)}
              startIcon={<AddRoundedIcon />}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                fontWeight: 800,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                lineHeight: 1,

                // Responsive sizing
                fontSize: { xs: 11, sm: 12, md: 13 },
                minWidth: { xs: 90, sm: 100 },
                px: { xs: 1.2, sm: 1.8 },
                py: { xs: 0.7, sm: 0.9 },

                borderColor: '#00B093',
                color: '#00B093',

                // Prevent icon/text overflow
                whiteSpace: 'nowrap',
                flexShrink: 0,

                '& .MuiButton-startIcon': {
                  display: 'inline-flex',
                  alignItems: 'center',
                  marginRight: { xs: '4px', sm: '6px' },
                  marginLeft: 0,
                  verticalAlign: 'middle',

                  '& svg': {
                    fontSize: { xs: 14, sm: 16 },
                    display: 'block',
                  },
                },

                '&:hover': {
                  borderColor: '#008a74',
                  backgroundColor: 'rgba(0, 176, 147, 0.05)',
                },
              }}
            >
              Add
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
