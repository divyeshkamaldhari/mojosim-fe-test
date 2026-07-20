'use client'

import { Link } from '@/i18n/routing'
import NavigateNextRoundedIcon from '@mui/icons-material/NavigateNextRounded'
import { Breadcrumbs, Typography } from '@mui/material'

export default function CheckoutSteps() {
  return (
    <Breadcrumbs separator={<NavigateNextRoundedIcon fontSize='small' />}>
      <Typography
        component={Link}
        href='/cart'
        variant='body2'
        sx={{
          textDecoration: 'none',
          color: '#64748B',
          '&:hover': { color: '#FF063C' },
        }}
      >
        Cart
      </Typography>
      <Typography variant='body2' fontWeight={700} color='text.primary'>
        Checkout
      </Typography>
    </Breadcrumbs>
  )
}
