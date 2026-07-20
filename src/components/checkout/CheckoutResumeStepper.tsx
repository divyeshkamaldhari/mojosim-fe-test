'use client'

import { Link } from '@/i18n/routing'
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded'
import { Breadcrumbs, Typography } from '@mui/material'

const stepStyle = (active: boolean) => ({
  fontWeight: active ? 700 : 500,
  color: active ? '#0F172A' : '#64748B',
})

type CheckoutResumeStepperProps = Readonly<{
  orderId: number
}>

export default function CheckoutResumeStepper({
  orderId,
}: CheckoutResumeStepperProps) {
  return (
    <Breadcrumbs separator={<NavigateNextRoundedIcon fontSize='small' />}>
      <Typography
        component={Link}
        href='/dashboard/orders'
        variant='body2'
        sx={{
          textDecoration: 'none',
          ...stepStyle(false),
          '&:hover': { color: '#00B093' },
        }}
      >
        Orders
      </Typography>
      <Typography variant='body2' sx={stepStyle(false)}>
        Order #{orderId}
      </Typography>
      <Typography variant='body2' sx={stepStyle(true)}>
        Payment
      </Typography>
    </Breadcrumbs>
  )
}
